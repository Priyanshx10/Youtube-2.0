# Steamora

Steamora is a modern, study-focused video discovery experience built with React. Explore videos by topic, search for creators and ideas, open video details, browse creator channels, and keep personal learning notes.

## Stack

- React 19 and Create React App 5
- Material UI components and icons
- React Router
- YouTube Data API through a Vercel serverless proxy and RapidAPI
- Vercel hosting

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`.
3. Set the server-side RapidAPI variables described below.
4. Optionally configure Google Identity Services for the sign-in UI.
5. Start the app: `npm start`
6. Create a production build: `npm run build`

Never commit API credentials. Keep the RapidAPI key server-side; do not expose it through a `REACT_APP_*` variable.

## Main routes

- `/` — learning dashboard and video discovery by category
- `/search/:searchTerm` — search results
- `/video/:id` — video playback, related videos, and learning notes
- `/channel/:id` — creator details and latest videos

## Study-first discovery

Streamora provides study-focused subject filters (Computer Science, Data Structures, Java, Python, Web Development, AI/ML, System Design, SQL, Mathematics, Science, Engineering and exam preparation). Search results are loaded in pages using the provider's pagination token. YouTube's catalogue is not copied into Streamora; results are discovered live through the configured YouTube data provider, and availability depends on its API quota, subscription, and key.

## Environment variables

### Server-side (required for video discovery)

Set these variables in your local `.env` file and in Vercel Project Settings → Environment Variables for the Production environment:

- `RAPIDAPI_KEY` — RapidAPI key for the subscribed YouTube v31 API.
- `RAPIDAPI_HOST` — optional; defaults to `youtube-v31.p.rapidapi.com`.

The Vercel serverless function at `/api/youtube` reads these exact names from `process.env`. The `REACT_APP_*` prefix is intentionally not used for the RapidAPI key because Create React App exposes prefixed variables in the browser bundle. After changing Vercel environment variables, redeploy the application.

If search fails, check the Vercel Function Logs for `/api/youtube` and the RapidAPI application's subscription, request usage, quota, and credential status. The public error message alone cannot identify which upstream condition occurred.

### Browser-side Google sign-in (optional)

- `REACT_APP_GOOGLE_CLIENT_ID` — Google Identity Services Web OAuth client ID. Add the exact local and production Streamora origins to Authorized JavaScript origins in Google Cloud Console.

Google sign-in currently provides a browser-side profile for the interface only. This frontend-only app does not verify Google ID tokens on a trusted server or provision server-side user accounts. Do not use this profile as an authorization boundary or store sensitive user data against it until server-side token verification and account/session handling are implemented.

## Known limitations

- Some YouTube videos cannot be embedded because their owners restrict playback on external websites. Streamora provides a Watch on YouTube fallback where available.
- Saved lessons and learning notes are stored in the current browser's local storage; they are not synchronized across devices or accounts.
- Video availability and search reliability depend on the third-party provider and its quota.
