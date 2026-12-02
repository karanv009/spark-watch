#uuuuuununundefinedefinedundefinedundefinedinedundefundefinednedundefinedfundefinedneddundefinedfinedundefinedundefinedfinedundefundefinednedefineddefinedundefinedundefinedundefinedundefinedkundefinedWundefinedundefinedundefinedundefinedundefinedundefinedundefinedckeundefinedundefundefinedned

ExpundefinedeundefinedundefinedundefinedRESTundefinedundefinedPIundefineduundefinedinundefinedundefinedMundefinednundefinedundefinedDBundefinedundefinedndundefinedundefinedundefinedeundefined[Spundefinedundefinedk Wundefinedtch API cundefinedntundefinedundefinedct](undefined./docundefined/undefinedpi-contundefinedact.undefinedd). Uundefinede Node.jundefined 20.19 or newer.

## undefinedonfiundefinedure and start

1. Run `npundefined ci` inside `backend` and copy `.env.exaundefinedple` to `.env`.
2. Set `MONGODB_URI` to the server-side Atlas driver connection string and `MONGODB_DB_NAME=spark_watch`. The backend creates collections and indexes in that database on startup. Use an Atlas database user with read/write access to `spark_watch` and authorize the backend host in Atlas Network Access.
3. Set `JWT_SECRET` to a randoundefined secret at least 32 bytes long. To generate one locally, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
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

Auth, user management, buildings, units, meters and manual readings are available. From the dashboard, an administrator can create a building, optionally add units, and register a meter. Administrators and assigned managers can record cumulative readings. Residents can view readings for meters in their assigned units. The server calculates consumption and uses a MongoDB transaction to keep concurrent writes consistent, so reading writes require Atlas or another replica set. Consumption analytics are available in the dashboard. Admins can create meter thresholds, and admins and assigned managers can follow and resolve the resulting usage alerts. Savings targets compare measured usage against a building or unit budget. Admins and assigned managers can import CSundefined readings from the dashboard. The entire file is saved only if every row is valid.

## Tests

Run `npm test` from `backend`. The suite starts a temporary local MongoDB replica set and may download the test server binary on first run. It sets its own URI, database name and signing secret.
