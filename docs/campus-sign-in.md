# Campus sign-in

Use Node.js 22 or later. Install dependencies with `npm ci`. The reception scene opens `/login`, which is also available directly.

Create a Supabase project and set these variables in `.env.local` or in the deployment environment, then restart or rebuild the app:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
# Optional: list only the providers enabled in your Supabase project.
NEXT_PUBLIC_SPARK_AUTH_PROVIDERS=google,github,linkedin_oidc
```

In Supabase Authentication, enable email/password sign-in and provision campus accounts. Add the exact URLs you use (for example `http://localhost:3000/login` and `https://your-domain.example/login`) to the redirect allow list for password recovery and social sign-in. Enable and configure optional providers in Supabase before listing them in the environment. Use a publishable key here and keep service credentials on the server.

The sign-in page verifies accounts through Supabase and provides a signed-in state and sign-out action. The existing campus walkthrough is public and continues to display its sample readings.

Kayak photography: [Aerial View of a Kayak on the Sea](https://www.pexels.com/photo/aerial-view-of-a-kayak-on-the-sea-8227281/).
