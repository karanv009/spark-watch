# Spark Watch — API Contract

**Status:** Draft v1.0 (MVP)

**Audience:** Frontend, backend, database, and analytics contributors

**Base path:** `/api/v1`

This document is the shared agreement between the Spark Watch frontend and backend. Implement the request and response shapes below unless the team agrees to a change. Update this file in a pull request whenever an API shape changes.

---

## 1. MVP scope

The first integrated version supports:

1. Login and role-based access.
2. Community buildings and their floors/rooms (units).
3. Electricity and water meters.
4. Manual meter readings and CSV import.
5. Consumption calculations and charts.
6. Configurable meter thresholds and alerts.
7. Saving targets.

**Not in the first API milestone:** real IoT hardware, WebSockets, machine-learning predictions, carbon scoring, eco-challenges, and live third-party integrations. Add these after the core workflow works end-to-end.

**Core workflow:** `Create building → Add units → Add meters → Record readings → Calculate consumption → Show analytics → Generate alerts`

## 2. API conventions

| Item | Contract |
|---|---|
| Local backend URL | `http://localhost:8000` |
| API base path | `/api/v1` |
| Request/response format | JSON, except CSV file upload |
| JSON field naming | `snake_case` |
| Resource IDs | UUID strings |
| Date/time format | ISO 8601; timestamps returned in UTC with `Z` |
| Pagination | `limit` and `offset` |
| Authentication | Bearer access token |
| API version | Versioned through `/api/v1` |

For JSON requests, send `Content-Type: application/json` and `Accept: application/json`. For authenticated requests, also send `Authorization: Bearer <access_token>`.

The frontend must read the API URL from an environment variable such as `VITE_API_BASE_URL`; do not hard-code the production URL in components.

## 3. Roles and access rules

| Role | Access |
|---|---|
| `admin` | Manage users, buildings, units, meters, thresholds, targets, readings, and view all community analytics. |
| `manager` | Manage readings and view data/alerts for assigned buildings. |
| `resident` | Read-only access to assigned unit(s) and the meters/readings visible within them. |

### Scope enforcement

- An administrator can access all resources in the configured community.
- A manager can access only buildings assigned to that manager.
- A resident can access only their assigned unit(s).
- The backend must enforce these rules on every protected endpoint. Hiding a button in React is not authorization.
- Requests outside a user's scope should return `403 FORBIDDEN` (or `404 NOT_FOUND` where the backend intentionally avoids revealing that a resource exists).
- The MVP may start with one configured community. Buildings should still be associated with a community in the database so multiple communities can be supported later.

## 4. Core data definitions

### 4.1 Enumerations

| Field | Allowed values |
|---|---|
| `role` | `admin`, `manager`, `resident` |
| `utility_type` | `electricity`, `water` |
| `unit_type` | `floor`, `room`, `other` |
| `reading_source` | `manual`, `csv`, `simulator` |
| `alert_status` | `open`, `acknowledged`, `resolved` |
| `target_scope_type` | `building`, `unit` |

### 4.2 Canonical meter units

- Electricity: `kWh`
- Water: `m3` (cubic metres)

The backend sets/validates the unit based on `utility_type`. A client cannot submit an electricity meter with a water unit.

### 4.3 Meter-reading semantics

**In v1, meter readings are cumulative meter values, not the consumption for that interval.**

Example: previous reading = `1090 kWh`; current reading = `1180 kWh`; consumption since the previous reading = `90 kWh`.

`consumption_since_previous = current_reading_value - previous_reading_value`

Rules:

1. The first reading for a meter has `consumption_since_previous: null`, because there is no previous reading.
2. A new reading must have a timestamp later than the latest saved reading for that meter in v1.
3. A reading lower than the previous reading is rejected with `422 READING_BELOW_PREVIOUS`. Meter rollover/reset handling is outside the first milestone.
4. A meter cannot have two readings with the same `recorded_at` timestamp.
5. The backend stores the original reading value. The frontend must not calculate or persist the authoritative consumption value.

## 5. Authentication APIs

### 5.1 Login

**`POST /api/v1/auth/login`** — Public

Request:

```json
{
  "email": "admin@sparkwatch.demo",
  "password": "your-password"
}
```

Success — `200 OK`:

```json
{
  "access_token": "<jwt-access-token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "user": {
    "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a001",
    "name": "Demo Admin",
    "email": "admin@sparkwatch.demo",
    "role": "admin"
  }
}
```

