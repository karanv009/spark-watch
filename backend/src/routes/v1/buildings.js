import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { Building, Unit, UNIT_TYPES, UUID_PATTERN } from '../../models/Campus.js';
import { AppError } from '../../utils/errors.js';
import { paginatedResponse, pagination } from '../../utils/response.js';

const router = Router();
router.use(authenticate);

const buildingFields = 'id name code address created_at -_id';
const unitFields = 'id building_id name unit_type parent_unit_id -_id';

function invalid(field, message) {
  return new AppError('VALIDATION_ERROR', 'The request contains invalid data.', 422, [{ field, message }]);
}

function notFound() {
  return new AppError('NOT_FOUND', 'Requested resource does not exist.', 404);
}

async function buildingScope(user) {
  if (user.role === 'admin') return { community_id: env.communityId };
  const ids = user.role === 'manager'
    ? user.building_ids
    : await Unit.distinct('building_id', { id: { $in: user.unit_ids } });
  return { community_id: env.communityId, id: { $in: ids } };
}

async function list(Model, filter, fields, req, res, defaultLimit) {
  const { limit, offset } = pagination(req.query, defaultLimit);
  const [items, total] = await Promise.all([
    Model.find(filter, fields).sort({ _id: 1 }).skip(offset).limit(limit).lean(),
    Model.countDocuments(filter),
  ]);
  return res.json(paginatedResponse(items, total, limit, offset));
}

router.get('/', async (req, res, next) => {
  try {
    return await list(Building, await buildingScope(req.user), buildingFields, req, res);
  } catch (error) {
    return next(error);
  }
});

router.post('/', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { name, code, address } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim()) throw invalid('name', 'Name is required.');
    if (typeof code !== 'string' || !code.trim()) throw invalid('code', 'Code is required.');
    if (address !== undefined && typeof address !== 'string') throw invalid('address', 'Address must be a string.');

    const building = await Building.create({ name, code, address, community_id: env.communityId });
    return res.status(201).json({
      id: building.id,
      name: building.name,
      code: building.code,
      address: building.address,
      created_at: building.created_at,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.code) {
      return next(new AppError('DUPLICATE_CODE', 'A building with this code already exists.', 409));
    }
    return next(error);
  }
});

router.get('/:buildingId/units', async (req, res, next) => {
  try {
    const { buildingId } = req.params;
    const scope = await buildingScope(req.user);
    const inScope = !scope.id || scope.id.$in.includes(buildingId);
    if (!inScope || !await Building.exists({ id: buildingId, community_id: scope.community_id })) {
      throw notFound();
    }

    const filter = { building_id: buildingId };
    if (req.user.role === 'resident') filter.id = { $in: req.user.unit_ids };
    return await list(Unit, filter, unitFields, req, res, 100);
  } catch (error) {
    return next(error);
  }
});

router.post('/:buildingId/units', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { buildingId } = req.params;
    const { name, unit_type, parent_unit_id = null } = req.body ?? {};
    if (!await Building.exists({ id: buildingId, community_id: env.communityId })) throw notFound();
    if (typeof name !== 'string' || !name.trim()) throw invalid('name', 'Name is required.');
    if (!UNIT_TYPES.includes(unit_type)) throw invalid('unit_type', 'Choose floor, room, or other.');
    if (parent_unit_id !== null) {
      if (typeof parent_unit_id !== 'string' || !UUID_PATTERN.test(parent_unit_id)) {
        throw invalid('parent_unit_id', 'Parent unit ID must be a UUID.');
      }
      const parent = await Unit.findOne({ id: parent_unit_id, building_id: buildingId }, 'unit_type').lean();
      if (!parent || (unit_type === 'room' && parent.unit_type !== 'floor')) {
        throw invalid('parent_unit_id', 'Choose a parent in this building. A room parent must be a floor.');
      }
    }

    const unit = await Unit.create({ building_id: buildingId, name, unit_type, parent_unit_id });
    return res.status(201).json({
      id: unit.id,
      building_id: unit.building_id,
      name: unit.name,
      unit_type: unit.unit_type,
      parent_unit_id: unit.parent_unit_id,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
