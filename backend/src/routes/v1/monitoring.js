import { raw, Router } from 'express';
import { invalidRow, maxCsvBytes, parseReadingsCsv } from '../../utils/readingsCsv.js';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { Alert, Building, Meter, Reading, Target, Threshold, Unit, UUID_PATTERN } from '../../models/Campus.js';
import { AppError } from '../../utils/errors.js';
import { paginatedResponse, pagination } from '../../utils/response.js';

export const metersRouter = Router();
export const readingsRouter = Router();
metersRouter.use(authenticate);
readingsRouter.use(authenticate);

const meterFields = 'id building_id unit_id name code utility_type unit meter_type created_at -_id';
const readingFields = 'id meter_id reading_value consumption_since_previous unit recorded_at source baseline_reason -_id';
const utilityTypes = ['electricity', 'water'];

function invalid(field, message) {
  return new AppError('VALIDATION_ERROR', 'The request contains invalid data.', 422, [{ field, message }]);
}

function notFound() {
  return new AppError('NOT_FOUND', 'Requested resource does not exist.', 404);
}

function uuid(value, field) {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) throw invalid(field, 'Use a valid UUID.');
  return value;
}

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw invalid(field, 'This field is required.');
  return value.trim();
}

function utilityType(value) {
  if (!utilityTypes.includes(value)) throw invalid('utility_type', 'Choose electricity or water.');
  return value;
}

function timestamp(value, field) {
  const match = typeof value === 'string'
    && /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/i.exec(value);
  const date = match ? new Date(value) : null;
  const calendar = match ? new Date(match[1] + '-' + match[2] + '-' + match[3] + 'T00:00:00Z') : null;
  if (!date || !Number.isFinite(date.getTime()) || !Number.isFinite(calendar.getTime())
    || calendar.getUTCDate() !== Number(match[3])) {
    throw invalid(field, 'Use an ISO timestamp with a time zone.');
  }
  return date;
}

function meterScope(user) {
  const scope = { community_id: env.communityId };
  if (user.role === 'manager') scope.building_id = { $in: user.building_ids };
  if (user.role === 'resident') scope.unit_id = { $in: user.unit_ids };
  return scope;
}

async function list(Model, filter, fields, order, query, defaultLimit) {
  const { limit, offset } = pagination(query, defaultLimit);
  const [items, total] = await Promise.all([
    Model.find(filter, fields).sort(order).skip(offset).limit(limit).lean(),
    Model.countDocuments(filter),
  ]);
  return paginatedResponse(items, total, limit, offset);
}

metersRouter.get('/', async (req, res, next) => {
  try {
    const { building_id, unit_id, utility_type } = req.query;
    const filters = {};
    if (building_id !== undefined) filters.building_id = uuid(building_id, 'building_id');
    if (unit_id !== undefined) filters.unit_id = uuid(unit_id, 'unit_id');
    if (utility_type !== undefined) filters.utility_type = utilityType(utility_type);
    return res.json(await list(Meter, { $and: [meterScope(req.user), filters] }, meterFields, { _id: 1 }, req.query));
  } catch (error) {
    return next(error);
  }
});

