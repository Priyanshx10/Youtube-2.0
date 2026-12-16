# Steamora

Steamora is a modern video discovery experience built with React. Explore videos by topic, search for creators and ideas, open video details, and browse creator channels.

## Stack

- React 19 and Create React App
- Material UI icons and components
- React Router
- YouTube Data API via the configured RapidAPI integration
- Vercel hosting

## Run locally

1. Install dependencies: `npm install`
2. Configure the required YouTube/RapidAPI environment variables in your local `.env` file.
3. Start the app: `npm start`
4. Create a production build: `npm run build`

Do not commit API credentials. Configure production secrets in the hosting provider's environment settings.

## Main routes

- `/` — discover videos by category
- `/search/:searchTerm` — search results
- `/video/:id` — video playback and related videos
- `/channel/:id` — creator details and latest videos

## Design

The interface uses a responsive dark visual system, compact category navigation, fluid video cards, accessible controls, loading and error states, and a custom Steamora favicon.


## Study-first discovery and Google sign-in

Streamora searches YouTube's education category first and provides study-focused subject filters (Computer Science, Data Structures, Java, Python, Web Development, AI/ML, System Design, SQL, Mathematics, Science, Engineering and exam preparation). Search results are loaded in pages of up to 50 videos using the provider's pagination token. YouTube's catalogue is not copied into Streamora; results are discovered live through the configured YouTube data provider, and availability depends on its API quota and key.

### Environment variables

Copy `.env.example` to `.env` for local development and configure:

- `REACT_APP_RAPID_API_KEY` and `REACT_APP_RAPID_HOST_KEY` for the existing YouTube search provider.
- `REACT_APP_GOOGLE_CLIENT_ID` for Google Identity Services. Create a Web OAuth client in Google Cloud Console and add the exact Streamora origins (local development and production) to its Authorized JavaScript origins. Set the same variable in Vercel Project Settings → Environment Variables, then redeploy.

Google sign-in currently provides a browser-side signed-in profile for the interface. This frontend-only app does not yet verify Google ID tokens on a trusted server or provision server-side user accounts. Do not use the profile as an authorization boundary or store sensitive user data against it until server-side token verification and account/session handling are added.
