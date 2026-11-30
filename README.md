> **Created in 2019, updated in 2026 with AI.** The 2026 update was done with the help of an AI coding assistant: dependencies and tooling were upgraded, the code was refactored, bugs were fixed and tests were added.

[![CI](https://github.com/dsyncerek/steam-auth-codes/actions/workflows/ci.yml/badge.svg)](https://github.com/dsyncerek/steam-auth-codes/actions/workflows/ci.yml)

# Steam Auth Codes

A web application that keeps the Steam Guard (two-factor) codes of many Steam accounts in one place.

The server knows the `shared_secret` of every configured account, generates the current 5-character Steam Guard code
for each of them and pushes the codes to the browser over WebSockets every time a new 30-second window starts. The
browser shows one card per account with a countdown bar. The shared secrets never leave the server.

**Live demo:** [steam-auth-codes.dsyncerek.dev](https://steam-auth-codes.dsyncerek.dev/) (demo accounts with made-up
secrets).

## Features

- Live Steam Guard codes for any number of accounts, refreshed exactly at the 30-second TOTP boundary
- Countdown bar and seconds counter per code, highlighted during the last 5 seconds
- Click a card to copy its code to the clipboard
- Automatic reconnection with a visible connection error state
- Light and dark mode (follows the system setting), responsive layout
- Health check endpoint for the hosting platform

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React app]
    end
    subgraph Server[NestJS server]
        Static[ServeStaticModule<br/>client/dist]
        Health[HealthController<br/>GET /api/health]
        Gateway[SteamAccountGateway<br/>socket.io]
        Service[SteamAccountService]
        Config[ConfigModule<br/>validated env]
    end
    UI -- "GET /" --> Static
    UI -- "emit 'accounts'" --> Gateway
    Gateway -- "'accounts' event every 30 s" --> UI
    Gateway --> Service
    Health --> Service
    Service -- "STEAM_ACCOUNTS" --> Config
    Service -- "steam-totp" --> Codes[(Steam Guard codes)]
```

In production a single Node.js process serves the built React app, the REST API under `/api` and the socket.io endpoint
under `/socket.io`. During development Vite serves the client and proxies `/api` and `/socket.io` to the NestJS server.

### Tech stack

| Area     | Technologies                                                                   |
| -------- | ------------------------------------------------------------------------------ |
| Client   | React 19, Vite 8, CSS Modules, socket.io-client 4                              |
| Server   | NestJS 12 (Express 5), socket.io 4, RxJS 7, `@nestjs/config` + Zod, steam-totp |
| Tests    | Vitest 5 (SWC for the server), Testing Library, jsdom, supertest               |
| Tooling  | TypeScript 6, ESLint 10 (flat, type-aware), Prettier 3, husky + lint-staged    |
| Platform | Node.js 26 LTS, npm workspaces, GitHub Actions, Railway                        |

## Getting started

Requirements: Node.js 26 (see `.nvmrc`) and npm.

```bash
git clone https://github.com/dsyncerek/steam-auth-codes.git
cd steam-auth-codes
nvm use
npm install
cp server/.env.example server/.env   # then edit STEAM_ACCOUNTS
npm run dev
```

- Client (Vite): http://localhost:5173 (Vite picks the next free port if it is taken)
- Server: http://localhost:3000, e.g. http://localhost:3000/api/health

Production mode:

```bash
npm run build
npm start                            # serves the app on http://localhost:3000
```

### Environment variables

The server reads `server/.env` (if present) and the process environment. Variables are validated with Zod on startup;
the server refuses to start with an invalid configuration and the error message never contains secret values.

| Variable         | Default | Description                                                                                                                                                           |
| ---------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`           | `3000`  | HTTP port (Railway sets it automatically).                                                                                                                            |
| `STEAM_ACCOUNTS` | empty   | Comma-separated `username:sharedSecret` pairs. `sharedSecret` is the base64 `shared_secret` (20 bytes) from the Steam mobile authenticator. Usernames must be unique. |

Example:

```dotenv
STEAM_ACCOUNTS=main:kaGRU+4Rfsq3QCEPmv69r/C61qk=,alt:+UnU9Xkq/+5NuAHE6otDZrPVtKw=
```

> A `shared_secret` gives full access to Steam Guard for that account. Only run the app on a machine you trust and do
> not expose it publicly with real secrets; it has no authentication of its own.

### Scripts

Run from the repository root:

| Script              | Description                                                       |
| ------------------- | ----------------------------------------------------------------- |
| `npm run dev`       | Server (`nest start --watch`) and client (Vite) in parallel       |
| `npm run build`     | Build the client to `client/dist` and the server to `server/dist` |
| `npm start`         | Start the built server                                            |
| `npm test`          | Run all tests                                                     |
| `npm run test:cov`  | Run all tests with a coverage report                              |
| `npm run typecheck` | Type-check both workspaces                                        |
| `npm run lint`      | ESLint                                                            |
| `npm run format`    | Format with Prettier (`format:check` only checks)                 |

## Project structure

```text
.
├── client/                         # React app (Vite)
│   ├── index.html
│   ├── public/                     # favicon, icons, web manifest
│   ├── src/
│   │   ├── components/             # Layout, AccountList, AccountCard, Message (+ CSS Modules)
│   │   ├── hooks/                  # useAccounts (socket.io), useNow (clock tick)
│   │   ├── lib/authCode.ts         # pure countdown helpers
│   │   ├── test/                   # test setup, fake socket, fixtures
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── vite.config.ts              # Vite + Vitest config, dev proxy
├── server/                         # NestJS app
│   ├── src/
│   │   ├── config/env.ts           # Zod schema for environment variables
│   │   ├── modules/
│   │   │   ├── auth-code/          # Steam Guard code + validity helpers
│   │   │   ├── health/             # GET /api/health
│   │   │   └── steam-account/      # service (code stream) + socket.io gateway
│   │   ├── test/fixtures.ts
│   │   ├── app.e2e.spec.ts         # HTTP + socket.io end-to-end tests
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── tsconfig.json               # type-checking (sources, tests, config)
│   ├── tsconfig.build.json         # build output only (excludes tests)
│   └── vitest.config.mts
├── eslint.config.mjs
├── package.json                    # workspaces, scripts, Prettier and lint-staged config
└── .github/                        # CI workflow, Dependabot
```

## Data model

There is no database. Accounts come from the `STEAM_ACCOUNTS` variable, and codes are computed on the fly.

```mermaid
classDiagram
    class SteamAccount {
        username: string
        sharedSecret: string
    }
    class SteamAccountAuthCode {
        username: string
        authCode: AuthCode
    }
    class AuthCode {
        code: string
        validity: number
    }
    SteamAccount ..> SteamAccountAuthCode : generates (server only)
    SteamAccountAuthCode *-- AuthCode
```

`validity` is the number of milliseconds left in the current 30-second window. The client turns it into a local expiry
time (`receivedAt + validity`), so the countdown works even if the browser's clock differs from the server's.

## API

### `GET /api/health`

```json
{ "status": "ok", "accounts": 13 }
```

Unknown `/api/*` routes return a JSON 404. Every other path serves the client app.

### WebSocket (socket.io, path `/socket.io`)

| Direction        | Event      | Payload                  |
| ---------------- | ---------- | ------------------------ |
| client to server | `accounts` | none                     |
| server to client | `accounts` | `SteamAccountAuthCode[]` |

After `accounts` is emitted, the server immediately sends the current codes and then sends fresh ones at the start of
every 30-second window, until the socket disconnects.

```json
[{ "username": "dolore2", "authCode": { "code": "C9PBD", "validity": 29996 } }]
```

## Key mechanisms

- **Code stream:** `SteamAccountService.watchAuthCodes()` is an RxJS stream: an immediate emission followed by a
  `timer` that is recomputed before every tick (`msUntilNextPeriod(Date.now())`), so it stays aligned with the TOTP
  window instead of drifting like a fixed interval. Nest's socket.io adapter subscribes per client and unsubscribes on
  disconnect.
- **No secret leakage:** the service maps accounts to `{ username, authCode }` explicitly, so the shared secret is never
  part of a response. Tests check the exact payload shape at the unit and socket.io levels.
- **Client connection state:** `useAccounts` opens one socket, requests codes on every `connect` (also after a
  reconnect) and exposes `connecting` / `connected` / `error`.
- **Countdown:** one `useNow(1000)` tick per list drives all cards; the remaining time is clamped to `0..30 s`.

## Error handling

- Invalid environment variables stop the server at startup with a readable list of problems (no secret values).
- Unknown API routes return Nest's standard JSON error (`{ statusCode, message, error }`).
- When the server is unreachable the client shows "Can't connect to the server. Retrying…", and socket.io keeps
  reconnecting; codes come back as soon as the connection is restored.
- Clipboard failures (e.g. permission denied) are ignored and the card keeps showing the countdown.

## Testing

```bash
npm test
npm run test:cov
```

- **Server:** unit tests for the env schema, code generation (with a known code recorded from the original app), the
  code stream (fake timers: immediate emission, boundary alignment, no drift, unsubscribe) and the gateway, plus
  end-to-end tests that start the real Nest app and talk to it with supertest and socket.io-client.
- **Client:** pure helper tests, `AccountCard` tests (countdown, ending state, clipboard) and `App` tests with a fake
  socket (loading, error, reconnect, empty state, live updates, cleanup).

Both workspaces currently report 100% statement, branch, function and line coverage.

## Deployment (Railway)

The demo runs on [Railway](https://railway.com) as a single service built from the `master` branch with Railpack (Node
version from `engines` / `.nvmrc`):

| Setting        | Value                                                           |
| -------------- | --------------------------------------------------------------- |
| Build command  | `npm run build`                                                 |
| Start command  | `npm start`                                                     |
| Healthcheck    | `/api/health`                                                   |
| Restart policy | on failure (max 10 retries)                                     |
| Variables      | `STEAM_ACCOUNTS` (demo accounts); `PORT` is provided by Railway |
| Domain         | custom domain `steam-auth-codes.dsyncerek.dev`                  |

Do not set `NODE_ENV=production` as a service variable: Railway also passes variables to the build, and `npm ci` would
then skip the dev dependencies needed to build. To deploy your own copy, create a service from your fork, apply the
settings above, set `STEAM_ACCOUNTS` and generate a domain. No database is needed.

## [License](LICENSE)
