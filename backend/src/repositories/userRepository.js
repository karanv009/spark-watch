import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 10;

function createBootstrapAdmin() {
  const email = (process.env.BOOTSTRAP_ADMIN_EMAIL || 'admin@sparkwatch.demo')
    .trim()
    .toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || 'password123';
  const name = (process.env.BOOTSTRAP_ADMIN_NAME || 'Demo Admin').trim();

  return {
    id: '7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a001',
    name,
    email,
    password_hash: bcrypt.hashSync(password, BCRYPT_ROUNDS),
    role: 'admin',
    building_ids: [],
    unit_ids: [],
  };
}

// Temporary in-memory store until MongoDB is connected.
// Starts with only the bootstrap admin; managers and residents are created via POST /api/v1/users.
const users = [createBootstrapAdmin()];

export const userRepository = {
  async findByEmail(email) {
    const normalized = email.trim().toLowerCase();
    return users.find((u) => u.email === normalized) ?? null;
  },

  async findById(id) {
    return users.find((u) => u.id === id) ?? null;
  },

  async list({ limit = 20, offset = 0 } = {}) {
    const items = users.slice(offset, offset + limit);
    return { items, total: users.length };
  },

  async create({ name, email, password, role, building_ids = [], unit_ids = [] }) {
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const newUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password_hash,
      role,
      building_ids: [...building_ids],
      unit_ids: [...unit_ids],
    };
    users.push(newUser);
    return newUser;
  },

  async verifyPassword(plainPassword, passwordHash) {
    return bcrypt.compare(plainPassword, passwordHash);
  },

  reset() {
    users.length = 0;
    users.push(createBootstrapAdmin());
  },
};
