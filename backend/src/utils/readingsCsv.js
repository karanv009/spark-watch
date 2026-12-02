import { AppError } from './errors.js';

const csvField = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\n|$)/y;
export const maxCsvBytes = 65536;

export function invalidRow(row, field, message) {
  return new AppError('VALIDATION_ERROR', 'The CSV contains invalid data.', 422, [{ row, field, message }]);
}

export function parseReadingsCsv(text) {
  const input = text.replace(/^\uFEFF/, '');
  const rows = [];
  let cells = [];
  let position = 0;
  const field = new RegExp(csvField.source, 'y');
  while (position < input.length) {
    field.lastIndex = position;
    const match = field.exec(input);
    if (!match) throw invalidRow(rows.length + 1, 'file', 'Invalid CSV quoting or delimiter.');
    const [, quoted, plain, delimiter] = match;
    cells.push(quoted === undefined ? plain : quoted.replace(/""/g, '"'));
    position = field.lastIndex;
    if (delimiter === ',' && position === input.length) cells.push('');
    if (delimiter !== ',' || position === input.length) {
      rows.push(cells);
      cells = [];
    }
    if (rows.length > 101) throw invalidRow(rows.length, 'file', 'Upload at most 100 readings per file.');
  }
  const header = ['meter_code', 'reading_value', 'recorded_at'];
  if (rows[0]?.length !== header.length || !header.every((name, i) => rows[0][i] === name)) {
    throw invalidRow(1, 'file', 'Use the header meter_code,reading_value,recorded_at.');
  }
  if (rows.length < 2) throw invalidRow(2, 'file', 'Add at least one reading.');
  return rows.slice(1).map(([meter_code, value, recorded_at, ...extra], i) => {
    const row = i + 2;
    if (recorded_at === undefined || extra.length) throw invalidRow(row, 'file', 'Use exactly three columns.');
    if (!meter_code.trim()) throw invalidRow(row, 'meter_code', 'Enter a meter code.');
    const reading_value = Number(value);
    if (!value.trim() || !Number.isFinite(reading_value) || reading_value < 0) {
      throw invalidRow(row, 'reading_value', 'Enter a non-negative number.');
    }
    return { row, meter_code: meter_code.trim(), reading_value, recorded_at: recorded_at.trim() };
  });
}

