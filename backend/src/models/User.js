import crypto from 'node:crypto';
import mongoose from 'mongoose';

export const ROLES = Object.freeze(['admin', 'manager', 'resident']);

const userSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => crypto.randomUUID(),
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password_hash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ROLES,
      required: true,
    },
    building_ids: {
      type: [String],
      default: [],
    },
    unit_ids: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    versionKey: false,
  }
);

/**
 * Shape returned by GET /auth/me, GET /users, and POST /users.
 */
export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    building_ids: user.building_ids ?? [],
    unit_ids: user.unit_ids ?? [],
  };
}

/**
 * Compact user shape nested inside POST /auth/login response.
 */
export function toLoginUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export const User = mongoose.models.User || mongoose.model('User', userSchema);
