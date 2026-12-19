# SEBRA

The Sebra site: an AI consultancy and engineering practice, presented as a six-sheet drawing set over a persistent WebGL stage.

- Build contract: [CLAUDE.md](./CLAUDE.md)
- Why it looks the way it does: [docs/design-report.md](./docs/design-report.md)

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Copy `.env.example` to `.env.local` if you want to set anything. Nothing is required: without keys the contact form runs as a dry run and tells the visitor so.

## Edit the words

All copy lives in `src/content/`, one file per page (`home.ts`, `consultancy.ts`, `engineering.ts`, `about.ts`, `contact.ts`), plus `site.ts` for navigation and the calls to action and `pillars.ts` for the five systems. Components take it as props, so changing a sentence never means touching layout.

## Check it

```bash
npm run build
npm run typecheck
npm run lint
npm run check:palette    # shader colors match the CSS tokens; no opaque surface over the stage

# End to end, in a real browser (needs Playwright, or CHROME_PATH pointing at Chrome or Edge):
NEXT_PUBLIC_SEBRA_DEBUG=1 npm run build && npm start -- -p 3100 &
BASE_URL=http://localhost:3100 npm run checkpoint
```

Rebuild without `NEXT_PUBLIC_SEBRA_DEBUG` before deploying.

## Going live

1. Attach the domain to the Vercel project. Canonical and sharing URLs follow the project's production domain; set `NEXT_PUBLIC_SITE_URL` only to pin a different origin.
2. To receive briefs by email: verify the sending domain in Resend, then set `RESEND_API_KEY`, `INTAKE_TO_EMAIL` and, if the sender is not `intake@sebra.in`, `INTAKE_FROM_EMAIL`. Optionally set `INTAKE_WEBHOOK_URL`.
3. Send one brief from `/contact` and confirm it arrives. The confirmation screen says whether the brief was delivered or only recorded (a dry run).
