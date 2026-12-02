import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError } from '../utils/errors.js';

const BCRYPT_ROUNDS = 10;

export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export const userRepository = {
  findByEmail(email) {
    return User.findOne({ email: email.trim().toLowerCase() }).select('+password_hash').lean();
  },

  findById(id) {
    return User.findOne({ id }).lean();
  },

  async list({ limit = 20, offset = 0 } = {}) {
    const [items, total] = await Promise.all([
      User.find().sort({ _id: 1 }).skip(offset).limit(limit).lean(),
      User.countDocuments(),
    ]);
    return { items, total };
  },

  async create({ name, email, password, role, building_ids = [], unit_ids = [] }) {
    try {
      return await User.create({
        name,
        email,
        password_hash: await hashPassword(password),
        role,
        building_ids,
        unit_ids,
      });
    } catch (error) {
      if (error.code === 11000 && error.keyPattern?.email) {
        throw new AppError(
          'DUPLICATE_EMAIL',
          'A user with this email already exists.',
          409,
          [{ field: 'email', message: 'Email already exists.' }]
        );
      }
      throw error;
    }
  },

  updateAssignments(id, role, assignments) {
    return User.findOneAndUpdate({ id, role }, { $set: assignments }, {
      returnDocument: 'after', runValidators: true,
    }).lean();
  },

  verifyPassword(plainPassword, passwordHash) {
    return bcrypt.compare(plainPassword, passwordHash);
  },
};
