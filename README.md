# Ford Concept CMS

## Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web configuration and a Firebase Admin service-account configuration.
2. Install the Firebase CLI, run `firebase login`, then run `firebase use YOUR_FIREBASE_PROJECT_ID`.
3. Deploy the rules with `firebase deploy --only firestore:rules,firestore:indexes`.
4. Create an administrator in Firebase Authentication, then create `users/{uid}` with `{ "role": "admin" }` in Firestore.
5. Install and run the API with `npm install --prefix server` and `npm run server:dev`.
6. Run the customer app with `npm run dev` and open `/admin` for the CMS.

For Vercel, use the root project only. The root [api/[...path].ts](api/[...path].ts) exposes the Express API under the same domain. Set the Vercel environment variable `VITE_API_URL=https://ford-lilac.vercel.app/api` and redeploy after changing it. Add the Firebase Admin variables to the same Vercel project. For local development, leave `VITE_API_URL` empty and run `npm run server:dev`; Vite proxies `/api` to `http://localhost:4000`.

The Express API is the only writer. Public product reads include only visible products; zero stock is returned as unavailable. Admin writes require a Firebase ID token and a matching `users` document with the `admin` role.