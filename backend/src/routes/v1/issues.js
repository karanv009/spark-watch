import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { Building, IssueReport, Unit, UUID_PATTERN, ISSUE_CATEGORIES, ISSUE_STATUSES } from '../../models/Campus.js';
import { AppError } from '../../utils/errors.js';
import { pagination, paginatedResponse } from '../../utils/response.js';

const router = Router();
const fields = 'id unit_id category title description status created_at updated_at -_id';
router.use(authenticate, authorizeRoles('admin', 'resident'));

function invalid(field, message) {
  return new AppError('VALIDATION_ERROR', 'The request contains invalid data.', 422, [{ field, message }]);
}

function missing() {
  return new AppError('NOT_FOUND', 'The requested resource was not found.', 404);
}

router.get('/', async (req, res, next) => {
  try {
    const filter = { community_id: env.communityId };
    if (req.user.role === 'resident') filter.reporter_id = req.user.id;
    if (req.query.status !== undefined) {
      if (!ISSUE_STATUSES.includes(req.query.status)) throw invalid('status', 'Choose a report status.');
      filter.status = req.query.status;
    }
    const { limit, offset } = pagination(req.query, 10);
    const [items, count] = await Promise.all([
      IssueReport.find(filter, fields).sort({ created_at: -1, _id: -1 }).skip(offset).limit(limit).lean(),
      IssueReport.countDocuments(filter),
    ]);
    const ids = [...new Set(items.map(item => item.unit_id))];
    const units = await Unit.find({ id: { $in: ids } }, 'id name building_id -_id').lean();
    const buildings = await Building.find({ id: { $in: units.map(unit => unit.building_id) }, community_id: env.communityId }, 'id name -_id').lean();
    const buildingNames = new Map(buildings.map(building => [building.id, building.name]));
    const unitLabels = new Map(units.filter(unit => buildingNames.has(unit.building_id))
      .map(unit => [unit.id, { unit_name: unit.name, building_name: buildingNames.get(unit.building_id) }]));
    return res.json(paginatedResponse(items.map(item => ({ ...item, ...unitLabels.get(item.unit_id) })), count, limit, offset));
  } catch (error) {
    return next(error);
  }
});

router.post('/', authorizeRoles('resident'), async (req, res, next) => {
  try {
    const { unit_id, category, title, description } = req.body ?? {};
    if (typeof unit_id !== 'string' || !UUID_PATTERN.test(unit_id)) throw invalid('unit_id', 'Select an assigned unit.');
    if (!ISSUE_CATEGORIES.includes(category)) throw invalid('category', 'Select a category.');
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 100) {
      throw invalid('title', 'Use a title between 1 and 100 characters.');
    }
    if (typeof description !== 'string' || !description.trim() || description.trim().length > 1000) {
      throw invalid('description', 'Use a description between 1 and 1,000 characters.');
    }
    if (!req.user.unit_ids.includes(unit_id)) throw missing();
    const unit = await Unit.findOne({ id: unit_id }, 'building_id').lean();
    if (!unit || !await Building.exists({ id: unit.building_id, community_id: env.communityId })) throw missing();
    const report = await IssueReport.create({
      community_id: env.communityId, reporter_id: req.user.id,
      unit_id, category, title: title.trim(), description: description.trim(),
    });
    return res.status(201).json({ id: report.id, status: report.status });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};
    if (!UUID_PATTERN.test(id)) throw invalid('id', 'Use a valid report ID.');
    if (!['in_progress', 'resolved'].includes(status)) throw invalid('status', 'Choose In progress or Resolved.');
    const scope = { id, community_id: env.communityId };
    const allowed = status === 'resolved' ? ['open', 'in_progress'] : ['open'];
    const updated = await IssueReport.findOneAndUpdate(
      { ...scope, status: { $in: allowed } }, { $set: { status } }, { returnDocument: 'after', projection: fields },
    ).lean();
    if (updated) return res.json(updated);
    const existing = await IssueReport.findOne(scope, fields).lean();
    if (!existing) throw missing();
    if (existing.status === status) return res.json(existing);
    return next(invalid('status', 'A resolved report cannot be moved back to In progress.'));
  } catch (error) {
    return next(error);
  }
});

export default router;