Invalid credentials return `401 UNAUTHORIZED`.

### 5.2 Current user

**`GET /api/v1/auth/me`** — Authenticated

Success — `200 OK`:

```json
{
  "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a001",
  "name": "Demo Admin",
  "email": "admin@sparkwatch.demo",
  "role": "admin",
  "building_ids": [],
  "unit_ids": []
}
```

For a manager, `building_ids` contains assigned buildings. For a resident, `unit_ids` contains assigned units. Backend authorization remains mandatory even when the frontend uses this response to render the correct dashboard.

## 6. User management APIs

### 6.1 List users

**`GET /api/v1/users?limit=20&offset=0`** — Admin

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a002",
      "name": "Hostel Manager",
      "email": "manager@sparkwatch.demo",
      "role": "manager",
      "building_ids": ["7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010"],
      "unit_ids": []
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### 6.2 Create user

**`POST /api/v1/users`** — Admin

Request:

```json
{
  "name": "Hostel Manager",
  "email": "manager@sparkwatch.demo",
  "password": "temporary-password",
  "role": "manager",
  "building_ids": ["7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010"],
  "unit_ids": []
}
```

Success — `201 CREATED`; return the created user without the password.

Rules: email must be unique; store only a secure password hash; never return or log the password. A manager should have one or more assigned building IDs. A resident should have one or more assigned unit IDs. An admin does not need building or unit assignments.

## 7. Building and unit APIs

### 7.1 List buildings

**`GET /api/v1/buildings?limit=20&offset=0`** — Admin, manager (assigned buildings), resident (buildings containing assigned units)

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
      "name": "Hostel A",
      "code": "HOSTEL-A",
      "address": "Campus, Prayagraj",
      "created_at": "2026-11-29T08:00:00Z"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### 7.2 Create building

**`POST /api/v1/buildings`** — Admin

Request:

```json
{
  "name": "Hostel A",
  "code": "HOSTEL-A",
  "address": "Campus, Prayagraj"
}
```

`address` is optional. `code` must be unique within the community. Success — `201 CREATED`.

### 7.3 List units in a building

