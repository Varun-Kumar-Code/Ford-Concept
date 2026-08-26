# Ford Concept CMS

## Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web configuration and a Firebase Admin service-account configuration.
2. Create Firestore collections named `cars`, `accessories`, and `users`.
3. Add the administrator's Firebase Auth UID as `users/{uid}` with `{ "role": "admin" }`.
4. Install and run the API with `npm install --prefix server` and `npm run server:dev`.
5. Run the customer app with `npm run dev` and open `/admin` for the CMS.

The Express API is the only writer. Public product reads include only visible products; zero stock is returned as unavailable. Admin writes require a Firebase ID token and a matching `users` document with the `admin` role.