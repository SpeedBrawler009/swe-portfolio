# Hrishikesh G Kulkarni — Portfolio

Personal software engineering portfolio built with Next.js 16 (App Router + Turbopack), React 19, Tailwind CSS v4, and Framer Motion.

## Local Development

```bash
npm install
cp .env.example .env.local
# Add DISCORD_WEBHOOK_URL in .env.local for contact form delivery
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build & Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

## Deployment (Vercel / Node.js)

1. Push the repository (`.env.local`, `.next/`, and `node_modules/` are ignored via `.gitignore`).
2. Add the environment variable `DISCORD_WEBHOOK_URL` in your hosting provider's project settings (see `.env.example`).
3. Deploy with standard Next.js build settings (`npm run build` / `npm run start`).