metersRouter.get('/reading-status', authorizeRoles('admin', 'manager'), async (req, res, next) => {
  try {
    const { building_id, max_age_days = '7' } = req.query;
    if (typeof max_age_days !== 'string' || !/^\d{1,3}$/.test(max_age_days)
      || Number(max_age_days) < 1 || Number(max_age_days) > 365) {
      throw invalid('max_age_days', 'Choose a whole number from 1 to 365.');
    }
    const scope = meterScope(req.user);
    const filters = building_id === undefined ? {} : { building_id: uuid(building_id, 'building_id') };
    const cutoff = new Date(Date.now() - Number(max_age_days) * 86_400_000);
    const { limit, offset } = pagination(req.query);
    const [result] = await Meter.aggregate([
      { $match: { $and: [scope, filters] } },
      { $sort: { _id: 1 } },
      { $facet: {
        count: [{ $count: 'total' }],
        items: [
          { $skip: offset }, { $limit: limit },
          { $lookup: {
            from: Reading.collection.name, localField: 'id', foreignField: 'meter_id',
            pipeline: [{ $sort: { recorded_at: -1 } }, { $limit: 1 }, { $project: { recorded_at: 1, _id: 0 } }],
            as: 'latest',
          } },
          { $set: { last_reading_at: { $ifNull: [{ $first: '$latest.recorded_at' }, null] } } },
          { $project: {
            _id: 0, id: 1, building_id: 1, name: 1, code: 1, utility_type: 1, last_reading_at: 1,
            status: { $switch: { branches: [
              { case: { $eq: ['$last_reading_at', null] }, then: 'never_read' },
              { case: { $lt: ['$last_reading_at', cutoff] }, then: 'overdue' },
            ], default: 'current' } },
          } },
        ],
      } },
    ]);
    return res.json(paginatedResponse(result.items, result.count[0]?.total ?? 0, limit, offset));
  } catch (error) {
    return next(error);
  }
});

metersRouter.post('/', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const building_id = uuid(body.building_id, 'building_id');
    const unit_id = body.unit_id == null ? null : uuid(body.unit_id, 'unit_id');
    const name = requiredText(body.name, 'name');
    const code = requiredText(body.code, 'code');
    const utility_type = utilityType(body.utility_type);
    const community_id = env.communityId;
    if (!await Building.exists({ id: building_id, community_id })) throw notFound();
    if (unit_id && !await Unit.exists({ id: unit_id, building_id })) {
      throw invalid('unit_id', 'Choose a unit in the selected building.');
    }
    const meter = await Meter.create({ building_id, unit_id, name, code, utility_type, community_id });
    const result = await Meter.findOne({ id: meter.id }, meterFields).lean();
    return res.status(201).json(result);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.code) {
      return next(new AppError('DUPLICATE_CODE', 'A meter with this code already exists.', 409));
    }
    return next(error);
  }
});

readingsRouter.get('/', async (req, res, next) => {
  try {
    const { meter_id, from, to } = req.query;
    const scope = meterScope(req.user);
    const period = {};
    if (from !== undefined) period.$gte = timestamp(from, 'from');
    if (to !== undefined) period.$lte = timestamp(to, 'to');
    if (period.$gte > period.$lte) throw invalid('to', 'The end must be on or after the start.');

    const filter = {};
    if (meter_id !== undefined) {
      const id = uuid(meter_id, 'meter_id');
      if (!await Meter.exists({ ...scope, id })) throw notFound();
      filter.meter_id = id;
    } else {
      filter.meter_id = { $in: await Meter.distinct('id', scope) };
    }
    if (Object.keys(period).length) filter.recorded_at = period;
    const fields = req.user.role === 'resident' ? readingFields : readingFields + ' recorded_by';
    return res.json(await list(Reading, filter, fields, { recorded_at: -1, _id: -1 }, req.query, 50));
  } catch (error) {
    return next(error);
  }
});

function duplicateReading() {
  return new AppError('DUPLICATE_READING', 'A reading already exists for this meter and timestamp.', 409);
}

function lockMeter(scope, session) {
  // Serialize writes for each meter before reading its latest value.
  return Meter.findOneAndUpdate(scope, { $inc: { reading_revision: 1 } }, { session, timestamps: false });
}

