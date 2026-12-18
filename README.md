# Ford Concept CMS

## Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web configuration and a Firebase Admin service-account configuration.
2. Install the Firebase CLI, run `firebase login`, then run `firebase use YOUR_FIREBASE_PROJECT_ID`.
3. Deploy the rules with `firebase deploy --only firestore:rules,firestore:indexes`.
4. Create an administrator in Firebase Authentication, then create `users/{uid}` with `{ "role": "admin" }` in Firestore.
5. Install and run the API with `npm install --prefix server` and `npm run server:dev`.
6. Run the customer app with `npm run dev` and open `/admin` for the CMS.

## Customer accounts

In Firebase Console, enable **Email/Password** and (optionally) **Google** under Authentication > Sign-in method. The customer app uses the Firebase web settings in `.env` (`REACT_APP_FIREBASE_*` or `VITE_FIREBASE_*`); no service-account credentials belong in the frontend. The navbar account icon opens `/login` for guests and `/profile` for signed-in users. Email/password registration, Google sign-in, password reset, and profile updates require the corresponding Firebase Authentication providers to be enabled. Profile name and picture URL are stored on the Firebase Authentication user; a picture URL must be publicly reachable.

For Vercel, use the root project only. The root [api/[...path].ts](api/[...path].ts) exposes the Express API under the same domain, so the frontend uses `/api` without cross-origin requests. The root Vercel project must be connected to this repository with **Root Directory** set to `.`. Add the Firebase Admin variables to that same project and redeploy. Do not attach the frontend project to `ford-api.vercel.app`; that domain must either be removed or assigned to a separate deployment of the `server` directory using [server/vercel.json](server/vercel.json). For local development, run `npm run server:dev`; Vite proxies `/api` to `http://localhost:4000`.

The Express API is the only writer. Public product reads include only visible products; zero stock is returned as unavailable. If the Admin API is unavailable, the vehicle catalogue falls back to direct Firebase Web SDK reads of visible cars, governed by the Firestore rules. If no live cars are listed, the Vehicles page shows clearly labeled featured examples; their prices and availability are illustrative. Deploy the Firestore indexes and rules with the command above. Admin writes require a Firebase ID token and a matching `users` document with the `admin` role.

To offer real paint-color images in Vehicle Builder, edit a car in `/admin` and add a color image for each available finish. Each entry needs a color name, swatch color, and direct image URL; an optional additional price can be entered. The builder switches to the saved image URL and does not apply color filters. Cars without configured color images continue to use their main image.

## Gemini vehicle assistant

The home page includes a floating vehicle assistant powered by Gemini. It uses the public vehicle catalog to suggest cars for a customer's needs and clearly treats featured fallback vehicles as examples. For local development, set `GEMINI_API_KEY` in the root `.env` file; the API server loads that file as well as `server/.env`. The model defaults to `gemini-3.5-flash-lite`; `GEMINI_MODEL` can override it. For Vercel, add `GEMINI_API_KEY` under the root project's **Settings > Environment Variables** (and optionally `GEMINI_MODEL`), select the deployment environments where the chatbot should work, then redeploy. The root Vercel project serves both the frontend and `/api/chat`; do not add the key to a `VITE_` variable or frontend code. User messages and the public catalog are sent to Gemini; Gemini API usage may be subject to Google quotas and charges.

The Shop and Electric pages play muted, looping videos inline with custom play/pause controls. The Electric video uses the supplied Reddit media URL, which may expire and need to be refreshed. Muted playback is required for autoplay in most browsers.

## Vehicle troubleshooting flashcards

The `/flashcards` page uses the server-side Gemini API to create up to three safe, non-invasive troubleshooting cards with generated illustrations for selected Ford powertrain and transmission details. The image model defaults to `gemini-2.5-flash-image` and can be changed with `GEMINI_IMAGE_MODEL`; image generation can incur Gemini API charges. The assistant escalates safety-critical symptoms instead of providing repair steps. AI illustrations are conceptual only and do not replace the vehicle owner's manual or a qualified technician.