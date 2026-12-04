'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE } from '@/services/auth';
import { campusRequest } from '@/services/campus';

function text(form, key) {
  return String(form.get(key) ?? '').trim();
}

async function create(path, data, query, destination = '/dashboard', hash = '') {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    const result = await campusRequest(token, path, data);
    if (path === '/buildings') query.set('building', result.id);
    if (path === '/meters') query.set('meter', result.id);
  } catch (error) {
    return { error: error.message };
  }
  redirect(destination + '?' + query + hash);
}

export async function createBuilding(_state, form) {
  return create('/buildings', {
    name: text(form, 'name'), code: text(form, 'code'), address: text(form, 'address'),
  }, new URLSearchParams(), '/dashboard/admin', '#campus');
}

export async function createUnit(building, _state, form) {
  return create('/buildings/' + encodeURIComponent(building) + '/units', {
    name: text(form, 'name'),
    unit_type: text(form, 'unit_type'),
    parent_unit_id: text(form, 'parent_unit_id') || null,
  }, new URLSearchParams({ building }), '/dashboard/admin', '#campus');
}

export async function createMeter(building, _state, form) {
  return create('/meters', {
    building_id: building,
    unit_id: text(form, 'unit_id') || null,
    name: text(form, 'name'),
    code: text(form, 'code'),
    utility_type: text(form, 'utility_type'),
  }, new URLSearchParams({ building }), '/dashboard/admin', '#meters');
}

export async function createReading(building, meter, base, _state, form) {
  const value = text(form, 'reading_value');
  return create('/readings', {
    meter_id: meter,
    reading_value: value === '' ? null : Number(value),
    recorded_at: text(form, 'recorded_at'),
  }, new URLSearchParams({ building, meter }), base, base === '/dashboard/admin' ? '#meter-history' : '');
}

export async function createAccount(_state, form) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  const role = text(form, 'role');
  const assignments = form.getAll('assignments').map(String);
  try {
    await campusRequest(token, '/users', {
      name: text(form, 'name'), email: text(form, 'email'),
      password: String(form.get('password') ?? ''), role,
      building_ids: role === 'manager' ? assignments : [],
      unit_ids: role === 'resident' ? assignments : [],
    });
  } catch (error) {
    return { error: error.message };
  }
  redirect('/dashboard/admin#accounts');
}


export async function addThreshold(building, meter, _state, form) {
  const value = text(form, 'max_consumption');
  return alertAction('/thresholds', {
    meter_id: meter, max_consumption: value === '' ? null : Number(value),
  }, '/dashboard/admin', building, meter);
}

export async function deactivateThreshold(building, meter, id) {
  return alertAction('/thresholds/' + encodeURIComponent(id) + '/deactivate', {}, '/dashboard/admin', building, meter);
}

export async function updateAlert(base, building, meter, id, action) {
  if (!['acknowledge', 'resolve'].includes(action)) return { error: 'Invalid alert action.' };
  const destination = base === '/dashboard/admin' ? base : '/dashboard';
  return alertAction('/alerts/' + encodeURIComponent(id) + '/' + action, {}, destination, building, meter,
    action === 'resolve' ? 'resolved' : 'acknowledged');
}

async function alertAction(path, data, destination, building, meter, status) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    await campusRequest(token, path, data);
  } catch (error) {
    return { error: error.message };
  }
  const query = new URLSearchParams({ building });
  if (meter) query.set('meter', meter);
  if (status) query.set('alertStatus', status);
  redirect(destination + '?' + query + '#alerts');
}


export async function createTarget(building, meter, _state, form) {
  const unit = text(form, 'scope');
  const budget = text(form, 'target_consumption');
  const start = text(form, 'start');
  const end = text(form, 'end');
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    await campusRequest(token, '/targets', {
      scope_type: unit ? 'unit' : 'building', scope_id: unit || building,
      utility_type: text(form, 'utility_type'), target_consumption: budget === '' ? null : Number(budget),
      period_start: start + 'T00:00:00Z', period_end: end + 'T23:59:59.999Z', description: text(form, 'description'),
    });
  } catch (error) {
    return { error: error.message };
  }
  const query = new URLSearchParams({ building });
  if (meter) query.set('meter', meter);
  redirect('/dashboard/admin?' + query + '#targets');
}


export async function importReadings(_state, form) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  const file = form.get('file');
  if (!file?.size || file.size > 65536) return { error: 'Choose a CSV file no larger than 64 KiB.' };
  const data = new FormData();
  data.set('file', file);
  try {
    const result = await campusRequest(token, '/readings/import', data);
    revalidatePath('/dashboard', 'layout');
    return { message: 'Imported ' + result.imported_count + (result.imported_count === 1 ? ' reading.' : ' readings.') };
  } catch (error) {
    return { error: error.message };
  }
}


export async function saveAssignments(accountId, role, offset, _state, form) {
  const field = role === 'manager' ? 'building_ids' : role === 'resident' ? 'unit_ids' : null;
  if (!field) return { error: 'This account does not need campus assignments.' };
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    await campusRequest(token, '/users/' + encodeURIComponent(accountId) + '/assignments', {
      [field]: form.getAll('assignments').map(String),
    }, 'PATCH');
  } catch (error) {
    return { error: error.message };
  }
  redirect('/dashboard/admin?accounts=' + encodeURIComponent(offset) + '#accounts');
}


export async function submitIssue(_state, form) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    await campusRequest(token, '/issues', {
      unit_id: text(form, 'unit_id'), category: text(form, 'category'),
      title: text(form, 'title'), description: text(form, 'description'),
    });
  } catch (error) {
    return { error: error.message };
  }
  redirect('/dashboard/resident/issues');
}

export async function editIssueStatus(id, status, filter, offset) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    await campusRequest(token, '/issues/' + encodeURIComponent(id) + '/status', { status }, 'PATCH');
  } catch (error) {
    return { error: error.message };
  }
  const query = new URLSearchParams();
  if (filter) query.set('status', filter);
  // A moved report leaves the active filter; return to its first page.
  if (!filter && offset > 0) query.set('offset', offset);
  redirect('/dashboard/admin/issues' + (query.size ? '?' + query : ''));
}

