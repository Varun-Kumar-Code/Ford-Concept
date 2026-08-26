# Ford Concept CMS

## Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web configuration and a Firebase Admin service-account configuration.
2. Install the Firebase CLI, run `firebase login`, then run `firebase use YOUR_FIREBASE_PROJECT_ID`.
3. Deploy the rules with `firebase deploy --only firestore:rules,firestore:indexes`.
4. Create an administrator in Firebase Authentication, then create `users/{uid}` with `{ "role": "admin" }` in Firestore.
5. Install and run the API with `npm install --prefix server` and `npm run server:dev`.
6. Run the customer app with `npm run dev` and open `/admin` for the CMS.

For Vercel, deploy the `server` directory as a separate Node service/project and set the frontend `VITE_API_URL` environment variable to its public API URL, for example `https://ford-api.example.com/api`. `http://localhost:4000/api` only works while the local Express server is running. Do not set `VITE_API_URL` to the frontend URL `https://ford-lilac.vercel.app`; that deployment has no Express API and will return `405 Method Not Allowed` for product writes.

The Express API is the only writer. Public product reads include only visible products; zero stock is returned as unavailable. Admin writes require a Firebase ID token and a matching `users` document with the `admin` role.