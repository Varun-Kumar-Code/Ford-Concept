# Ford Vehicle Experience

A responsive vehicle discovery and customization experience with a Firebase-backed inventory, an administrative catalog, and Gemini-powered assistance.

Customers can explore vehicles and accessories, compare catalog details, configure a vehicle, and get conversational recommendations. Administrators can manage catalog listings through a protected CMS.

## Features

- **Vehicle discovery:** Browse published vehicles and explore featured examples when live inventory is unavailable.
- **Vehicle builder:** Select available paint finishes and options, and view an estimated payment.
- **Shop and electric pages:** Explore accessories and electric vehicles with responsive, inline media.
- **Gemini vehicle assistant:** Ask questions and get recommendations informed by the public vehicle catalog.
- **Troubleshooting flashcards:** Generate a small set of guided, non-invasive checks with optional AI illustrations. Safety-critical symptoms are escalated.
- **Customer accounts:** Register, sign in, reset a password, and manage profile details with Firebase Authentication.
- **Admin CMS:** Create, update, and remove vehicle and accessory listings. Admin access requires Firebase Authentication and an `admin` role in Firestore.
- **Responsive interface:** Built for desktop and mobile, with animation and smooth-scroll effects.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| API | Node.js, Express, TypeScript |
| Data and authentication | Firebase Firestore, Firebase Authentication, Firebase Admin SDK |
| AI | Gemini API |
| Hosting | Vercel |

## Getting started

### Requirements

- Node.js 22 or later and npm
- A Firebase project for authentication and Firestore
- A Gemini API key for the assistant and AI-generated troubleshooting content
- Firebase CLI for deploying Firestore rules and indexes

### Install dependencies

From the repository root:

```bash
npm install
npm install --prefix server
```

### Configure environment variables

Copy `.env.example` to `.env`, then fill in the values for your projects. The API server also reads `server/.env` if you prefer to keep server-only settings there.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `REACT_APP_FIREBASE_API_KEY` | Browser | Firebase Web API key |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | Browser | Firebase Authentication domain |
| `REACT_APP_FIREBASE_PROJECT_ID` | Browser | Firebase project ID |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Browser | Firebase Storage bucket |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | Browser | Firebase messaging sender ID |
| `REACT_APP_FIREBASE_APP_ID` | Browser | Firebase Web app ID |
| `FIREBASE_PROJECT_ID` | Server | Firebase Admin project ID |
| `FIREBASE_CLIENT_EMAIL` | Server | Firebase Admin service-account email |
| `FIREBASE_PRIVATE_KEY` | Server | Firebase Admin service-account private key |
| `GEMINI_API_KEY` | Server | Gemini API key |
| `GEMINI_MODEL` | Server | Text model; defaults to `gemini-3.5-flash-lite` |
| `GEMINI_IMAGE_MODEL` | Server | Troubleshooting illustration model; defaults to `gemini-2.5-flash-image` |
| `CLIENT_ORIGIN` | Server | Comma-separated allowed browser origins for CORS |
| `PORT` | Server | Local API port; defaults to `4000` |

**Keep secrets server-side.** Never add `GEMINI_API_KEY`, `FIREBASE_PRIVATE_KEY`, or other service-account credentials to a `VITE_` or `REACT_APP_` variable, frontend code, or a committed file. The `REACT_APP_FIREBASE_*` values configure the Firebase browser SDK; Firebase security must be enforced by Firestore rules.

### Configure Firebase

1. In Firebase Console, enable **Email/Password** sign-in. Enable **Google** sign-in if you want to offer it.
2. Create or select the Firestore database for the project.
3. Deploy the Firestore rules and indexes:

   ```bash
   npx firebase-tools login
   npx firebase-tools use YOUR_FIREBASE_PROJECT_ID
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```

4. To grant admin access, create a Firebase Authentication user, then create a Firestore document at `users/{uid}` using that user's UID and the following data:

   ```json
   {
     "role": "admin"
   }
   ```

The API verifies Firebase ID tokens for admin operations. Firestore rules allow public reads only for visible, non-hidden products and restrict writes to admins.

### Run locally

Start the API and frontend in separate terminals from the repository root:

```bash
npm run server:dev
```

```bash
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:3000`). During local development, Vite proxies `/api` requests to the API at `http://localhost:4000`.

## Routes

| Path | Description |
| --- | --- |
| `/` | Landing page, vehicle showcase, and vehicle assistant |
| `/vehicles` | Vehicle catalog |
| `/vehicles/:vehicleId` | Vehicle builder |
| `/shop` | Accessories and shopping |
| `/electric` | Electric vehicle page |
| `/flashcards` | Gemini-powered troubleshooting flashcards |
| `/login` | Customer sign-in |
| `/signup` | Customer registration |
| `/profile` | Signed-in customer profile |
| `/admin` | Inventory CMS; requires an administrator account |

## API

The Express API is mounted under `/api`. Key endpoints include:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | API status and Firebase Admin configuration status |
| `GET /api/cars` | Public vehicle catalog |
| `GET /api/accessories` | Public accessory catalog |
| `/api/chat` | Gemini vehicle recommendations |
| `/api/troubleshoot` | Troubleshooting card generation |

Admin catalog operations use authenticated endpoints under `/api/admin`, `/api/cars`, and `/api/accessories`. Mutations require a Firebase ID token and an admin role.

## Deploy to Vercel

Deploy the repository as a single Vercel project with **Root Directory** set to `.`. The project builds the frontend and exposes the Express API through the root `api` function on the same domain.

1. Add the required browser Firebase settings and server-side Firebase Admin credentials in **Project Settings → Environment Variables**.
2. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL` and `GEMINI_IMAGE_MODEL`. Select the environments in which each variable should be available.
3. Deploy or redeploy after changing environment variables.
4. Deploy Firestore rules and indexes to the Firebase project used by the deployment.

Do not expose Gemini or Firebase Admin credentials to the browser. The chat API forwards the user's message and the public vehicle catalog to Gemini; usage may be subject to Google quotas and charges. If an API request fails, inspect the Vercel function logs for the request.

For standalone API deployments, see [`server/vercel.json`](server/vercel.json). Do not point the frontend at a separate API deployment unless its URL and CORS configuration have been deliberately set up.

## Development commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server:dev` | Start the Express API in watch mode |
| `npm run build` | Type-check and build the frontend |
| `npm run server:build` | Type-check the API server |
| `npm test` | Run the Vitest suite |
| `npm run lint` | Lint frontend source files |
| `npm run preview` | Preview the production frontend build |

## Content and safety notes

- Featured fallback vehicles are examples; their pricing and availability are illustrative, not live inventory.
- Catalog prices and stock should be maintained in the admin CMS and verified with a dealer before purchase.
- Vehicle builder payment amounts are estimates, not financing offers.
- Troubleshooting content and illustrations are informational only. Follow the owner's manual and contact a qualified technician; do not use the chatbot for emergencies or unsafe repairs.
- The electric-page video uses a third-party media URL that may need to be refreshed if it becomes unavailable.
