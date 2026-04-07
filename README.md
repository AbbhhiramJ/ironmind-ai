# IronMind AI

Full-stack AI-powered fitness platform built with:

- Next.js App Router + Tailwind CSS + Recharts
- Node.js + Express
- PostgreSQL
- Docker for local database infrastructure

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

