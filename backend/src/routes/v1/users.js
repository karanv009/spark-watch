import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { Building, Unit, UUID_PATTERN } from '../../models/Campus.js';
import { ROLES, toPublicUser } from '../../models/User.js';
import { userRepository } from '../../repositories/userRepository.js';
import { AppError } from '../../utils/errors.js';
import { paginatedResponse, pagination } from '../../utils/response.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

/**
 * GET /api/v1/users?limit=20&offset=0 — Admin
 */
router.get('/', async (req, res, next) => {
  try {
    const { limit, offset } = pagination(req.query);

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
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      details.push({ field: 'email', message: 'A valid email is required.' });
    }
    if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > 72) {
      details.push({
        field: 'password',
        message: 'Password must be at least 6 characters and at most 72 bytes.',
      });
    }
    if (!ROLES.includes(role)) {
      details.push({
        field: 'role',
        message: `Role must be one of: ${ROLES.join(', ')}.`,
      });
    }
    if (!Array.isArray(building_ids) || building_ids.some((id) => typeof id !== 'string' || !UUID_PATTERN.test(id.trim()))) {
      details.push({
        field: 'building_ids',
        message: 'building_ids must be an array of UUID strings.',
      });
    }
    if (!Array.isArray(unit_ids) || unit_ids.some((id) => typeof id !== 'string' || !UUID_PATTERN.test(id.trim()))) {
      details.push({
        field: 'unit_ids',
        message: 'unit_ids must be an array of UUID strings.',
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

    const buildingIds = [...new Set(building_ids.map((id) => id.trim()))];
    const unitIds = [...new Set(unit_ids.map((id) => id.trim()))];
    if (buildingIds.length > 0) {
      const count = await Building.countDocuments({ id: { $in: buildingIds }, community_id: env.communityId });
      if (count !== buildingIds.length) {
        throw new AppError('VALIDATION_ERROR', 'An assigned building was not found.', 422, [
          { field: 'building_ids', message: 'Choose buildings in this community.' },
        ]);
      }
    }
    if (unitIds.length > 0) {
      const units = await Unit.find({ id: { $in: unitIds } }, 'building_id -_id').lean();
      const unitBuildings = [...new Set(units.map((unit) => unit.building_id))];
      const count = await Building.countDocuments({ id: { $in: unitBuildings }, community_id: env.communityId });
      if (units.length !== unitIds.length || count !== unitBuildings.length) {
        throw new AppError('VALIDATION_ERROR', 'An assigned unit was not found.', 422, [
          { field: 'unit_ids', message: 'Choose units in this community.' },
        ]);
      }
    }

    const created = await userRepository.create({
      name,
      email,
      password,
      role,
      building_ids: buildingIds,
      unit_ids: unitIds,
    });

    return res.status(201).json(toPublicUser(created));
  } catch (err) {
    return next(err);
  }
});

export default router;
