# Spark Watch

**Live website:** [Visit Spark Watch](https://spark-watch-one.vercel.app/)

**Campus electricity and water monitoring for MNNIT Allahabad.** Spark Watch turns cumulative meter readings into consumption trends, usage alerts, and progress toward savings targets. The public campus walkthrough uses sample figures. Signed-in dashboards use the campus data that each account is allowed to see.

[Quick start](#quick-start) · [Demo walkthrough](#demo-walkthrough) · [How the backend works](#how-the-backend-works) · [API contract](docs/api-contract.md)

## What you can do

| Role | Dashboard | Main tasks |
| --- | --- | --- |
| Administrator | `/dashboard/admin` | Set up buildings, units, and meters. Create accounts and manage assignments. Configure usage limits and savings targets. Review alerts and resident issue reports. |
| Facility manager | `/dashboard` | Record readings or import a CSV for assigned buildings. Review consumption and acknowledge or resolve alerts. |
| Resident | `/dashboard/resident` | View readings, usage trends, and targets for assigned units. Submit utility issue reports. |

## Quick start

Use **Node.js 20.19 or newer**, npm, and MongoDB Atlas or a MongoDB replica set. Recording readings and importing CSV files require transaction support.

**1. Set up the backend.** From the repository root, run:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` in place of `Copy-Item`. Set `MONGODB_URI` and `MONGODB_DB_NAME` in `backend/.env`. Generate a signing secret for `JWT_SECRET` with the command below and paste it into your local environment file.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

On a fresh database, set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in the same file. The password must have at least 12 characters and be at most 72 bytes. Keep credentials and signing secrets out of Git.

```sh
npm run bootstrap:admin
npm run dev
```

The API runs on port `8000` by default. Check [the health endpoint](http://127.0.0.1:8000/health) before starting the frontend.

**2. Start the frontend.** In a separate terminal at the repository root, run:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

On macOS or Linux, use `cp .env.example .env.local`. The example sets `SPARK_WATCH_API_BASE_URL` to `http://127.0.0.1:8000/api/v1`. Open [localhost:3000/login](http://localhost:3000/login) and sign in with the account you created.

## Demo walkthrough

1. In **Campus Setup**, create a building, a room, and an electricity meter with code `DEMO-E01`. Assign the meter directly to the room.
2. In **Usage Alerts**, set a **100 kWh** limit for the meter. Return to **Campus Setup** and open **Import readings from CSV**.
3. Upload two cumulative readings, **1,000 kWh** and **1,125 kWh**. Use past timestamps in ascending order. The first reading establishes the baseline. The second records **125 kWh** of consumption, which exceeds the limit by **25 kWh**.
4. Show the alert and consumption trend. Sign in as a resident assigned to that room to see the corresponding unit data.

The importer accepts one CSV file up to **64 KiB** with up to **100 data rows**. Use these exact headers and replace the example timestamps with times appropriate for your demo. If you reuse a meter, its new readings must follow its latest recorded timestamp.

```csv
meter_code,reading_value,recorded_at
DEMO-E01,1000,2026-12-03T18:00:00Z
DEMO-E01,1125,2026-12-03T19:00:00Z
```

## How the backend works

```mermaid
flowchart LR
    Browser["Browser"] --> Next["Next.js frontend server"]
    Next --> API["Express REST API"]
    API --> DB["MongoDB via Mongoose"]
```

- **React and Next.js** render the public pages and dashboards. Tailwind CSS styles the interface, and Recharts displays consumption charts.
- **Node.js and Express** run the API. The backend checks the signed session and applies role and assignment rules. Passwords are hashed with bcrypt. Next.js stores the session token in an HTTP-only cookie.
- **MongoDB and Mongoose** store and query campus records. Schemas model the data, indexes prevent duplicate readings for the same meter and timestamp, and transactions keep imports consistent if a row fails.
- **Manual entry and CSV import** use the same reading logic. The API checks timestamps and cumulative values, subtracts the previous reading, and creates an alert when interval usage exceeds the active limit.

## Development checks

Run `npm run build` from the repository root to check the frontend production build. Run `npm test` from `backend` to test the API against a temporary MongoDB replica set. The suite may download a MongoDB binary on its first run.

- [Backend and MongoDB setup](backend/README.md)
- [Campus sign-in setup](docs/campus-sign-in.md)
- [API contract](docs/api-contract.md)
