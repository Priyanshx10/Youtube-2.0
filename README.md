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
