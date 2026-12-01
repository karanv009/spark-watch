import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { toPublicUser } from '../models/User.js';
import { userRepository } from '../repositories/userRepository.js';
import { AppError } from '../utils/errors.js';

/**
 * Sign a JWT access token carrying the user's identity, role, and assigned scope.
 */
export function signAccessToken(user) {
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    building_ids: user.building_ids ?? [],
    unit_ids: user.unit_ids ?? [],
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Verify Bearer JWT and attach req.user. Returns 401 if missing/invalid/expired.
 */
export async function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new AppError('UNAUTHORIZED', 'Authentication credentials are missing.', 401)
    );
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return next(
      new AppError('UNAUTHORIZED', 'Authentication token is empty.', 401)
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return next(new AppError('UNAUTHORIZED', 'Invalid or expired access token.', 401));
  }

  if (typeof decoded.sub !== 'string') {
    return next(new AppError('UNAUTHORIZED', 'Invalid access token.', 401));
  }

  try {
    const user = await userRepository.findById(decoded.sub);
    if (!user) {
      return next(new AppError('UNAUTHORIZED', 'Authenticated user no longer exists.', 401));
    }
    req.user = toPublicUser(user);
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Restrict route access to specific roles (e.g. authorizeRoles('admin', 'manager')).
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError('UNAUTHORIZED', 'Authentication is required.', 401)
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          'RESOURCE_OUT_OF_SCOPE',
          'You do not have permission to perform this action.',
          403
        )
      );
    }

    return next();
  };
}

/**
 * Scope helper for building-level access checks.
 */
export function hasBuildingAccess(user, buildingId) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'manager') {
    return (user.building_ids ?? []).includes(buildingId);
  }
  return false;
}

/**
 * Scope helper for unit-level access checks.
 */
export function hasUnitAccess(user, unitId) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'resident') {
    return (user.unit_ids ?? []).includes(unitId);
  }
  return false;
}
