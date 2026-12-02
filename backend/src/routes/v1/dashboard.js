import { Router } from 'express';
import { env } from '../../config/env.js';
import { authenticate, authorizeRoles } from '../../middleware/auth.js';
import { Building, Meter, Reading, Unit } from '../../models/Campus.js';
import { User } from '../../models/User.js';

const router = Router();
router.use(authenticate);

router.get('/admin', authorizeRoles('admin'), async (_req, res, next) => {
  try {
    const scope = { community_id: env.communityId };
    const [buildings, electricity, water, accounts] = await Promise.all([
      Building.countDocuments(scope),
      Meter.countDocuments({ ...scope, utility_type: 'electricity' }),
      Meter.countDocuments({ ...scope, utility_type: 'water' }),
      User.countDocuments(),
    ]);
    return res.json({ buildings, electricity_meters: electricity, water_meters: water, accounts });
  } catch (error) {
    return next(error);
  }
});

router.get('/resident', authorizeRoles('resident'), async (req, res, next) => {
  try {
    const units = await Unit.find({ id: { $in: req.user.unit_ids } }, 'id name building_id -_id')
      .sort({ name: 1, id: 1 }).lean();
    const scope = { community_id: env.communityId, id: { $in: units.map(unit => unit.building_id) } };
    const buildings = await Building.find(scope, 'id name -_id').lean();
    const names = new Map(buildings.map(building => [building.id, building.name]));
    const assigned = units.filter(unit => names.has(unit.building_id)).map(unit => ({
      ...unit, building_name: names.get(unit.building_id),
    }));
    const meterScope = { community_id: env.communityId, unit_id: { $in: assigned.map(unit => unit.id) } };
    const meters = await Meter.find(meterScope, 'id unit_id name utility_type unit -_id').lean();
    const meterIds = meters.map(meter => meter.id);
    const end = new Date();
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 6);
    start.setUTCHours(0, 0, 0, 0);
    const previousStart = new Date(start.getTime() - 7 * 86400000);
    const [usage, latest] = await Promise.all([
      Reading.aggregate([
        { $match: {
          meter_id: { $in: meterIds }, recorded_at: { $gte: previousStart, $lte: end },
          consumption_since_previous: { $type: 'number' },
        } },
        { $group: {
          _id: { meter: '$meter_id', current: { $gte: ['$recorded_at', start] } },
          total: { $sum: '$consumption_since_previous' },
        } },
      ]),
      Reading.aggregate([
        { $match: { meter_id: { $in: meterIds }, recorded_at: { $lte: end } } },
        { $sort: { recorded_at: -1, _id: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, id: 1, meter_id: 1, unit: 1, recorded_at: 1, reading_value: 1, consumption_since_previous: 1 } },
      ]),
    ]);
    const byMeter = new Map(meters.map(meter => [meter.id, meter]));
    const totals = {};
    for (const utility of ['electricity', 'water']) {
      const ids = new Set(meters.filter(meter => meter.utility_type === utility).map(meter => meter.id));
      const sum = (current) => {
        const entries = usage.filter(row => ids.has(row._id.meter) && row._id.current === current);
        return entries.length ? entries.reduce((total, row) => total + row.total, 0) : null;
      };
      totals[utility] = { current: sum(true), previous: sum(false), meters: ids.size };
    }
    return res.json({
      units: assigned,
      electricity_meters: totals.electricity.meters,
      water_meters: totals.water.meters,
      usage: totals,
      recent_readings: latest.map(reading => ({
        ...reading, meter_name: byMeter.get(reading.meter_id).name, unit_id: byMeter.get(reading.meter_id).unit_id,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
