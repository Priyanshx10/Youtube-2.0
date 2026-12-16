# Streamora YouTube provider recovery

## Current production state

- Production alias: https://steamora.vercel.app
- Provider hostname: `youtube-v31.p.rapidapi.com`
- Server proxy credential name: `RAPIDAPI_KEY`
- The browser must call only `/api/youtube`; never ship RapidAPI keys in `REACT_APP_*` variables.
- The latest observed production configuration had an empty `RAPIDAPI_KEY`. The proxy therefore cannot authenticate upstream requests.

## Recovery checklist

1. In RapidAPI, open the exact API used by the code: https://rapidapi.com/ytdlfree/api/youtube-v31 (verify the API's root host is `youtube-v31.p.rapidapi.com` before subscribing; do not confuse it with similarly named YouTube v3 APIs such as `youtube-v311`).
2. Subscribe to an available plan under the same RapidAPI account/application that owns the key intended for Streamora. Review quota, rate limits, billing and any required approval.
3. Generate/copy the app's RapidAPI key in RapidAPI. Do not paste it into chat, source code, GitHub or browser-side environment variables.
4. In Vercel project `steamora`, configure `RAPIDAPI_KEY` as a server-side Secret for Production, Preview and Development as needed. Keep `RAPIDAPI_HOST=youtube-v31.p.rapidapi.com`.
5. Redeploy the preview branch and test `/api/youtube?endpoint=search&part=snippet&q=javascript&type=video&maxResults=2`.
6. A successful proxy test returns HTTP 200 with an `items` array. HTTP 403 indicates API subscription/credential association; HTTP 429 indicates quota/rate limiting; HTTP 503 indicates missing server configuration.
7. Merge the tested recovery branch via PR and promote the resulting main commit to production.

## Security

- The former client-side `REACT_APP_RAPID_API_KEY` was marked retired/compromised and must not be restored or reused in the browser bundle.
- Keep the new RapidAPI key exclusively in Vercel's server-side `RAPIDAPI_KEY` secret.
- Never log or disclose credential values.
