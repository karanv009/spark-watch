import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { randomBytes, randomUUID } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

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
    mongo = await MongoMemoryServer.create({
      instance: { args: ['--nounixsocket', '--setParameter', 'diagnosticDataCollectionEnabled=false'] },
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
});
