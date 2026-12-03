import { randomUUID } from 'node:crypto';
import { model, Schema } from 'mongoose';

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const UNIT_TYPES = Object.freeze(['floor', 'room', 'other']);
const METER_UNITS = Object.freeze({ electricity: 'kWh', water: 'm3' });

const uuid = { type: String, match: UUID_PATTERN, required: true };
const optionalUuid = { ...uuid, required: false, default: null };
const requiredText = { type: String, trim: true, required: true };
const utilityType = { type: String, enum: Object.keys(METER_UNITS), required: true };
const meterUnit = { type: String, enum: Object.values(METER_UNITS), required: true };
const nonNegativeNumber = { type: Number, min: 0, validate: Number.isFinite, required: true };

function campusSchema(fields) {
  return new Schema(
    {
      id: { ...uuid, default: randomUUID, unique: true },
      ...fields,
    },
    {
      timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
      versionKey: false,
    },
  );
}

function setMeterUnit() {
  this.unit = METER_UNITS[this.utility_type];
}

const buildingSchema = campusSchema({
  community_id: uuid,
  name: requiredText,
  code: requiredText,
  address: { type: String, trim: true },
});
buildingSchema.index({ community_id: 1, code: 1 }, { unique: true });

const unitSchema = campusSchema({
  building_id: uuid,
  name: requiredText,
  unit_type: { type: String, enum: UNIT_TYPES, required: true },
  parent_unit_id: optionalUuid,
});
unitSchema.index({ building_id: 1, parent_unit_id: 1 });

const meterSchema = campusSchema({
  community_id: uuid,
  building_id: uuid,
  unit_id: optionalUuid,
  code: requiredText,
  name: requiredText,
  utility_type: utilityType,
  unit: meterUnit,
  reading_revision: { type: Number, default: 0, select: false },
  meter_type: { type: String, enum: ['cumulative'], default: 'cumulative', required: true },
});
meterSchema.pre('validate', setMeterUnit);
meterSchema.index({ community_id: 1, code: 1 }, { unique: true });
meterSchema.index({ building_id: 1, utility_type: 1 });
meterSchema.index({ unit_id: 1 });

const readingSchema = campusSchema({
  meter_id: uuid,
  reading_value: nonNegativeNumber,
  consumption_since_previous: {
    ...nonNegativeNumber,
    required: false,
    default: null,
    validate: (value) => value === null || Number.isFinite(value),
  },
  unit: meterUnit,
  recorded_at: { type: Date, required: true },
  baseline_reason: { type: String, enum: ['reset', 'replacement'] },
  recorded_by: optionalUuid,
  source: { type: String, enum: ['manual', 'csv', 'simulator'], default: 'manual', required: true },
});
readingSchema.index({ meter_id: 1, recorded_at: -1 }, { unique: true });

const thresholdSchema = campusSchema({
  meter_id: uuid,
  max_consumption: nonNegativeNumber,
  unit: meterUnit,
  is_active: { type: Boolean, default: true, required: true },
  created_by: optionalUuid,
  deactivated_by: optionalUuid,
  deactivated_at: Date,
});
thresholdSchema.index({ meter_id: 1, is_active: 1 });

const alertSchema = campusSchema({
  meter_id: uuid,
  building_id: uuid,
  utility_type: utilityType,
  observed_consumption: nonNegativeNumber,
  threshold: nonNegativeNumber,
  unit: meterUnit,
  status: {
    type: String,
    enum: ['open', 'acknowledged', 'resolved'],
    default: 'open',
    required: true,
  },
  message: requiredText,
  triggered_at: { type: Date, required: true },
  acknowledged_by: optionalUuid,
  acknowledged_at: Date,
  resolved_by: optionalUuid,
  resolved_at: Date,
});
alertSchema.pre('validate', setMeterUnit);
alertSchema.index({ building_id: 1, status: 1, triggered_at: -1 });

const targetSchema = campusSchema({
  building_id: uuid,
  scope_type: { type: String, enum: ['building', 'unit'], required: true },
  scope_id: uuid,
  utility_type: utilityType,
  unit: meterUnit,
  target_consumption: nonNegativeNumber,
  period_start: { type: Date, required: true },
  period_end: {
    type: Date,
    required: true,
    validate: {
      validator(value) { return value > this.period_start; },
      message: 'period_end must be later than period_start.',
    },
  },
  description: { type: String, trim: true },
});
targetSchema.pre('validate', setMeterUnit);
targetSchema.index({ building_id: 1, scope_type: 1, scope_id: 1 });

export const Building = model('Building', buildingSchema);
export const Unit = model('Unit', unitSchema);
export const Meter = model('Meter', meterSchema);
export const Reading = model('Reading', readingSchema);
export const Threshold = model('Threshold', thresholdSchema);
export const Alert = model('Alert', alertSchema);
export const Target = model('Target', targetSchema);

export const ISSUE_CATEGORIES = Object.freeze(['electricity', 'water', 'meter', 'other']);
export const ISSUE_STATUSES = Object.freeze(['open', 'in_progress', 'resolved']);

const issueReportSchema = campusSchema({
  community_id: uuid,
  reporter_id: uuid,
  unit_id: uuid,
  category: { type: String, enum: ISSUE_CATEGORIES, required: true },
  title: { ...requiredText, maxlength: 100 },
  description: { ...requiredText, maxlength: 1000 },
  status: { type: String, enum: ISSUE_STATUSES, default: 'open', required: true },
});
issueReportSchema.index({ community_id: 1, reporter_id: 1, created_at: -1 });
issueReportSchema.index({ community_id: 1, status: 1, created_at: -1 });
export const IssueReport = model('IssueReport', issueReportSchema);

