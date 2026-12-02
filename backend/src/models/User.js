import crypto from 'node:crypto';
import mongoose from 'mongoose';

export const ROLES = Object.freeze(['admin', 'manager', 'resident']);

const userSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => crypto.randomUUID(),
      unique: true,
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
    },
    password_hash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ROLES,
      required: true,
    },
    building_ids: {
      type: [String],
      default: [],
      validate: {
        validator(ids) {
          return ids.every((id) => typeof id === 'string' && id.trim())
            && (this.role !== 'manager' || ids.length > 0);
        },
        message: 'Invalid building_ids for this role.',
      },
    },
    unit_ids: {
      type: [String],
      default: [],
      validate: {
        validator(ids) {
          return ids.every((id) => typeof id === 'string' && id.trim())
            && (this.role !== 'resident' || ids.length > 0);
        },
        message: 'Invalid unit_ids for this role.',
      },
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