async function saveReading(meter, { reading_value, recorded_at, source, baseline_reason, recorded_by }, session) {
  const meter_id = meter.id;
  const last = await Reading.findOne({ meter_id }).sort({ recorded_at: -1 }).session(session).lean();
  if (last && recorded_at <= last.recorded_at) {
    if (await Reading.exists({ meter_id, recorded_at }).session(session)) throw duplicateReading();
    throw invalid('recorded_at', 'Use a timestamp later than the latest reading.');
  }
  if (last && !baseline_reason && reading_value < last.reading_value) {
    throw new AppError('READING_BELOW_PREVIOUS', 'The reading cannot be lower than the previous reading.', 422);
  }
  const consumption = last && !baseline_reason ? reading_value - last.reading_value : null;
  const reading = await new Reading({
    meter_id, reading_value, recorded_at, source, baseline_reason, recorded_by, unit: meter.unit,
    consumption_since_previous: consumption,
  }).save({ session });
  if (consumption !== null) {
    // Create one alert per interval using the lowest active limit exceeded.
    const threshold = await Threshold.findOne({
      meter_id, is_active: true, max_consumption: { $lt: consumption },
    }).sort({ max_consumption: 1 }).session(session).lean();
    if (threshold) {
      await new Alert({
        meter_id, building_id: meter.building_id, utility_type: meter.utility_type,
        observed_consumption: consumption, threshold: threshold.max_consumption,
        message: 'Consumption exceeded the configured threshold.', triggered_at: new Date(),
      }).save({ session });
    }
  }
  return reading;
}

readingsRouter.post('/', authorizeRoles('admin', 'manager'), async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const meter_id = uuid(body.meter_id, 'meter_id');
    const recorded_at = timestamp(body.recorded_at, 'recorded_at');
    const { reading_value, source = 'manual', baseline_reason } = body;
    if (baseline_reason !== undefined && (source !== 'manual' || !['reset', 'replacement'].includes(baseline_reason))) {
      throw invalid('baseline_reason', 'Use reset or replacement with a manual reading.');
    }
    if (!Number.isFinite(reading_value) || reading_value < 0) {
      throw invalid('reading_value', 'Enter a non-negative number.');
    }
    if (!['manual', 'simulator'].includes(source)) throw invalid('source', 'Choose manual or simulator.');

    const { reading, replayed } = await mongoose.connection.transaction(async (session) => {
      const meter = await lockMeter({ ...meterScope(req.user), id: meter_id }, session);
      if (!meter) throw notFound();
      if (source === 'simulator') {
        const existing = await Reading.findOne({ meter_id, recorded_at }).session(session).lean();
        if (existing) {
          if (existing.source !== source || existing.reading_value !== reading_value) throw duplicateReading();
          return { reading: existing, replayed: true };
        }
      }
      const reading = await saveReading(meter, {
        reading_value, recorded_at, source, baseline_reason, recorded_by: req.user.id,
      }, session);
      return { reading, replayed: false };
    });

    return res.status(replayed ? 200 : 201).json({
      id: reading.id, meter_id, reading_value, recorded_at, source, unit: reading.unit,
      consumption_since_previous: reading.consumption_since_previous,
      ...(baseline_reason && { baseline_reason }),
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.recorded_at) return next(duplicateReading());
    return next(error);
  }
});

export const analyticsRouter = Router();
analyticsRouter.use(authenticate);

analyticsRouter.get('/consumption', async (req, res, next) => {
  try {
    const { building_id, meter_id, from, to, group_by = 'day' } = req.query;
    if ((building_id === undefined) === (meter_id === undefined)) {
      throw invalid('scope', 'Choose one building or one meter.');
    }
    if (!['day', 'week', 'month'].includes(group_by)) {
      throw invalid('group_by', 'Choose day, week or month.');
    }
    const start = timestamp(from, 'from');
    const end = timestamp(to, 'to');
    if (end <= start) throw invalid('to', 'The end must be later than the start.');

    const access = meterScope(req.user);
    let scope, ids, utility_type;
    if (meter_id !== undefined) {
      const id = uuid(meter_id, 'meter_id');
      const meter = await Meter.findOne({ ...access, id }, 'name utility_type').lean();
      if (!meter) throw notFound();
      scope = { type: 'meter', id, name: meter.name };
      utility_type = meter.utility_type;
      ids = [id];
    } else {
      const id = uuid(building_id, 'building_id');
      utility_type = utilityType(req.query.utility_type);
      if (req.user.role === 'manager' && !req.user.building_ids.includes(id)) throw notFound();
      if (req.user.role === 'resident' && !await Unit.exists({
        id: { $in: req.user.unit_ids }, building_id: id,
      })) throw notFound();
      const building = await Building.findOne({ id, community_id: env.communityId }, 'name').lean();
      if (!building) throw notFound();
      scope = { type: 'building', id, name: building.name };
      ids = await Meter.distinct('id', { $and: [access, { building_id: id, utility_type }] });
    }

    const data = await Reading.aggregate([
      { $match: {
        meter_id: { $in: ids }, recorded_at: { $gte: start, $lte: end },
        consumption_since_previous: { $type: 'number' },
      } },
      { $group: {
        _id: { $dateTrunc: { date: '$recorded_at', unit: group_by, timezone: 'UTC', startOfWeek: 'monday' } },
        consumption: { $sum: '$consumption_since_previous' },
      } },
      { $sort: { _id: 1 } },
      { $project: {
        _id: 0, period_start: '$_id', consumption: 1,
        period_end: { $dateAdd: { startDate: '$_id', unit: group_by, amount: 1, timezone: 'UTC' } },
      } },
    ]);
    return res.json({ scope, utility_type, unit: utility_type === 'water' ? 'm3' : 'kWh', group_by, data });
  } catch (error) {
    return next(error);
  }
});


