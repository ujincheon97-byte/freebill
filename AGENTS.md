<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->

# Freebill — 프리랜서 고객 관리 + 자동 청구서 도구

## Stack

- React 19 + Vite 8 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui style components in `src/components/ui`
- Convex (database + server functions) with `@convex-dev/auth` v2, username + password
- react-router-dom v7 (declarative `BrowserRouter` / `Routes`)
- No Node.js on PATH: use `"$FREEBUFF_BUN"` (Bun 1.4) for install, scripts and `bunx`.

## Commands

```sh
"$FREEBUFF_BUN" install
"$FREEBUFF_BUN" x convex dev        # local deployment, keeps functions in sync
"$FREEBUFF_BUN" x vite              # dev server at http://127.0.0.1:5173
"$FREEBUFF_BUN" x tsc -b            # typecheck
"$FREEBUFF_BUN" x vite build        # production build
```

The Convex local deployment needs no Convex account. State lives in `.convex/`.
`.env.local` holds `VITE_CONVEX_URL` (http://127.0.0.1:3210) and is gitignored.
If the backend is not running, the UI cannot load; start `convex dev` first.

## Data model (`convex/schema.ts`)

- `users` — auth accounts (empty row; username lives in the auth component).
- `customers` — `name`, `email`, `company`, `rateType` (`hourly` | `fixed`), `rate`, `notes?`. Index `by_user`.
- `workItems` — `customerId`, `date` (YYYY-MM-DD string), `description`, `hours?`, `amount`, `invoiceId?`. Indexes `by_customer`, `by_invoice`, `by_user`.
- `invoices` — `number` (`INV-YYYY-NNNN`), `customerId`, `issueDate`, `dueDate`, `status` (`draft` | `pending` | `paid`), `items` (snapshot array), `total`, `sentAt?`, `paidAt?`. Indexes `by_user`, `by_customer`, `by_number`.
- `counters` — per-user invoice sequence. Index `by_user`.

## Rules

- Every query and mutation calls `requireUserId(ctx)` (convex/lib.ts) and filters by `userId`. Never trust ids from the client.
- Work item `amount` is computed on the server: hourly = `hours * customer.rate`, fixed = entered amount. Round to whole KRW.
- An invoice is created only from unbilled items of one customer. Creating it stamps `invoiceId` on those items. Deleting it clears `invoiceId` so the items return to the unbilled pool.
- `overdue` is never stored. `effectiveStatus(status, dueDate)` returns `overdue` when a `pending` invoice is past its due date. Queries return `effectiveStatus`; the UI only displays it.
- Default due date is issue date + 14 days (`addDays`). Dates are day strings, compared lexicographically as YYYY-MM-DD.
- Invoice numbers come from the `counters` table, never from row counts.
- Billed work items cannot be edited or deleted.

## UI conventions

- Korean copy, KRW formatted with `formatCurrency` (`src/lib/format.ts`). Dates shown as `2026. 12. 13.`.
- Status labels/colors come from `STATUS_LABEL` and `STATUS_BADGE`; do not hardcode new ones.
- Public pages (signed out): `/` landing, `/login`, `/signup`. Signed-in users are redirected to `/dashboard`.
- App pages: `/dashboard`, `/customers`, `/customers/:id`, `/invoices`, `/invoices/:id`, `/calculator`, `/upgrade`.
- Pages are lazy-loaded in `src/App.tsx`; keep new routes behind `Suspense` so the entry bundle stays small.
- `/dashboard` reads `api.dashboard.summary` (outstanding, overdue, unbilled, paid this month, revenue by month, recent invoices).
- Plans are `free`, `pro`, `max` on the `users` row (`plan`, `planSince`), plus a one-time 30-day Pro trial (`trialStartedAt`, `trialEndsAt`). `convex/plans.ts` resolves the effective plan; paid plans win over the trial.
- Billing is a demo: `api.billing.startDemoPlan({plan})`, `startTrial`, `cancelDemo`. No card data is stored and no payment provider is connected. Keep the demo disclaimer visible.
- Gates: Pro = unlimited customers, revenue chart, invoice print/PDF. Max = Pro plus top-customer revenue and invoice CSV export. Free = 3-customer limit. Checkout is `/upgrade` with monthly/yearly pricing.
- New accounts get the trial from `users.createUser`. `convex/customers.ts` enforces the 3-customer limit on the server with `resolvePlan`. Use `errorMessage` from `src/lib/errors.ts` to strip Convex wrapper text from errors.
- Use existing shadcn/ui components in `src/components/ui` before adding new ones. Keep the neutral theme tokens in `src/index.css`.
- Destructive actions ask with `window.confirm`. Inline errors in red-600 text; no toast library.

## Demo data reset

`convex/maintenance.ts` exports `clearAllAppData`, an internal mutation for admins only. It deletes all customers, work items, invoices and counters and keeps accounts. Run it before a public deploy:

```sh
"$FREEBUFF_BUN" x convex run maintenance:clearAllAppData
```

New accounts already see an empty state; every query filters by `userId`.

## Deploy (Vercel + Convex Cloud)

1. `bunx convex login` and create a cloud project when `convex dev` asks.
2. `bunx convex deploy` pushes functions to the production deployment and prints its URL.
3. In Vercel, import the repo. `vercel.json` sets the Bun build, `dist` output and the SPA rewrite.
4. Add `VITE_CONVEX_URL=https://<deployment>.convex.cloud` as a Vercel environment variable, then deploy.
5. Set production Convex env vars in the dashboard if any are added later (none are needed for username + password auth).

Do not commit `.env.local`. The local deployment URL differs from the production URL.

## Auth

- `convex/auth.ts` wires `setupConvexAuth` + `setupUsernamePassword`. `convex/auth.config.ts` uses `convexAuthProvider()`.
- Client wraps the app in `ConvexAuthProvider` (`src/main.tsx`) with `api.auth.refreshSession`, `signOut`, `isAuthenticated`.
- Usernames are read with `components.authUsername.public.getUsername` in `convex/users.ts`.
