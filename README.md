# IronMind AI

Full-stack AI-powered fitness platform built with:

- Next.js App Router + Tailwind CSS + Recharts
- Node.js + Express
- PostgreSQL
- Docker for local database infrastructure
- Render Blueprint for public GitHub-based deployment

## Structure

```text
apps/
  backend/
  frontend/
```

## Quick Start

1. Copy environment variables:

```bash
cp .env.example .env
cp .env.example apps/backend/.env
cp .env.example apps/frontend/.env.local
```

2. Start PostgreSQL:

```bash
npm run db:up
```

3. Install dependencies:

```bash
npm install
```

4. Run the backend migration:

```bash
npm run migrate --workspace @ironmind/backend
```

5. Start the app:

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:4000`.

## Public Deployment

The GitHub repository is public at [AbbhhiramJ/ironmind-ai](https://github.com/AbbhhiramJ/ironmind-ai).

### Why not GitHub Pages?

GitHub Pages is a static hosting service, which makes it a poor fit for this project because IronMind AI requires:

- A Node.js/Express API
- JWT authentication endpoints
- A PostgreSQL database
- Server-side application logic

### Recommended path

This repo includes a [`render.yaml`](./render.yaml) Blueprint so you can deploy it directly from GitHub on Render with:

- `ironmind-ai-web` for the Next.js frontend
- `ironmind-ai-api` for the Express backend
- `ironmind-ai-db` for PostgreSQL

The frontend proxies `/api/*` requests to the backend, so the public site only needs one browser-facing URL.

On Render Free, web services can't receive private network traffic, so this Blueprint uses the backend's public Render URL for server-to-server proxying instead of a private hostname.

### Deploy steps

1. Sign in to Render.
2. Create a new Blueprint and point it at this GitHub repository.
3. Confirm the `render.yaml` services and create the stack.
4. Wait for the initial deploy and migration to finish.
5. Open the `ironmind-ai-web` service URL.

### Important note about Free plans

The included Blueprint uses Render's Free plans for easy first-time deployment. According to Render's docs, Free web services can spin down when idle, and Free Postgres expires after 30 days. Upgrade the services before using this as a real production deployment.
