import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { randomBytes, randomUUID } from 'node:crypto';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';

let mongo;
let connectDatabase;
let disconnectDatabase;
let User;
let userRepository;

let server;
let baseUrl;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

function decodeJwtPayload(token) {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
}

async function loginAs(email, password) {
  return request('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

describe('Auth, JWT, and Role-Based Access Control', () => {
  before(async () => {
    mongo = await MongoMemoryReplSet.create({
      replSet: { count: 1, args: ['--setParameter', 'diagnosticDataCollectionEnabled=false'] },
    });
    process.env.MONGODB_URI = mongo.getUri();
    process.env.MONGODB_DB_NAME = 'spark_watch_test';
    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    process.env.JWT_EXPIRES_IN = '3600';

    const { createApp } = await import('../src/app.js');
    ({ User } = await import('../src/models/User.js'));
    ({ userRepository } = await import('../src/repositories/userRepository.js'));
    ({ connectDatabase, disconnectDatabase } = await import('../src/config/database.js'));
    await connectDatabase();

    const app = createApp();
    return new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase?.();
    await mongo?.stop();
  });

  beforeEach(async () => {
    await User.deleteMany();
    await userRepository.create({
      name: 'Demo Admin',
      email: 'admin@sparkwatch.demo',
      password: 'password123',
      role: 'admin',
    });
  });

  it('GET /health returns status ok', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  it('rejects login with missing fields (422 VALIDATION_ERROR)', async () => {
    const res = await loginAs('', '');
    assert.equal(res.status, 422);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details.length, 2);
  });

  it('rejects login with wrong password (401 INVALID_CREDENTIALS)', async () => {
    const res = await loginAs('admin@sparkwatch.demo', 'wrong-password');
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'INVALID_CREDENTIALS');
  });

  it('logs in bootstrap admin and includes role & scope in JWT claims', async () => {
    const res = await loginAs('admin@sparkwatch.demo', 'password123');
    assert.equal(res.status, 200);
    assert.equal(res.body.token_type, 'Bearer');
    assert.equal(typeof res.body.access_token, 'string');
    assert.equal(res.body.expires_in, 3600);
    assert.deepEqual(res.body.user, {
      id: res.body.user.id,
      name: 'Demo Admin',
      email: 'admin@sparkwatch.demo',
      role: 'admin',
    });

    const claims = decodeJwtPayload(res.body.access_token);
    assert.match(claims.sub, /^[0-9a-f-]{36}$/);
    assert.equal(claims.sub, res.body.user.id);
    assert.equal(claims.role, 'admin');
    assert.deepEqual(claims.building_ids, []);
    assert.deepEqual(claims.unit_ids, []);
  });

  it('rejects GET /api/v1/auth/me without or with invalid Bearer token (401)', async () => {
    const noToken = await request('/api/v1/auth/me');
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body.error.code, 'UNAUTHORIZED');

    const badToken = await request('/api/v1/auth/me', {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(badToken.status, 401);
    assert.equal(badToken.body.error.code, 'UNAUTHORIZED');
  });

  it('allows admin to create manager and resident users, then lets them log in with scoped JWTs', async () => {
    const adminLogin = await loginAs('admin@sparkwatch.demo', 'password123');
    const adminHeaders = { Authorization: `Bearer ${adminLogin.body.access_token}` };

    // Admin creates a manager assigned to Hostel A
    const building = await request('/api/v1/buildings', {
      method: 'POST', headers: adminHeaders,
      body: JSON.stringify({ name: 'Hostel A', code: 'HOSTEL-A' }),
    });
    assert.equal(building.status, 201);
    const buildingId = building.body.id;
    const mgrCreate = await request('/api/v1/users', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Hostel Manager',
        email: 'manager@sparkwatch.demo',
        password: 'mgr-password',
        role: 'manager',
        building_ids: [buildingId],
        unit_ids: [],
      }),
    });
    assert.equal(mgrCreate.status, 201);
    assert.equal(mgrCreate.body.role, 'manager');
    assert.deepEqual(mgrCreate.body.building_ids, [buildingId]);
    assert.equal('password' in mgrCreate.body, false);
    assert.equal('password_hash' in mgrCreate.body, false);

    // Admin creates a resident assigned to Room 101
    const unitsPath = `/api/v1/buildings/${buildingId}/units`;
    const floor = await request(unitsPath, {
      method: 'POST', headers: adminHeaders,
      body: JSON.stringify({ name: 'Floor 1', unit_type: 'floor' }),
    });
    assert.equal(floor.status, 201);
    const room = await request(unitsPath, {
      method: 'POST', headers: adminHeaders,
      body: JSON.stringify({ name: 'Room 101', unit_type: 'room', parent_unit_id: floor.body.id }),
    });
    assert.equal(room.status, 201);
    const unitId = room.body.id;
    const resCreate = await request('/api/v1/users', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Room 101 Resident',
        email: 'resident@sparkwatch.demo',
        password: 'res-password',
        role: 'resident',
        building_ids: [],
        unit_ids: [unitId],
      }),
    });
    assert.equal(resCreate.status, 201);
    assert.equal(resCreate.body.role, 'resident');
    assert.deepEqual(resCreate.body.unit_ids, [unitId]);

    // Newly created manager logs in and fetches /auth/me
    const mgrLogin = await loginAs('manager@sparkwatch.demo', 'mgr-password');
    assert.equal(mgrLogin.status, 200);
    const mgrClaims = decodeJwtPayload(mgrLogin.body.access_token);
    assert.equal(mgrClaims.role, 'manager');
    assert.deepEqual(mgrClaims.building_ids, [buildingId]);

    const mgrMe = await request('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${mgrLogin.body.access_token}` },
    });
    assert.equal(mgrMe.status, 200);
    assert.deepEqual(mgrMe.body.building_ids, [buildingId]);

    // Newly created resident logs in and fetches /auth/me
    const resLogin = await loginAs('resident@sparkwatch.demo', 'res-password');
    assert.equal(resLogin.status, 200);
    const resClaims = decodeJwtPayload(resLogin.body.access_token);
    assert.equal(resClaims.role, 'resident');
    assert.deepEqual(resClaims.unit_ids, [unitId]);

    // RBAC: manager and resident cannot list or create users (403)
    const mgrListUsers = await request('/api/v1/users', {
      headers: { Authorization: `Bearer ${mgrLogin.body.access_token}` },
    });
    assert.equal(mgrListUsers.status, 403);
    assert.equal(mgrListUsers.body.error.code, 'RESOURCE_OUT_OF_SCOPE');

    const resCreateUser = await request('/api/v1/users', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resLogin.body.access_token}` },
      body: JSON.stringify({
        name: 'Blocked',
        email: 'blocked@sparkwatch.demo',
        password: 'password123',
        role: 'resident',
        unit_ids: [unitId],
      }),
    });
    assert.equal(resCreateUser.status, 403);
    assert.equal(resCreateUser.body.error.code, 'RESOURCE_OUT_OF_SCOPE');

    const residentHeaders = { Authorization: `Bearer ${resLogin.body.access_token}` };
    const residentBuildings = await request('/api/v1/buildings', { headers: residentHeaders });
    assert.deepEqual(residentBuildings.body.items.map(({ id }) => id), [buildingId]);
    const residentUnits = await request(unitsPath, { headers: residentHeaders });
    assert.deepEqual(residentUnits.body.items.map(({ id }) => id), [unitId]);

    const managerHeaders = { Authorization: `Bearer ${mgrLogin.body.access_token}` };
    const managerUnits = await request(unitsPath, { headers: managerHeaders });
    assert.equal(managerUnits.body.total, 2);

    const otherBuilding = await request('/api/v1/buildings', {
      method: 'POST', headers: adminHeaders,
      body: JSON.stringify({ name: 'Hostel B', code: 'HOSTEL-B' }),
    });
    const otherUnits = `/api/v1/buildings/${otherBuilding.body.id}/units`;
    assert.equal((await request(otherUnits, { headers: managerHeaders })).status, 404);
    assert.equal((await request(otherUnits, { headers: residentHeaders })).status, 404);

    // Pagination works for admin
    const page = await request('/api/v1/users?limit=2&offset=1', {
      headers: adminHeaders,
    });
    assert.equal(page.status, 200);
    assert.equal(page.body.total, 3);
    assert.equal(page.body.limit, 2);
    assert.equal(page.body.offset, 1);
    assert.equal(page.body.items.length, 2);
  });

  it('enforces user creation validation and duplicate email rules', async () => {
    const adminLogin = await loginAs('admin@sparkwatch.demo', 'password123');
    const adminHeaders = { Authorization: `Bearer ${adminLogin.body.access_token}` };

    // Manager missing building_ids -> 422
    const badMgr = await request('/api/v1/users', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Bad Manager',
        email: 'badmgr@sparkwatch.demo',
        password: 'password123',
        role: 'manager',
        building_ids: [],
      }),
    });
    assert.equal(badMgr.status, 422);
    assert.equal(badMgr.body.error.code, 'VALIDATION_ERROR');

    // Resident missing unit_ids -> 422
    const badRes = await request('/api/v1/users', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Bad Resident',
        email: 'badres@sparkwatch.demo',
        password: 'password123',
        role: 'resident',
        unit_ids: [],
      }),
    });
    assert.equal(badRes.status, 422);
    assert.equal(badRes.body.error.code, 'VALIDATION_ERROR');

    // Duplicate email -> 409
    const dup = await request('/api/v1/users', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Duplicate Admin',
        email: 'admin@sparkwatch.demo',
        password: 'password123',
        role: 'admin',
      }),
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, 'DUPLICATE_EMAIL');
  });

  it('keeps accounts across reconnects and enforces unique normalized emails under concurrent creates', async () => {
    const makeUser = (email) => userRepository.create({
      name: 'Second Admin', email, password: 'second-password', role: 'admin',
    });
    const results = await Promise.allSettled([
      makeUser('Second@sparkwatch.demo'),
      makeUser(' second@sparkwatch.demo '),
    ]);
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
    const rejected = results.find((result) => result.status === 'rejected');
    assert.equal(rejected.reason.code, 'DUPLICATE_EMAIL');

    await disconnectDatabase();
    await connectDatabase();

    const user = await userRepository.findByEmail('second@sparkwatch.demo');
    assert.notEqual(user.password_hash, 'second-password');
    assert.equal('password_hash' in await userRepository.findById(user.id), false);
    assert.equal((await loginAs('second@sparkwatch.demo', 'second-password')).status, 200);
  });

  it('requires assignments to refer to existing resources and loads current access from MongoDB', async () => {
    const admin = await loginAs('admin@sparkwatch.demo', 'password123');
    const headers = { Authorization: `Bearer ${admin.body.access_token}` };
    const unknown = await request('/api/v1/users', {
      method: 'POST', headers,
      body: JSON.stringify({
        name: 'Facility Manager', email: 'facility@sparkwatch.demo',
        password: 'manager-password', role: 'manager', building_ids: [randomUUID()],
      }),
    });
    assert.equal(unknown.status, 422);

    await User.deleteOne({ id: admin.body.user.id });
    assert.equal((await request('/api/v1/users', { headers })).status, 401);
  });

  it('initializes all contract collections and enforces canonical units and unique reading timestamps', async () => {
    const { Building, Meter, Reading, Target } = await import('../src/models/Campus.js');
    const { env } = await import('../src/config/env.js');
    const names = (await User.db.listCollections()).map(({ name }) => name);
    for (const name of ['users', 'buildings', 'units', 'meters', 'readings', 'thresholds', 'alerts', 'targets']) {
      assert.ok(names.includes(name), `Missing collection ${name}`);
    }
    const building = await Building.create({
      community_id: env.communityId, name: 'Water Lab', code: 'WATER-LAB',
    });
    const meter = await Meter.create({
      community_id: env.communityId, building_id: building.id, name: 'Water Meter',
      code: 'WATER-LAB-1', utility_type: 'water', unit: 'kWh',
    });
    assert.equal(meter.unit, 'm3');
    const data = { meter_id: meter.id, reading_value: 10, unit: meter.unit, recorded_at: new Date() };
    const first = await Reading.create(data);
    assert.equal(first.consumption_since_previous, null);
    assert.equal(first.source, 'manual');
    await assert.rejects(Reading.create(data), (error) => error.code === 11000);
    await assert.rejects(Target.create({
      building_id: building.id, scope_type: 'building', scope_id: building.id,
      utility_type: 'water', target_consumption: 10, period_start: new Date(5), period_end: new Date(4),
    }), /period_end must be later/);
  });

  it('records cumulative meter usage with role scope and serializes concurrent writes', async () => {
    const admin = await loginAs('admin@sparkwatch.demo', 'password123');
    const adminHeaders = { Authorization: `Bearer ${admin.body.access_token}` };
    const post = (path, body, headers = adminHeaders) => request(path, {
      method: 'POST', headers, body: JSON.stringify(body),
    });
    const building = await post('/api/v1/buildings', { name: 'Meter Lab', code: 'METER-LAB' });
    assert.equal(building.status, 201);
    const building_id = building.body.id;
    const unit = await post(`/api/v1/buildings/${building_id}/units`, { name: 'Lab 1', unit_type: 'other' });
    assert.equal(unit.status, 201);
    const unit_id = unit.body.id;
    const meterData = { building_id, unit_id, code: 'METER-LAB-WATER', name: 'Lab water', utility_type: 'water' };
    const meter = await post('/api/v1/meters', meterData);
    assert.equal(meter.status, 201);
    assert.equal(meter.body.unit, 'm3');
    assert.equal((await post('/api/v1/meters', meterData)).body.error.code, 'DUPLICATE_CODE');
    const unassigned = await post('/api/v1/meters', { ...meterData, unit_id: null, code: 'WATER-MAIN' });
    assert.equal(unassigned.status, 201);
    const meter_id = meter.body.id;

    await userRepository.create({
      name: 'Assigned Manager', email: 'scope-mgr@sparkwatch.demo', password: 'scope-test-password',
      role: 'manager', building_ids: [building_id],
    });
    await userRepository.create({
      name: 'Assigned Resident', email: 'scope-res@sparkwatch.demo', password: 'scope-test-password',
      role: 'resident', unit_ids: [unit_id],
    });
    const manager = await loginAs('scope-mgr@sparkwatch.demo', 'scope-test-password');
    const resident = await loginAs('scope-res@sparkwatch.demo', 'scope-test-password');
    const managerHeaders = { Authorization: `Bearer ${manager.body.access_token}` };
    const residentHeaders = { Authorization: `Bearer ${resident.body.access_token}` };
    const add = (day, reading_value, headers = managerHeaders) => post('/api/v1/readings', {
      meter_id, reading_value, recorded_at: `2026-12-0${day}T09:00:00Z`,
    }, headers);

    const first = await add(1, 100);
    assert.equal(first.status, 201);
    assert.equal(first.body.consumption_since_previous, null);
    assert.equal((await add(1, 110)).body.error.code, 'DUPLICATE_READING');
    assert.equal((await add(2, 99)).body.error.code, 'READING_BELOW_PREVIOUS');
    assert.equal((await add(2, 110, residentHeaders)).status, 403);
    const submitted = await Promise.all([add(2, 120), add(3, 150)]);
    assert.equal(submitted[1].status, 201);
    assert.ok([201, 422].includes(submitted[0].status));
    const history = await request('/api/v1/readings?meter_id=' + meter_id, { headers: residentHeaders });
    assert.equal(history.status, 200);
    assert.equal(history.body.items.reduce((sum, reading) => sum + (reading.consumption_since_previous ?? 0), 0), 50);
    const visible = await request('/api/v1/meters', { headers: residentHeaders });
    assert.deepEqual(visible.body.items.map(item => item.id), [meter_id]);
    const analytics = '/api/v1/analytics/consumption?from=2026-12-02T00:00:00Z&to=2026-12-04T00:00:00Z&group_by=week';
    const scoped = await request(analytics + '&meter_id=' + meter_id, { headers: residentHeaders });
    assert.equal(scoped.status, 200);
    assert.equal(scoped.body.unit, 'm3');
    assert.deepEqual(scoped.body.data, [{ period_start: '2026-11-30T00:00:00.000Z', period_end: '2026-12-07T00:00:00.000Z', consumption: 50 }]);
    const buildingTrend = await request(analytics + '&building_id=' + building_id + '&utility_type=water', { headers: adminHeaders });
    assert.deepEqual(buildingTrend.body.data, scoped.body.data);
    assert.equal((await request(analytics + '&meter_id=' + unassigned.body.id, { headers: residentHeaders })).status, 404);
    assert.equal((await request(analytics, { headers: adminHeaders })).status, 422);
    const threshold = await post('/api/v1/thresholds', { meter_id, max_consumption: 25 });
    assert.equal(threshold.status, 201);
    assert.equal(threshold.body.unit, 'm3');
    assert.equal((await post('/api/v1/thresholds', { meter_id, max_consumption: 1 }, managerHeaders)).status, 403);
    assert.equal((await add(4, 180)).status, 201);
    assert.equal((await add(5, 205)).status, 201);
    const open = await request('/api/v1/alerts?status=open&building_id=' + building_id, { headers: managerHeaders });
    assert.equal(open.status, 200);
    assert.equal(open.body.total, 1);
    assert.equal(open.body.items[0].observed_consumption, 30);
    const alertPath = '/api/v1/alerts/' + open.body.items[0].id;
    assert.equal((await post(alertPath + '/acknowledge', {}, residentHeaders)).status, 403);
    assert.equal((await post(alertPath + '/acknowledge', {}, managerHeaders)).body.status, 'acknowledged');
    assert.equal((await post(alertPath + '/resolve', {})).body.status, 'resolved');
    assert.equal((await post(alertPath + '/acknowledge', {}, managerHeaders)).status, 422);
    assert.equal((await post('/api/v1/thresholds/' + threshold.body.id + '/deactivate', {})).body.is_active, false);
    assert.equal((await add(6, 250)).status, 201);
    assert.equal((await request('/api/v1/alerts?status=open&building_id=' + building_id, { headers: managerHeaders })).body.total, 0);
    const budget = { utility_type: 'water', target_consumption: 100, period_start: '2026-12-01T00:00:00Z', period_end: '2026-12-05T23:59:59Z' };
    const unitBudget = await post('/api/v1/targets', { ...budget, scope_type: 'unit', scope_id: unit_id });
    assert.equal(unitBudget.status, 201);
    assert.equal(unitBudget.body.unit, 'm3');
    const buildingBudget = await post('/api/v1/targets', { ...budget, scope_type: 'building', scope_id: building_id });
    assert.equal(buildingBudget.status, 201);
    const targetsPath = '/api/v1/targets?building_id=' + building_id;
    const residentTargets = await request(targetsPath, { headers: residentHeaders });
    assert.deepEqual(residentTargets.body.items.map(item => [item.id, item.measured_consumption]), [[unitBudget.body.id, 105]]);
    assert.equal((await request(targetsPath, { headers: managerHeaders })).body.total, 2);
    assert.equal((await post('/api/v1/targets', { ...budget, scope_type: 'unit', scope_id: unit_id }, residentHeaders)).status, 403);
    const upload = async (value, headers = managerHeaders) => {
      const body = new FormData();
      body.set('file', new Blob([value], { type: 'text/csv' }), 'readings.csv');
      const response = await fetch(baseUrl + '/api/v1/readings/import', { method: 'POST', headers, body });
      return { status: response.status, body: await response.json() };
    };
    const csv = (first, second) => ['meter_code,reading_value,recorded_at',
      'METER-LAB-WATER,' + first + ',2026-12-07T09:00:00Z',
      'METER-LAB-WATER,' + second + ',2026-12-08T09:00:00Z'].join('\r\n');
    const failed = await upload(csv(270, 260));
    assert.equal(failed.status, 422);
    assert.equal(failed.body.error.details[0].row, 3);
    assert.equal(failed.body.error.details[0].field, 'reading_value');
    assert.equal((await upload(csv(270, 300), residentHeaders)).status, 403);
    const imported = await upload(csv(270, 300));
    assert.equal(imported.status, 201);
    assert.deepEqual(imported.body, { imported_count: 2, source: 'csv' });
    const importedRows = await request('/api/v1/readings?limit=2&meter_id=' + meter_id, { headers: residentHeaders });
    assert.deepEqual(importedRows.body.items.map(row => [row.source, row.consumption_since_previous]), [['csv', 30], ['csv', 20]]);
    const adminSummary = await request('/api/v1/dashboard/admin', { headers: adminHeaders });
    assert.equal(adminSummary.status, 200);
    assert.ok(adminSummary.body.water_meters >= 2);
    assert.equal((await request('/api/v1/dashboard/admin', { headers: residentHeaders })).status, 403);
    assert.equal((await request('/api/v1/dashboard/resident', { headers: managerHeaders })).status, 403);
    const { Reading } = await import('../src/models/Campus.js');
    const recent = await Reading.create({ meter_id, reading_value: 320, consumption_since_previous: 20, unit: 'm3', recorded_at: new Date() });
    const hidden = await Reading.create({ meter_id: unassigned.body.id, reading_value: 900, consumption_since_previous: 900, unit: 'm3', recorded_at: new Date() });
    const summary = await request('/api/v1/dashboard/resident', { headers: residentHeaders });
    assert.equal(summary.status, 200);
    assert.deepEqual(summary.body.units.map(item => item.id), [unit_id]);
    assert.equal(summary.body.water_meters, 1);
    assert.equal(summary.body.usage.water.meters, 1);
    assert.ok(summary.body.usage.water.current >= 20 && summary.body.usage.water.current < 900);
    assert.ok(summary.body.recent_readings.some(row => row.id === recent.id));
    assert.ok(summary.body.recent_readings.every(row => row.unit_id === unit_id && row.id !== hidden.id));
    assert.equal((await request(targetsPath + '&unit_id=' + randomUUID(), { headers: residentHeaders })).status, 404);
    assert.deepEqual((await request(targetsPath + '&unit_id=' + unit_id, { headers: residentHeaders })).body.items.map(item => item.id), [unitBudget.body.id]);
    const alternateBuilding = await post('/api/v1/buildings', { name: 'Replacement Hall', code: 'REPLACEMENT' });
    const newRoom = await post('/api/v1/buildings/' + alternateBuilding.body.id + '/units', { name: 'Room 201', unit_type: 'room' });
    const update = (account, body, headers = adminHeaders) => request('/api/v1/users/' + account.body.user.id + '/assignments', {
      method: 'PATCH', headers, body: JSON.stringify(body),
    });
    assert.equal((await update(resident, { unit_ids: [newRoom.body.id] }, managerHeaders)).status, 403);
    assert.equal((await update(resident, { unit_ids: [] })).status, 422);
    assert.equal((await update(resident, { unit_ids: [randomUUID()] })).status, 422);
    assert.equal((await update(resident, { building_ids: [building_id] })).status, 422);
    const moved = await update(resident, { unit_ids: [newRoom.body.id] });
    assert.equal(moved.status, 200);
    assert.deepEqual(moved.body.unit_ids, [newRoom.body.id]);
    assert.equal((await request('/api/v1/readings?meter_id=' + meter_id, { headers: residentHeaders })).status, 404);
    const newScope = await request('/api/v1/dashboard/resident', { headers: residentHeaders });
    assert.deepEqual(newScope.body.units.map(item => item.id), [newRoom.body.id]);
    assert.equal((await update(manager, { building_ids: [alternateBuilding.body.id] })).status, 200);
    assert.equal((await request('/api/v1/alerts?building_id=' + building_id, { headers: managerHeaders })).status, 404);
    const newBuildings = await request('/api/v1/buildings', { headers: managerHeaders });
    assert.deepEqual(newBuildings.body.items.map(item => item.id), [alternateBuilding.body.id]);
    assert.equal((await request('/api/v1/readings?meter_id=' + unassigned.body.id, {
      headers: residentHeaders,
    })).status, 404);
  });


  it('keeps issue reports private and allows only admins to move their status', async () => {
    const { Building, Unit } = await import('../src/models/Campus.js');
    const { env } = await import('../src/config/env.js');
    const building = await Building.create({ community_id: env.communityId, code: 'ISSUE-HALL', name: 'Issue Hall' });
    const first = await Unit.create({ building_id: building.id, name: 'Room 410', unit_type: 'room' });
    const second = await Unit.create({ building_id: building.id, name: 'Room 411', unit_type: 'room' });
    const password = 'report-test-password';
    for (const email of ['report-one@test.demo', 'report-two@test.demo']) {
      await userRepository.create({ name: email, email, password, role: 'resident', unit_ids: [first.id] });
    }
    const as = async (email, pass = password) => {
      const result = await loginAs(email, pass);
      return { Authorization: 'Bearer ' + result.body.access_token };
    };
    const resident = await as('report-one@test.demo');
    const neighbor = await as('report-two@test.demo');
    const admin = await as('admin@sparkwatch.demo', 'password123');
    const issue = { unit_id: first.id, category: 'water', title: 'Leaking tap', description: 'The sink tap keeps dripping.' };
    const send = (path, headers, body, method = 'POST') => request(path, { method, headers, body: JSON.stringify(body) });
    assert.equal((await send('/api/v1/issues', resident, { ...issue, unit_id: second.id })).status, 404);
    assert.equal((await send('/api/v1/issues', resident, { ...issue, title: ' ' })).status, 422);
    const created = await send('/api/v1/issues', resident, issue);
    assert.equal(created.status, 201);
    assert.equal(created.body.status, 'open');
    const statusPath = '/api/v1/issues/' + created.body.id + '/status';
    assert.equal((await send(statusPath, resident, { status: 'resolved' }, 'PATCH')).status, 403);
    assert.equal((await request('/api/v1/issues', { headers: neighbor })).body.total, 0);
    const queue = await request('/api/v1/issues?status=open', { headers: admin });
    assert.equal(queue.body.items[0].unit_name, 'Room 410');
    assert.equal(queue.body.items[0].building_name, 'Issue Hall');
    assert.equal((await send(statusPath, admin, { status: 'in_progress' }, 'PATCH')).body.status, 'in_progress');
    assert.equal((await send(statusPath, admin, { status: 'resolved' }, 'PATCH')).body.status, 'resolved');
    assert.equal((await send(statusPath, admin, { status: 'in_progress' }, 'PATCH')).status, 422);
    const personal = await request('/api/v1/issues?status=resolved', { headers: resident });
    assert.deepEqual(personal.body.items.map(item => item.id), [created.body.id]);
  });

});
