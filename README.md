# HealthLens AI (static build)

Lightweight static React app for AI-powered health checkup demos. All processing runs in the browser (TensorFlow.js where available, otherwise heuristic fallbacks). No login, signup, or backend services are required.

## Local development

- `npm install`
- `npm start` — runs at `http://localhost:3000`

## Production build

- `npm run build` — outputs static assets to `build/`
- Serve `build/` with any static host (e.g., Netlify, Vercel, S3)

## Netlify settings

- **Build command:** `npm run build`
- **Publish directory:** `build`
- No serverless functions or environment variables are required.

## Notes

- Backend code and auth flows were removed; the app is browser-only.
- TensorFlow.js models are loaded from `public/models/<diseaseId>/model.json` if present; otherwise, heuristics are used.
