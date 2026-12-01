import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { ROLES, toPublicUser } from '../../models/User.js';
import { userRepository } from '../../repositories/userRepository.js';
import { AppError } from '../../utils/errors.js';
import { paginatedResponse } from '../../utils/response.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

/**
 * GET /api/v1/users?limit=20&offset=0 — Admin
 */
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit ?? 20) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);

    const { items, total } = await userRepository.list({ limit, offset });

    return res
      .status(200)
      .json(paginatedResponse(items.map(toPublicUser), total, limit, offset));
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/v1/users — Admin
 */
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      building_ids = [],
      unit_ids = [],
    } = req.body ?? {};

    const details = [];
    if (typeof name !== 'string' || !name.trim()) {
      details.push({ field: 'name', message: 'Name is required.' });
    }
    if (typeof email !== 'string' || !email.includes('@')) {
      details.push({ field: 'email', message: 'A valid email is required.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      details.push({
        field: 'password',
        message: 'Password must be at least 6 characters long.',
      });
    }
    if (!ROLES.includes(role)) {
      details.push({
        field: 'role',
        message: `Role must be one of: ${ROLES.join(', ')}.`,
      });
    }
    if (!Array.isArray(building_ids)) {
      details.push({
        field: 'building_ids',
        message: 'building_ids must be an array.',
      });
    }
    if (!Array.isArray(unit_ids)) {
      details.push({
        field: 'unit_ids',
        message: 'unit_ids must be an array.',
      });
    }

    if (role === 'manager' && Array.isArray(building_ids) && building_ids.length === 0) {
      details.push({
        field: 'building_ids',
        message: 'A manager must have at least one assigned building_id.',
      });
    }
    if (role === 'resident' && Array.isArray(unit_ids) && unit_ids.length === 0) {
      details.push({
        field: 'unit_ids',
        message: 'A resident must have at least one assigned unit_id.',
      });
    }

    if (details.length > 0) {
      throw new AppError(
        'VALIDATION_ERROR',
        'The request contains invalid data.',
        422,
        details
      );
    }

    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new AppError(
        'DUPLICATE_EMAIL',
        'A user with this email already exists.',
        409,
        [{ field: 'email', message: 'Email already exists.' }]
      );
    }

    const created = await userRepository.create({
      name,
      email,
      password,
      role,
      building_ids,
      unit_ids,
    });

    return res.status(201).json(toPublicUser(created));
  } catch (err) {
    return next(err);
  }
});

export default router;
