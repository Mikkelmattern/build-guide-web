# Build Guide Web

The React frontend for **Build Guide**, a site for reading game guides without spoilers. A guide is a tree of sections that stay hidden until you reveal them, and you can read it in story order or as the fastest route.

- **Live site:** [buildguide.mikkelmattern.dk](https://buildguide.mikkelmattern.dk/)
- **Backend (API):** [Mikkelmattern/BuildGuide](https://github.com/Mikkelmattern/BuildGuide)
- **Portfolio:** [mikkelmattern.github.io/BlowfishRepo](https://mikkelmattern.github.io/BlowfishRepo/)

## Features

- **Browse guides:** all published guides on the front page, with a search bar.
- **Read without spoilers:** sections are hidden until you reveal them. Revealing a section reveals everything under it, and you can hide it again.
- **Two reading modes:** switch between story order and fastest route. Your reveals stay the same.
- **Guests and accounts:** guests can reveal sections during their visit. Logged-in users get their reveals saved.
- **Write guides:** logged-in users can create guides for a game, add sections at any depth, delete sections, and publish or unpublish their guides.

## Pages

| Path | Page | Login |
|---|---|---|
| `/` | All published guides | No |
| `/guides/:id` | Read a guide | No |
| `/login`, `/signup` | Log in or create an account | No |
| `/my-guides` | Your own guides, drafts included | Yes |
| `/my-guides/:id` | Edit a guide's sections | Yes |

## Tech

| Area | Technology |
|---|---|
| UI | React 19 |
| Routing | React Router 7 |
| Build | Vite |
| Styling | CSS Modules |
| Login | JWT stored in `localStorage`, read with `jwt-decode` |

All API calls go through `src/apiFacade.js`, which adds the token and turns error responses into messages for the user. The app calls `/api/...` on its own domain, so no API URL is hard-coded.

## Running locally

1. Start the [Build Guide API](https://github.com/Mikkelmattern/BuildGuide) on `http://localhost:7070`.
2. Install and start the frontend:

   ```bash
   npm install
   npm run dev
   ```

3. Open the address Vite prints (usually `http://localhost:5173`). Vite forwards `/api` to the backend on port 7070 (see `vite.config.js`).

## Deployment

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/deploy.yml`:

1. `npm run build` builds the site into `dist/`.
2. A Docker image with Caddy and the built files is pushed to Docker Hub as `buildguide-web:latest` (for both `amd64` and `arm64`).

The image runs on a Raspberry Pi behind a Cloudflare tunnel. The Caddy inside the container serves the files and sends unknown paths to `index.html`, so React Router can handle them. A Caddy in front of it routes `/api` to the backend container.