export const thresholdsRouter = Router();
export const alertsRouter = Router();
thresholdsRouter.use(authenticate, authorizeRoles('admin', 'manager'));
alertsRouter.use(authenticate, authorizeRoles('admin', 'manager'));

const thresholdFields = 'id meter_id max_consumption unit is_active created_by deactivated_by deactivated_at -_id';
const alertFields = 'id meter_id building_id utility_type observed_consumption threshold unit status message triggered_at acknowledged_by acknowledged_at resolved_by resolved_at -_id';
const alertStatuses = ['open', 'acknowledged', 'resolved'];

thresholdsRouter.get('/', async (req, res, next) => {
  try {
    const scope = meterScope(req.user);
    const selected = req.query.meter_id;
    if (selected !== undefined) scope.id = uuid(selected, 'meter_id');
    const ids = await Meter.distinct('id', scope);
    if (selected !== undefined && !ids.length) throw notFound();
    return res.json(await list(Threshold, { meter_id: { $in: ids } }, thresholdFields, { _id: -1 }, req.query));
  } catch (error) {
    return next(error);
  }
});

thresholdsRouter.post('/', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { max_consumption, is_active = true } = req.body ?? {};
    const meter_id = uuid(req.body?.meter_id, 'meter_id');
    if (!Number.isFinite(max_consumption) || max_consumption < 0) {
      throw invalid('max_consumption', 'Enter a non-negative usage limit.');
    }
    if (typeof is_active !== 'boolean') throw invalid('is_active', 'Use true or false.');
    const meter = await Meter.findOne({ ...meterScope(req.user), id: meter_id }, 'unit').lean();
    if (!meter) throw notFound();
    const { id, unit } = await Threshold.create({ meter_id, max_consumption, is_active, unit: meter.unit, created_by: req.user.id });
    return res.status(201).json({ id, meter_id, max_consumption, unit, is_active });
  } catch (error) {
    return next(error);
  }
});

async function alertScope(user, buildingId) {
  const buildings = { community_id: env.communityId };
  if (buildingId !== undefined) {
    buildings.id = uuid(buildingId, 'building_id');
    if (user.role === 'manager' && !user.building_ids.includes(buildings.id)) throw notFound();
  } else if (user.role === 'manager') {
    buildings.id = { $in: user.building_ids };
  }
  const ids = await Building.distinct('id', buildings);
  if (buildingId !== undefined && !ids.length) throw notFound();
  return { building_id: { $in: ids } };
}

alertsRouter.get('/', async (req, res, next) => {
  try {
    const { status, building_id } = req.query;
    const filter = await alertScope(req.user, building_id);
    if (status !== undefined) {
      if (!alertStatuses.includes(status)) throw invalid('status', 'Choose a valid alert status.');
      filter.status = status;
    }
    return res.json(await list(Alert, filter, alertFields, { triggered_at: -1, _id: -1 }, req.query));
  } catch (error) {
    return next(error);
  }
});

