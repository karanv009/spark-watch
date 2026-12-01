# Campus sign-in

Start the [Spark Watch backend](../backend/README.md), then copy the root `.env.example` to `.env.local` and start the frontend with `npm ci` and `npm run dev`. Open `/login` directly or through the reception scene.

The frontend server uses `SPARK_WATCH_API_BASE_URL` to contact the backend. Its default local example is `http://127.0.0.1:8000/api/v1`. If the frontend and backend run on separate hosts, set this variable to the backend URL reachable by the frontend server.

Sign in with the administrator account created during setup, or with a manager or resident account created by an administrator. The protected `/dashboard` shows the account role and its campus access. Sign out to clear the session. The frontend stores the session in an HTTP-only cookie and verifies the current account with the backend when opening the dashboard.
