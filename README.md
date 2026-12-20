# Live Sports Tracker

**Your Sports. Your Teams. Live Updates.**

Live Sports Tracker is a local-first sports dashboard for following matches, fixtures, competitions, teams, and players across four sports. It combines SportScore's public REST API with clearly identified fictional sample data for offline and unavailable-provider scenarios.

This application is built for local development and a developer portfolio. It is not a hosted service and this repository does not include deployment instructions.

## Features

- Dark, responsive dashboard with live-match summaries, upcoming fixtures, recent results, and sport selection.
- Live scores and match lists with sport, status, competition, date, and text filters.
- Competition standings and available scorer or player-leader data.
- Team profiles, match history, and team search.
- Player lookup that shows details and statistics only when the provider supplies them.
- Local registration, login, logout, profile settings, and user-specific My Teams favorites.
- Preferred sport and a selectable live-score refresh interval (60, 90, or 120 seconds; 90 seconds by default).
- SQLite persistence through Prisma migrations.
- Labeled demo-data fallback when live match or fixture data cannot be loaded.

## Supported sports

- Football
- Cricket
- Basketball
- Tennis

Available statistics and competition data depend on the sport and on what the provider returns for a competition.

## Screenshots

Screenshots are not included yet. Replace the placeholders below with captures from your local app when ready. Avoid showing real account details.

| Screen | Screenshot |
| --- | --- |
| Dashboard | _Add dashboard screenshot_ |
| Live scores | _Add live scores screenshot_ |
| League standings | _Add standings screenshot_ |
| Team profile | _Add team profile screenshot_ |
| Mobile navigation | _Add mobile screenshot_ |

## Sports data and demo mode

