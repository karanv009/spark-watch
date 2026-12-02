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

    const { buildingIds, unitIds } = await validateAssignments(building_ids, unit_ids);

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

async function validateAssignments(building_ids, unit_ids) {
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

  return { buildingIds, unitIds };
}


router.patch('/:id/assignments', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!UUID_PATTERN.test(id)) throw assignmentError('id', 'Use a valid account ID.');
    const existing = await userRepository.findById(id);
    if (!existing) throw missingAccount();
    const field = existing.role === 'manager' ? 'building_ids' : existing.role === 'resident' ? 'unit_ids' : null;
    if (!field) throw assignmentError('role', 'Only manager and resident assignments can be edited.');
    const body = req.body ?? {};
    if (Object.keys(body).length !== 1 || !Object.hasOwn(body, field)) {
      throw assignmentError(field, 'Provide only the assignments for this account?s role.');
    }
    const values = body[field];
    if (!Array.isArray(values) || !values.length
      || values.some(value => typeof value !== 'string' || !UUID_PATTERN.test(value.trim()))) {
      throw assignmentError(field, 'Choose at least one valid assignment.');
    }
    const { buildingIds, unitIds } = await validateAssignments(
      field === 'building_ids' ? values : [],
      field === 'unit_ids' ? values : [],
    );
    const updated = await userRepository.updateAssignments(id, existing.role, {
      building_ids: buildingIds, unit_ids: unitIds,
    });
    if (!updated) throw missingAccount();
    return res.json(toPublicUser(updated));
  } catch (error) {
    return next(error);
  }
});

function assignmentError(field, message) {
  return new AppError('VALIDATION_ERROR', 'The request contains invalid data.', 422, [{ field, message }]);
}

function missingAccount() {
  return new AppError('NOT_FOUND', 'Requested account does not exist.', 404);
}

export default router;
