# Ford Concept CMS

## Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web configuration and a Firebase Admin service-account configuration.
2. Install the Firebase CLI, run `firebase login`, then run `firebase use YOUR_FIREBASE_PROJECT_ID`.
3. Deploy the rules with `firebase deploy --only firestore:rules,firestore:indexes`.
4. Create an administrator in Firebase Authentication, then create `users/{uid}` with `{ "role": "admin" }` in Firestore.
5. Install and run the API with `npm install --prefix server` and `npm run server:dev`.
6. Run the customer app with `npm run dev` and open `/admin` for the CMS.

For Vercel, create a separate project from the `server` directory. The included [server/vercel.json](server/vercel.json) deploys the Express app as a Vercel Node function. Set `CLIENT_ORIGIN=https://ford-lilac.vercel.app` in the backend project and redeploy the backend after every backend code change. The frontend project proxies `/api/*` to `https://ford-api.vercel.app/api/*` through [vercel.json](vercel.json), so set `VITE_API_URL=https://ford-lilac.vercel.app/api/`. For local development, use `VITE_API_URL=http://localhost:4000/api` while the Express server is running.

The Express API is the only writer. Public product reads include only visible products; zero stock is returned as unavailable. Admin writes require a Firebase ID token and a matching `users` document with the `admin` role.