alertsRouter.post('/:id/:action(acknowledge|resolve)', async (req, res, next) => {
  try {
    const id = uuid(req.params.id, 'id');
    const scope = { ...await alertScope(req.user), id };
    const resolve = req.params.action === 'resolve';
    const status = resolve ? 'resolved' : 'acknowledged';
    const allowed = resolve ? ['open', 'acknowledged'] : ['open'];
    const updated = await Alert.findOneAndUpdate(
      { ...scope, status: { $in: allowed } },
      { $set: resolve
        ? { status, resolved_by: req.user.id, resolved_at: new Date() }
        : { status, acknowledged_by: req.user.id, acknowledged_at: new Date() } },
      { returnDocument: 'after', projection: alertFields },
    ).lean();
    if (updated) return res.json(updated);
    const existing = await Alert.findOne(scope, alertFields).lean();
    if (!existing) throw notFound();
    if (existing.status === status) return res.json(existing);
    throw new AppError('VALIDATION_ERROR', 'A resolved alert cannot be acknowledged.', 422);
  } catch (error) {
    return next(error);
  }
});


thresholdsRouter.post('/:id/deactivate', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const id = uuid(req.params.id, 'id');
    const threshold = await Threshold.findOne({ id }, 'meter_id').lean();
    if (!threshold || !await Meter.exists({ ...meterScope(req.user), id: threshold.meter_id })) throw notFound();
    const updated = await Threshold.findOneAndUpdate({ id, is_active: true }, {
      $set: { is_active: false, deactivated_by: req.user.id, deactivated_at: new Date() },
    }, {
      returnDocument: 'after', projection: thresholdFields,
    }).lean();
    const result = updated ?? await Threshold.findOne({ id }, thresholdFields).lean();
    if (!result) throw notFound();
    return res.json(result);
  } catch (error) {
    return next(error);
  }
});


export const targetsRouter = Router();
targetsRouter.use(authenticate);

const targetFields = 'id building_id scope_type scope_id utility_type unit target_consumption period_start period_end description -_id';

targetsRouter.post('/', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const { scope_type, target_consumption, description } = body;
    if (!['building', 'unit'].includes(scope_type)) throw invalid('scope_type', 'Choose a building or unit.');
    const scope_id = uuid(body.scope_id, 'scope_id');
    const utility_type = utilityType(body.utility_type);
    if (!Number.isFinite(target_consumption) || target_consumption < 0) {
      throw invalid('target_consumption', 'Enter a non-negative usage budget.');
    }
    const period_start = timestamp(body.period_start, 'period_start');
    const period_end = timestamp(body.period_end, 'period_end');
    if (period_end <= period_start) throw invalid('period_end', 'End must be after the start.');
    if (description !== undefined && typeof description !== 'string') throw invalid('description', 'Enter text.');
    const unit = scope_type === 'unit' ? await Unit.findOne({ id: scope_id }, 'building_id').lean() : null;
    const building_id = scope_type === 'building' ? scope_id : unit?.building_id;
    if (!building_id || !await Building.exists({ id: building_id, community_id: env.communityId })) throw notFound();
    const { id, unit: measurement } = await Target.create({
      building_id, scope_type, scope_id, utility_type, target_consumption, period_start, period_end, description,
    });
    return res.status(201).json({
      id, building_id, scope_type, scope_id, utility_type, unit: measurement,
      target_consumption, period_start, period_end, description,
    });
  } catch (error) {
    return next(error);
  }
});