The app requests sports data from [SportScore](https://sportscore.com/developers/) using its documented public endpoints. No API key or account is required for the provider's attribution tier. The provider documents support for football, cricket, basketball, and tennis.

When a provider response is available, the app identifies SportScore as the data source. If a match or fixture request fails, the app falls back to fictional sample data and labels it **Demo · Not live**. Demo scores, teams, and standings are illustrative only; they are not actual sporting results. Unavailable player statistics are not invented, and some unsupported competition details may be shown as unavailable.

The provider is an external service. Live data requires an internet connection and can be delayed, incomplete, or unavailable. The app uses a timeout and cached provider responses to reduce repeat requests; a provider failure does not prevent the local app from opening.

### Provider attribution and limits

SportScore asks projects using its data to include a visible, dofollow **Powered by SportScore** link. The app includes this link in the workspace sidebar.

SportScore documents an approximate limit of 10,000 requests per IP address per 24 hours and 60-second edge caching. The app also caches successful responses for 60 seconds, spaces provider requests, and applies a local daily request safety limit. Refreshing more often may not produce newer data because of provider caching or live-feed availability.

Provider documentation:

- [SportScore developer documentation](https://sportscore.com/developers/)
- [SportScore OpenAPI specification](https://sportscore.com/developers/openapi.yaml)

## Technology

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- SQLite and Prisma ORM
- Zod validation
- bcryptjs password hashing
- Lucide React icons
- SportScore public REST API with local demo fallback

## Project structure

```text
prisma/
  migrations/           # Checked-in SQLite schema migrations
  schema.prisma          # Database models and SQLite datasource
src/
  app/
    (auth)/              # Login and registration pages
    (workspace)/         # Dashboard and sports pages
    api/                 # Sports, account, profile, and favorites routes
  components/            # Dashboard, match, team, player, and account UI
  hooks/                 # Client-side sports data hooks
  lib/
    auth/                # Passwords, sessions, validation, and rate limiting
    sports/              # Provider adapters, types, and demo data
```

## Prerequisites

- Windows with PowerShell
- Node.js 20.9 or later and npm
- Internet access for SportScore data; the app can use demo data when the provider is unavailable

Prisma uses SQLite, so a separate database server is not required.

## Local setup

Open PowerShell in the project folder, then install the project dependencies:

```powershell
npm.cmd install
```

Create `.env` from the checked-in example only when it does not already exist. This avoids overwriting a local environment file:

```powershell
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}
```

The example contains local defaults and no secrets:

```dotenv
DATABASE_URL="file:./dev.db"
SPORTS_API_BASE_URL="https://sportscore.com"
SESSION_COOKIE_SECURE="false"
```

`DATABASE_URL` is resolved relative to `prisma/schema.prisma`, so the SQLite database is `prisma/dev.db`. Keep `.env` private; it is ignored by Git. The public SportScore endpoints used by this app do not require credentials.

Generate Prisma Client and apply the checked-in migrations:

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
```

These migration commands apply schema changes without resetting the database. Do not use a reset command if you want to keep local accounts or favorites.

Start the app:

```powershell
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). Browsing sports does not require an account. Register locally to save teams and preferences. Stop the development server with `Ctrl+C`.

To open Prisma Studio for the local database:

```powershell
npm.cmd run db:studio
```

## Environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | SQLite database URL; path is relative to `prisma/schema.prisma`. |
| `SPORTS_API_BASE_URL` | `https://sportscore.com` | Sports provider base URL. Normally leave this at the example value. |
| `SESSION_COOKIE_SECURE` | `false` | Cookie setting. Leave `false` for plain-HTTP local development. |

Do not add private API keys, passwords, or real `.env` values to source control.

## Authentication, profile, and My Teams

Accounts are stored in the local SQLite database. Passwords are hashed with bcryptjs; the app does not store plaintext passwords. Sessions use random opaque tokens, store only token hashes in SQLite, expire after seven days, and use HTTP-only, same-site cookies.

After signing in, the Profile & settings page lets you update your display name, preferred sport, and live-score refresh interval. The dashboard theme is dark. My Teams stores favorites for the signed-in user, and the favorites and profile API routes scope access to that account. You can explore sports without registering, but an account is needed for personalized profile and favorite-team features.

The local database can contain account and preference data. It is ignored by Git; do not share `prisma/dev.db` if it contains personal information.

## Available npm scripts

Run npm commands in PowerShell using `npm.cmd`.

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Start the local Next.js development server. |
| `npm.cmd run build` | Create an optimized local build. |
| `npm.cmd run start` | Start the built Next.js app locally; run `build` first. |
| `npm.cmd run lint` | Run ESLint. |
| `npm.cmd run typecheck` | Run the TypeScript compiler without emitting files. |
| `npm.cmd run db:generate` | Generate Prisma Client. |
| `npm.cmd run db:migrate` | Run Prisma's local development migration workflow. |
| `npm.cmd run db:studio` | Open Prisma Studio for the configured database. |

There is no `test` script configured in `package.json` at this time.

To create and apply a named migration after changing the Prisma schema:

```powershell
npm.cmd run db:migrate -- --name describe-your-change
```

## Troubleshooting

- **PowerShell blocks `npm`:** use `npm.cmd` as shown above.
- **Prisma Client is missing or out of date:** run `npm.cmd run db:generate`.
- **Database connection or migration errors:** confirm `.env` contains `DATABASE_URL="file:./dev.db"`, then check migration state with `npx.cmd prisma migrate status`. Avoid database reset commands if the database contains data you want to keep.
- **Live data is unavailable:** check your internet connection and `SPORTS_API_BASE_URL`. Demo match data is labeled and is not live.
- **A competition table or player statistic is missing:** the provider may not have published that data for the selected competition. The app avoids inventing unavailable statistics.
- **No account features are visible:** register or sign in locally to use Profile & settings and My Teams.

## Privacy, security, and cost

- The project is intended for local development and portfolio use; it does not require deployment, cloud hosting, billing, or a payment method.
- User accounts, sessions, preferences, and saved teams are stored in local SQLite.
- Passwords are hashed and session tokens are not stored in plaintext.
- Sports requests go from the server to the configured provider; SportScore does not require a key for the public endpoints used here.
- The live provider is optional for basic app use; demo mode is available when it cannot be reached.
- The database and `.env` file are local and ignored by Git. Keep them private.

## Future improvements

Possible follow-up work:

- Add an automated test suite for API routes, provider parsing, and account flows.
- Expand search and competition discovery as provider data permits.
- Add user-selectable themes if the interface design is extended beyond the current dark dashboard.
- Add an export/import workflow for local favorites and preferences.
