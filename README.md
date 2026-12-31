# BirdNerd

https://kenshih.github.io/birdnerd/

A Progressive Web App for bird banders collecting field data, following protocols like MAPS/IBP.

Targets iPhone and iPad (installable as a home screen app), with Android support. Works fully offline.

This repository is an npm workspaces monorepo. The production field app lives in `apps/field/`, and the OCR companion PWA lives in `apps/ocr/`.

## Quick Start

### Prerequisites
- Node.js 22 LTS (or 23+)
- npm
- Docker Desktop (or another Docker-compatible local container runtime) for
  the default Field development workflow. Needs to be running before below...

### Local development

```bash
npm install
npm run dev       # starts/verifies local Supabase, then starts Field
npm run dev:local-google  # restarts local Supabase with test Google OAuth
npm run dev:ocr
```

`npm run dev` uses only the Supabase CLI's local Docker stack. It starts the
stack when needed, verifies that its API URL is loopback-only, and passes its
current local browser key directly to Vite. It therefore ignores any hosted
values in `apps/field/.env.local`.

The dev server starts at `http://localhost:5173`.

### Disposable local operational fixture

To replace local Supabase data with the first selected development fixture:

```bash
npm run fixtures:load -- operational-workspace
```

This intentionally stops and restarts the repository's local Supabase stack,
verifies its API and override-free database URL are loopback-only, then resets
it without a generic SQL seed. It creates only synthetic local Auth users and the declared
Workspace Event history—never a hosted project, pilot data, or browser secret.
Self-service email, SMS, and anonymous Auth registration remain disabled.
First-time local Google OAuth may create only a local Auth identity; it grants
no BirdNerd Account, Membership, or Workspace access.
The receipt confirms that fixture Admin and Contributor sessions independently
claimed access, appended their representative data, and replayed the same
history. With the fixture loaded, `npm run dev` offers **Continue as Fixture
Admin** and **Continue as Fixture Contributor** instead of a Google redirect.
Open one normal browser profile and one private/separate browser profile to
exercise the two Members concurrently; each holds its own real local Supabase
session. Those two known disposable fixture passwords are the only credential
the local browser receives—never a secret key or database URL.

To test the same fixture through a real Google account, keep the Workspace ID
printed by that load and pre-authorize the exact email with an explicit role:

```bash
npm run fixtures:invite -- \
  --workspace-id <fixture-workspace-uuid> \
  --email person@example.com \
  --role admin
```

This command does not reset data. It verifies the CLI-local stack, confirms the
Workspace is the declared fixture, and invokes only the existing restricted
Provisioner invitation operation. It accepts no database URL, SQL, or
credential. Use `admin` to exercise all Field configuration and operational
actions, or `contributor` for normal operational data entry. The JSON receipt
is idempotent: a repeated exact invitation produces no second Event.

### Local Google OAuth

To exercise the real Google redirect against only the CLI-local Supabase
stack, configure the separate local test client described in
[`docs/apps/field/google-oauth-setup.md`](docs/apps/field/google-oauth-setup.md),
then run:

```bash
npm run dev:local-google
```

This explicit command reloads the verified local stack so its Google provider
receives the uncommitted root `.env` credentials. It neither resets local data
nor starts, links, or writes to the hosted pilot. Authentication alone still
does not grant Field access: the local Google account sees the normal
no-access screen unless a trusted local workflow has pre-authorized a matching
Membership. Both local Google values must be in root `.env`; inherited values
are ignored, and neither value reaches Vite or Field.

Starting ordinary `npm run dev` later reloads that verified local stack without
Google credentials, so fixture development does not retain this OAuth setup.

After the invitation above, sign out of any earlier no-access session and sign
in again through Google. Field's normal initial-access claim activates the
pending Membership and loads the fixture Workspace; the command never creates
the Google Auth user itself.

### Hosted pilot development

Hosted testing is intentionally separate from routine development. Put the
pilot's publishable settings in the uncommitted
`apps/field/.env.pilot.local` file, then run:

```bash
npm run dev:pilot
```

That command requires a non-loopback HTTPS URL and never starts, resets, or
links a Supabase project. It is the only supported local development command
that can target the hosted pilot. Use `npm run dev:pilot:host` when testing the
hosted pilot on another device on the same network.

If a previous Field development server is still using that port, inspect it and
then stop it with the narrowly scoped command below. It refuses to signal a
process not running from `apps/field`.

```bash
npm run kill:dev -- --dry-run
npm run kill:dev
```

**To test on your iPhone (same WiFi network):**
1. Run `npm run dev:pilot:host`
2. Your terminal will show a network URL like `http://192.168.x.x:5173`
3. Open that URL in Safari on your iPhone
4. Tap the Share button → "Add to Home Screen" to install as an app

### Build & preview production

```bash
npm run build
npm run build:ocr
npm run build:combined
npm run preview
npm run preview:ocr
npm run preview:combined
```

## Tech Stack

- React 19 + TypeScript
- Vite 7
- vite-plugin-pwa (offline, installable)
- React Hook Form
- IndexedDB via `idb` (local offline storage)
- GitHub Pages (static hosting)

## Workspace Structure

```
apps/
  field/        Production BirdNerd field PWA
  ocr/          OCR PWA workspace deployed at /birdnerd/ocr/
packages/
  shared/       Future shared domain package (scaffold only in Phase 21a)
docs/
  apps/         App-specific specs and notes
  repo/         Monorepo and deployment docs
  plan.md       Project plan and roadmap
  archives/     Previous plan versions
```

## Field App Structure

```
apps/field/
  src/          App source code
  public/       Static assets and seed data
  index.html    Vite entry HTML
  vite.config.ts
  vitest.config.ts
```

## Multi-App PWA Note

Both PWAs are deployed under the same GitHub Pages site:
- field app at `/birdnerd/`
- OCR app at `/birdnerd/ocr/`

Because the field app's service worker lives under `/birdnerd/`, it can otherwise intercept OCR navigations. The field app's Workbox navigation fallback must continue to denylist `/birdnerd/ocr/` so the OCR subtree remains independently loadable.

## Documentation

| Document | Purpose |
|----------|---------|
| [docs/plan.md](docs/plan.md) | Development roadmap, phase tracker, backlog |
| [docs/apps/field/product-specifications.md](docs/apps/field/product-specifications.md) | Field app product vision, entity overview, validation rules |
| [docs/apps/field/ux-specifications.md](docs/apps/field/ux-specifications.md) | Field app screens, layouts, wireframes, interaction patterns |
| [docs/apps/field/tech-specifications.md](docs/apps/field/tech-specifications.md) | Field app architecture, data model (full schema), code systems, deployment |
| [docs/apps/field/entities.md](docs/apps/field/entities.md) | Field app ER diagram, entity relationships |
| [docs/repo/monorepo.md](docs/repo/monorepo.md) | Workspace layout and monorepo conventions |
| [docs/repo/deployment.md](docs/repo/deployment.md) | GitHub Pages multi-app deployment and PWA notes |
| [apps/ocr/README.md](apps/ocr/README.md) | OCR workspace purpose, commands, and current status |

## See also

- [CONTRIBUTING.md](CONTRIBUTING.md) — development guidelines
- [apps/field/README.md](apps/field/README.md) — field workspace notes
- [apps/ocr/README.md](apps/ocr/README.md) — OCR workspace placeholder
- [packages/shared/README.md](packages/shared/README.md) — shared package placeholder