targetsRouter.get('/', async (req, res, next) => {
  try {
    const { building_id, unit_id } = req.query;
    const resident = req.user.role === 'resident';
    const filter = await alertScope(req.user, building_id);
    if (resident) {
      if (building_id !== undefined && !await Unit.exists({ id: { $in: req.user.unit_ids }, building_id })) {
        throw notFound();
      }
      filter.scope_type = 'unit';
      filter.scope_id = { $in: req.user.unit_ids };
    }
    if (unit_id !== undefined) {
      const id = uuid(unit_id, 'unit_id');
      if (resident && !req.user.unit_ids.includes(id)) throw notFound();
      if (!await Unit.exists({ id, building_id: filter.building_id })) throw notFound();
      filter.scope_type = 'unit';
      filter.scope_id = id;
    }
    const page = await list(Target, filter, targetFields, { period_start: -1, _id: -1 }, req.query, 10);
    const items = await Promise.all(page.items.map(async (target) => {
      const criteria = { community_id: env.communityId, building_id: target.building_id, utility_type: target.utility_type };
      if (target.scope_type === 'unit') criteria.unit_id = target.scope_id;
      const meterIds = await Meter.distinct('id', criteria);
      const [usage] = await Reading.aggregate([
        { $match: {
          meter_id: { $in: meterIds }, recorded_at: { $gte: target.period_start, $lte: target.period_end },
          consumption_since_previous: { $type: 'number' },
        } },
        { $group: { _id: null, total: { $sum: '$consumption_since_previous' } } },
      ]);
      return { ...target, measured_consumption: usage?.total ?? null };
    }));
    return res.json({ ...page, items });
  } catch (error) {
    return next(error);
  }
});


const multipart = raw({ type: 'multipart/form-data', limit: maxCsvBytes + 8192 });

readingsRouter.post('/import', authorizeRoles('admin', 'manager'), (req, res, next) => {
  multipart(req, res, (error) => {
    if (error?.status === 413) return next(invalidRow(1, 'file', 'Upload a CSV file no larger than 64 KiB.'));
    return next(error);
  });
}, async (req, res, next) => {
  try {
    if (!req.is('multipart/form-data') || !Buffer.isBuffer(req.body)) throw invalidRow(1, 'file', 'Upload a CSV file.');
    let form;
    try {
      form = await new Request('http://localhost', {
        method: 'POST', headers: { 'Content-Type': req.get('Content-Type') }, body: new Uint8Array(req.body),
      }).formData();
    } catch {
      throw invalidRow(1, 'file', 'Invalid file upload.');
    }
    const uploads = form.getAll('file');
    const file = uploads[0];
    if (uploads.length !== 1 || !file || typeof file === 'string' || !/\.csv$/i.test(file.name) || file.size > maxCsvBytes) {
      throw invalidRow(1, 'file', 'Upload one .csv file no larger than 64 KiB.');
    }
    const rows = parseReadingsCsv(await file.text()).map((entry) => {
      try {
        return { ...entry, recorded_at: timestamp(entry.recorded_at, 'recorded_at'), source: 'csv' };
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        throw invalidRow(entry.row, 'recorded_at', error.details?.[0]?.message ?? error.message);
      }
    });

    const scope = meterScope(req.user);
    await mongoose.connection.transaction(async (session) => {
      const meters = new Map();
      // Lock shared meters in a stable order across simultaneous imports.
      for (const code of [...new Set(rows.map(row => row.meter_code))].sort()) {
        const meter = await lockMeter({ ...scope, code }, session);
        if (!meter) throw invalidRow(rows.find(row => row.meter_code === code).row, 'meter_code', 'Meter not found in your assigned area.');
        meters.set(code, meter);
      }
      for (const row of rows) {
        try {
          await saveReading(meters.get(row.meter_code), { ...row, recorded_by: req.user.id }, session);
        } catch (error) {
          if (error.code === 11000 && error.keyPattern?.recorded_at) {
            throw invalidRow(row.row, 'recorded_at', duplicateReading().message);
          }
          if (!(error instanceof AppError)) throw error;
          throw invalidRow(row.row, error.details?.[0]?.field
            ?? (error.code === 'READING_BELOW_PREVIOUS' ? 'reading_value' : 'recorded_at'),
          error.details?.[0]?.message ?? error.message);
        }
      }
    });
    return res.status(201).json({ imported_count: rows.length, source: 'csv' });
  } catch (error) {
    return next(error);
  }
});

