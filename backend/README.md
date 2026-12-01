# Spark Watch backend

Express REST API using MongoDB and the [Spark Watch API contract](../docs/api-contract.md). Use Node.js 20.19 or newer.

## Configure and start

1. Run `npm ci` inside `backend` and copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to the server-side Atlas driver connection string and `MONGODB_DB_NAME=spark_watch`. The backend creates collections and indexes in that database on startup. Use an Atlas database user with read/write access to `spark_watch` and authorize the backend host in Atlas Network Access.
3. Set `JWT_SECRET` to a random secret at least 32 bytes long. To generate one locally, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` privately. Run `npm run bootstrap:admin` once to create your first administrator. The command preserves an existing account and its password, and fails if that email belongs to a non-admin account. Remove the bootstrap password from the environment after setup.
5. Run `npm run dev` from `backend`. The default API base is `http://127.0.0.1:8000/api/v1`. The public health endpoint is `/health`.

All campus data on this instance belongs to a single community. Keep `SPARK_WATCH_COMMUNITY_ID` stable after setting up buildings. The default works for a fresh Spark Watch database.

## Collections

| Collection | Purpose |
|---|---|
| `users` | All three roles, unique normalized email, password hash, building or unit assignments |
| `buildings` | Campus buildings with unique codes per community |
| `units` | Floors, rooms and other units, with an optional parent in the same building |
| `meters` | Cumulative electricity or water meters with canonical units |
| `readings` | Cumulative readings, unique per meter and recording timestamp |
| `thresholds` | Per-meter consumption limits |
| `alerts` | Building-scoped threshold events and status |
| `targets` | Building or unit consumption goals for a specified period |

The auth, user-management, building and unit endpoints are available. Create a building and unit before assigning a manager or resident through `POST /api/v1/users`. The meter, reading, analytics, CSV import, threshold, alert and target routes are still pending. The reading-write workflow will handle chronological and cumulative-value rules across documents, and CSV imports require an all-or-nothing write.

## Tests

Run `npm test` from `backend`. The suite starts a temporary local MongoDB instance and may download the test server binary on first run. It sets its own URI, database name and signing secret.