**`GET /api/v1/buildings/{building_id}/units`** — Admin, assigned manager, or resident within scope

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a020",
      "building_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
      "name": "Floor 1",
      "unit_type": "floor",
      "parent_unit_id": null
    },
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a021",
      "building_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
      "name": "Room 101",
      "unit_type": "room",
      "parent_unit_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a020"
    }
  ],
  "total": 2,
  "limit": 100,
  "offset": 0
}
```

### 7.4 Create unit

**`POST /api/v1/buildings/{building_id}/units`** — Admin

Request:

```json
{
  "name": "Floor 1",
  "unit_type": "floor",
  "parent_unit_id": null
}
```

For a room inside a floor, use `unit_type: "room"` and provide the floor's ID as `parent_unit_id`. The parent must belong to the same building. Success — `201 CREATED`.

## 8. Meter APIs

### 8.1 List meters

**`GET /api/v1/meters?building_id={id}&utility_type=electricity`** — Admin, manager, resident (within assigned scope)

Supported filters: `building_id`, `unit_id`, `utility_type`.

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
      "building_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
      "unit_id": null,
      "code": "HOSTEL-A-EB1",
      "name": "Hostel A Main Electricity Meter",
      "utility_type": "electricity",
      "unit": "kWh",
      "meter_type": "cumulative",
      "created_at": "2026-11-29T08:00:00Z"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### 8.2 Create meter

**`POST /api/v1/meters`** — Admin

Request:

```json
{
  "building_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
  "unit_id": null,
  "code": "HOSTEL-A-EB1",
  "name": "Hostel A Main Electricity Meter",
  "utility_type": "electricity"
}
```

Rules: `building_id` is required; `unit_id` is optional and, if supplied, must belong to the given building; meter `code` must be unique within the community; the server sets `unit` to `kWh` for electricity and `m3` for water; v1 meters use `meter_type: "cumulative"`. Success — `201 CREATED`.

## 9. Meter-reading APIs

### 9.1 Add a reading

**`POST /api/v1/readings`** — Admin, manager (assigned building)

Request:

```json
{
  "meter_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
  "reading_value": 1180.0,
  "recorded_at": "2026-11-29T08:00:00Z",
  "source": "manual"
}
```

`source` is optional and defaults to `manual`. For simulator-generated readings, use `simulator`. CSV imports set the source to `csv` on the server.

Success — `201 CREATED`:

```json
{
  "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a040",
  "meter_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
  "reading_value": 1180.0,
  "consumption_since_previous": 90.0,
  "unit": "kWh",
  "recorded_at": "2026-11-29T08:00:00Z",
  "source": "manual"
}
```

For a meter's first reading, `consumption_since_previous` is `null`.

### 9.2 List readings

**`GET /api/v1/readings?meter_id={id}&from={timestamp}&to={timestamp}&limit=50&offset=0`** — Admin, manager, resident (within assigned scope)

Filters: `meter_id` (recommended), `from`, `to`, `limit`, and `offset`.

Success — `200 OK` uses the standard paginated response; each item has `id`, `meter_id`, `reading_value`, `consumption_since_previous`, `unit`, `recorded_at`, and `source`.

### 9.3 Import readings from CSV

**`POST /api/v1/readings/import`** — Admin, manager (assigned buildings); `multipart/form-data`, form field `file`.

CSV header (exact column names):

```csv
meter_code,reading_value,recorded_at
HOSTEL-A-EB1,1090.0,2026-11-28T08:00:00Z
HOSTEL-A-EB1,1180.0,2026-11-29T08:00:00Z
```

Success — `201 CREATED`:

```json
{
  "imported_count": 2,
  "source": "csv"
}
```

For v1, import is **all-or-nothing**: if any row is invalid, no rows from that upload are saved. Return `422 VALIDATION_ERROR` with row-level details. Rows for each meter must be in ascending timestamp order and later than that meter's latest stored reading.

## 10. Consumption analytics API

### 10.1 Get consumption series

**`GET /api/v1/analytics/consumption`** — Admin, manager, resident (within assigned scope)

| Query parameter | Required | Description |
|---|---|---|
| `building_id` | One of `building_id` or `meter_id` | Aggregate meters in a building |
| `meter_id` | One of `building_id` or `meter_id` | Return one meter's consumption |
| `utility_type` | When using `building_id` | `electricity` or `water` |
| `from` | Yes | Start timestamp, ISO 8601 |
| `to` | Yes | End timestamp, ISO 8601; later than `from` |
| `group_by` | No | `day`, `week`, or `month`; defaults to `day` |

Exactly one of `building_id` or `meter_id` must be supplied.

Example:

```http
GET /api/v1/analytics/consumption?building_id=7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010&utility_type=electricity&from=2026-11-01T00:00:00Z&to=2026-11-30T23:59:59Z&group_by=day
```

Success — `200 OK`:

```json
{
  "scope": {
    "type": "building",
    "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
    "name": "Hostel A"
  },
  "utility_type": "electricity",
  "unit": "kWh",
  "group_by": "day",
  "data": [
    {
      "period_start": "2026-11-28T00:00:00Z",
      "period_end": "2026-11-29T00:00:00Z",
      "consumption": 90.0
    }
  ]
}
```

Calculation/grouping rules:

- Consumption is the difference between consecutive cumulative readings for the same meter.
- Attribute each interval's consumption to the time bucket containing the **later reading's** timestamp.
- Sum meter consumption when the request is for a building and utility type.
- The first reading for a meter contributes no consumption because there is no previous reading.
- For the MVP, return only buckets with readings/consumption; the frontend should not assume missing buckets are included as zero.
- Do not mix `kWh` and `m3` in one analytics response.

## 11. Threshold and alert APIs

### 11.1 List thresholds

**`GET /api/v1/thresholds`** — Admin; managers may read thresholds for assigned buildings.

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a050",
      "meter_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
      "max_consumption": 100.0,
      "unit": "kWh",
      "is_active": true
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### 11.2 Create threshold

**`POST /api/v1/thresholds`** — Admin

Request:

```json
{
  "meter_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
  "max_consumption": 100.0,
  "is_active": true
}
```

Evaluate the threshold against consumption between consecutive readings for that meter. When consumption is greater than `max_consumption`, the backend creates an open alert. The threshold unit is inherited from the meter.

### 11.3 List alerts

**`GET /api/v1/alerts?status=open&building_id={id}&limit=20&offset=0`** — Admin, manager (assigned buildings)

Supported filters: `status`, `building_id`.

Success — `200 OK`:

```json
{
  "items": [
    {
      "id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a060",
      "meter_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a030",
      "building_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
      "utility_type": "electricity",
      "observed_consumption": 120.0,
      "threshold": 100.0,
      "unit": "kWh",
      "status": "open",
      "message": "Consumption exceeded the configured threshold.",
      "triggered_at": "2026-11-29T08:00:00Z"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### 11.4 Acknowledge or resolve an alert

- **Acknowledge:** `POST /api/v1/alerts/{alert_id}/acknowledge`
- **Resolve:** `POST /api/v1/alerts/{alert_id}/resolve`

Access: Admin, manager (assigned building). Success — `200 OK` with the updated alert. Residents cannot acknowledge or resolve alerts in v1.

## 12. Saving-target APIs

### 12.1 List targets

**`GET /api/v1/targets?building_id={id}`** — Admin, manager (assigned buildings), resident (targets visible to their unit)

### 12.2 Create target

**`POST /api/v1/targets`** — Admin

Request:

```json
{
  "scope_type": "building",
  "scope_id": "7d1a4f9a-3a88-4ed4-a4e6-7860ebd1a010",
  "utility_type": "electricity",
  "target_consumption": 2500.0,
  "period_start": "2026-12-01T00:00:00Z",
  "period_end": "2026-12-31T23:59:59Z",
  "description": "Reduce Hostel A electricity use in December"
}
```

Success — `201 CREATED`.

Rules: `scope_type` determines whether `scope_id` refers to a building or unit; `period_end` must be later than `period_start`; target unit is inherited from `utility_type`; progress compares measured consumption over the target period against `target_consumption`.

## 13. Standard responses and errors

All list endpoints use this paginated shape:

```json
{
  "items": [],
  "total": 0,
  "limit": 20,
  "offset": 0
}
```

All API errors use this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data.",
    "details": [
      {
        "field": "reading_value",
        "message": "The value must be greater than or equal to the previous reading."
      }
    ]
  }
}
```

Common HTTP statuses:

| Status | Meaning |
|---|---|
| `400` | Bad request or malformed input |
| `401` | Missing, invalid, or expired authentication |
| `403` | Authenticated user lacks permission |
| `404` | Resource not found |
| `409` | Duplicate resource or conflicting reading timestamp |
| `422` | Invalid field value or business rule |
| `500` | Unexpected server error |

Common error codes:

| Code | Meaning |
|---|---|
| `VALIDATION_ERROR` | Request validation failed |
| `INVALID_CREDENTIALS` | Email/password combination is incorrect |
| `DUPLICATE_EMAIL` | Email already exists |
| `DUPLICATE_CODE` | Building or meter code already exists |
| `DUPLICATE_READING` | A reading already exists for this meter and timestamp |
| `READING_BELOW_PREVIOUS` | Cumulative reading is below the previous reading |
| `RESOURCE_OUT_OF_SCOPE` | Resource is outside the user's assigned scope |
| `NOT_FOUND` | Requested resource does not exist |

Do not return stack traces, database details, password hashes, or secrets in API responses.

## 14. Health check

**`GET /health`** — Public

Success — `200 OK`:

```json
{
  "status": "ok"
}
```

This endpoint is for deployment checks and basic connectivity tests. It must not expose environment variables or database credentials.

## 15. Frontend/backend integration rules

1. Keep API calls in a frontend service/API layer (for example, `src/services/api.js`), not scattered across components.
2. The frontend sends the access token as a Bearer token on protected requests.
3. The frontend handles `401` by returning the user to login; it must not assume a token remains valid forever.
4. Render loading, empty, validation-error, and server-error states.
5. Use the response's `unit` field when displaying values. Do not label water values as litres when the API returns `m3`.
6. The backend is the source of truth for permissions, consumption calculations, thresholds, and alert creation.
7. Use the same field names and enum values as this document. Do not independently rename fields in React or FastAPI.
8. Discuss contract changes with the team and update this file before merging dependent code.

## 16. MVP implementation order

To reduce integration conflicts, implement and test in this order:

1. `GET /health`, database connection, and shared response/error format.
2. `POST /auth/login` and `GET /auth/me`.
3. Buildings, units, and meters.
4. Manual reading creation and reading history.
5. Consumption analytics.
6. Thresholds and alerts.
7. CSV import and saving targets.
8. Connect React screens to the real APIs and test role-based scope.

**Definition of done for the first end-to-end demo:** An admin can log in, create two buildings, add meters, enter readings, view consumption analytics, and see an alert when a configured threshold is exceeded.
