import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { userRepository } from '../src/repositories/userRepository.js';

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
  before(() => {
    const app = createApp();
    return new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(() => {
    return new Promise((resolve) => {
      server.close(resolve);
    });
  });

  beforeEach(() => {
    userRepository.reset();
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
      id: '7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a001',
      name: 'Demo Admin',
      email: 'admin@sparkwatch.demo',
      role: 'admin',
    });

    const claims = decodeJwtPayload(res.body.access_token);
    assert.equal(claims.sub, '7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a001');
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
    const buildingId = '7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010';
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
    const unitId = '7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a021';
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
});
