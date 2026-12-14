# MacroMate

![MacroMate sign-in page](screenshots/sign-in-desktop.png)

MacroMate is a web app for tracking daily calories and macronutrients. Search for a food, log
what you ate, see how your day compares with your own targets, and save whole days of eating as
meal plans you can log again in one click.

Built for the IU International University module *Project: Java and Web Development*
(DLBCSPJWD01).

**Repository:** <https://github.com/MrSAYKA/IU-DLBCSPJWD01-MacroMate-project>

## Contents

- [Demo](#demo)
- [Features](#features)
- [Screenshots](#screenshots)
- [Design](#design)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Deploying to Vercel](#deploying-to-vercel)
- [Testing](#testing)
- [Project structure](#project-structure)
- [API](#api)
- [Troubleshooting](#troubleshooting)

## Demo

![Logging a meal plan and watching the dashboard fill up](screenshots/demo.gif)

## Features

- **Sign in your way.** Username and password, or Google, GitHub and GitLab. The sign-in and
  sign-up pages are the app's own forms, built on [Clerk](https://clerk.com/).
- **Try as guest.** One click creates a private throwaway account, so anyone can try the app
  without signing up.
- **Dashboard.** Today's calories and macros against your goals. A barbell loaded with plates shows
  how far through the day you are. Below it are a doughnut chart of where today's calories come from
  (protein, carbs, fat) and a 7-day bar chart with your calorie goal as a dashed line.
- **Track your food.** Search for a food, enter an amount in grams and add it to the day's log.
  Pick any date to review or change an earlier day.
- **Daily goals.** Set your own targets for calories, protein, carbs and fat.
- **Meal plans.** Build plans grouped into breakfast, lunch, dinner and snacks, or start from a
  preset (*Balanced Full Day*, *High Protein Day*). Log a whole plan to today with one click.
- **Food data.** Results come from [Open Food Facts](https://world.openfoodfacts.org/), plus a
  built-in list of 38 common staples (rice, chicken, eggs, oats, fruit and more), so everyday
  searches always work.
- **Works on phones.** Every page adapts down to a 375 px wide screen.

## Screenshots

| Sign in | Dashboard |
| --- | --- |
| ![Sign-in page](screenshots/sign-in-desktop.png) | ![Dashboard](screenshots/dashboard-desktop.png) |

| Track | Meal plans |
| --- | --- |
| ![Track page](screenshots/track-desktop.png) | ![Meal plans page](screenshots/meal-plans-desktop.png) |

| Goals |
| --- |
| ![Goals page](screenshots/goals-desktop.png) |

<!-- Phone screenshot: add screenshots/dashboard-phone.png, then replace the Goals table above with:
| Goals | Phone |
| --- | --- |
| ![Goals page](screenshots/goals-desktop.png) | <img src="screenshots/dashboard-phone.png" alt="Dashboard on a phone" width="260"> |
-->

## Design

The app's design is documented in a Figma file. It holds:

- **Design tokens:** colours, spacing, corner radii and text styles. They match the CSS variables in
  `frontend/src/assets/main.css`.
- **Components:** buttons, text fields, the sign-in card, the app header, the barbell and the macro
  stats.
- **Screens:** sign in and sign up on desktop, and sign in on a phone.

**Figma file:** <https://www.figma.com/design/7N8YNPiMVf2Q04LoeYgyg8>

<!-- Figma exports: add the PNGs to design/, then remove this comment wrapper.
| Sign in (desktop) | Sign up (desktop) |
| --- | --- |
| ![Sign-in screen design](design/sign-in-desktop.png) | ![Sign-up screen design](design/sign-up-desktop.png) |

| Sign in (phone) | Components |
| --- | --- |
| <img src="design/sign-in-phone.png" alt="Sign-in screen design on a phone" width="260"> | ![Component library](design/components.png) |
-->

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Vue 3, Vue Router, Vite, TypeScript, Tailwind CSS 4, Chart.js |
| Authentication | Clerk (`@clerk/vue` in the browser, `@clerk/express` on the server) |
| Backend | Node.js, Express 5, TypeScript |
| Database | SQLite through `better-sqlite3` |
| Food data | Open Food Facts API and a built-in list of common foods |
| Tests | Vitest, Vue Test Utils, supertest |

### How it fits together

```
Browser (Vue app) --/api--> Express API --> SQLite (backend/app.db)
      |                          |
      +--> Clerk (sign-in)       +--> Clerk (checks the session token)
                                 +--> Open Food Facts (food search)
```

In development the Vite server runs on port 5173 and passes every `/api` request on to the
Express server on port 3000. The browser sends a Clerk session token with each request, and the
server uses the Clerk user id to keep each person's data separate.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12 or newer), which includes npm
- [Git](https://git-scm.com/)

No Clerk account, keys or `.env` files are needed: see [Running without keys](#running-without-keys).

### 1. Clone the repository

```bash
git clone https://github.com/MrSAYKA/IU-DLBCSPJWD01-MacroMate-project.git
cd IU-DLBCSPJWD01-MacroMate-project
```

### 2. Install the dependencies

From the project folder:

```bash
npm run setup
```

This runs `npm install` in both `backend/` and `frontend/`.

### 3. Start the app

From the project folder:

```bash
npm run dev
```

This starts the API on <http://localhost:3000> and the website on <http://localhost:5173>. Lines
from the API start with `[api]` and lines from the website with `[web]`. Press **Ctrl + C** to
stop both. The database file `backend/app.db` is created the first time the API starts.

Open <http://localhost:5173> and click **Try as guest** to look around straight away.

To run them separately instead, use `npm run start:dev` inside `backend/` and `npm run dev`
inside `frontend/`, each in its own terminal.

### Running without keys

The repository contains the **publishable key** of the project's Clerk development instance
(`frontend/src/utils/clerkKey.ts` and `backend/src/clerkConfig.ts`). Publishable keys are public
by design: every browser that opens the site receives one. So a fresh clone signs in through the
real Clerk forms with no setup.

The **secret key** is never committed. Without it the API checks each session token itself: it
downloads the Clerk instance's public signing keys (from `/.well-known/jwks.json` on the Clerk
Frontend API) and verifies the token's signature, issuer and expiry
(`backend/src/middleware/publicKeyAuth.ts`). The backend prints a line saying so when it starts.

### Using your own Clerk application (optional)

1. In the [Clerk dashboard](https://dashboard.clerk.com/), create a new application.
2. Under **User & authentication**, turn on **Username** and **Password**. For the guest button
   to work, don't require an email address or phone number at sign-up. Google, GitHub and
   GitLab are optional.
3. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
4. Put the **publishable key** (`pk_test_...`) in `CLERK_PUBLISHABLE_KEY` and
   `VITE_CLERK_PUBLISHABLE_KEY`. Adding the **secret key** (`sk_test_...`) as `CLERK_SECRET_KEY`
   is optional; with it the API uses Clerk's own middleware.

### Configuration

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `PORT` | Port for the API (default `3000`; must match the proxy in `frontend/vite.config.ts`) |
| `backend/.env` | `CLERK_PUBLISHABLE_KEY` | Optional. Clerk publishable key (default: the built-in demo key) |
| `backend/.env` | `CLERK_SECRET_KEY` | Optional. Clerk secret key. Never commit or share it |
| `frontend/.env` | `VITE_CLERK_PUBLISHABLE_KEY` | Optional. Clerk publishable key for the browser (default: the built-in demo key) |

`.env` files are ignored by git. All of them are optional.

### Scripts

In the project folder:

| Command | What it does |
| --- | --- |
| `npm run setup` | Install the dependencies of the backend and the frontend |
| `npm run dev` (or `npm start`) | Start the API and the website together |
| `npm test` | Run the backend and frontend tests once |
| `npm run test:backend` | Run only the backend tests |
| `npm run test:frontend` | Run only the frontend tests |

Inside `frontend/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check, then build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run type-check` | Type-check the Vue and TypeScript code |
| `npm run test:unit` | Run the unit tests in watch mode (add `-- --run` to run once) |

Inside `backend/`:

| Command | What it does |
| --- | --- |
| `npm run start:dev` | Start the API and restart it when files change |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server (run `npm run build` first) |
| `npm test` | Run the API tests once |
| `npm run test:watch` | Run the API tests and rerun them when files change |

## Deploying to Vercel

`vercel.json` and `api/index.ts` let Vercel host the whole app from the repository root: the
Vue site as static files and the Express API as one serverless function.

1. On [vercel.com](https://vercel.com/new), import the GitHub repository into your account.
2. Leave **Root Directory** as the repository root (not `frontend/`). The build, install and
   output settings come from `vercel.json`, so leave them on their defaults.
3. Environment variables are optional, as above. If you set your own Clerk keys, set
   `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_PUBLISHABLE_KEY` to the same key.
4. Deploy.

**Data on Vercel is temporary.** Serverless functions can only write to `/tmp`, so the SQLite
database lives there. It is emptied whenever Vercel starts a fresh copy of the function (after
some idle time or a new deploy), and two copies running at once don't share data. That is fine
for a demo; keeping data for good needs a hosted database.

## Testing

### Automated tests

```bash
npm test
```

151 tests run with Vitest, without Clerk keys or a network connection.

**Backend (100 tests, `backend/tests/`).** The tests send real HTTP requests to the Express app
with supertest. Each test file gets its own in-memory SQLite database (`DB_PATH=:memory:`), so
`app.db` is never touched. Clerk is replaced by a stand-in that signs a request in as the user
named in a test header, and Open Food Facts is replaced by a fake `fetch`. They cover:
- the sign-in check used without a secret key: valid tokens are accepted, and tokens that are
  expired, from another Clerk instance or signed with another key are refused
- signed-out requests getting `401`, and users only seeing and changing their own data
- logs: adding entries, the entries and totals for one day, the 7-day history and its date
  range limits, and deleting
- meal plans: creating, listing, deleting, and logging a plan to a day
- goals: saving and updating
- food search: common foods first, merging Open Food Facts results, and still answering when
  Open Food Facts is down, fails or takes more than 5 seconds
- input checks: missing request bodies, negative or non-number values, unknown meal types,
  and dates that don't exist such as `2026-02-30`

**Frontend (51 tests, `frontend/src/__tests__/`):**
- the Clerk key check, the demo key fallback and the setup screen
- the error messages on the sign-in forms
- the food search helpers and meal plan presets
- the local-date helpers
- the dashboard calculations: the 7-day range, filling in empty days, the calorie split, goal
  percentages and the weekly average
- portion maths: scaling per-100 g values to the chosen amount and adding up plan totals
- adding food on the Track page logs it on the day being viewed
- the Goals page: saving, refusing negative goals, and showing the server's error when saving fails

### Manual test cases

#### Accounts

| # | Steps | Expected result |
| --- | --- | --- |
| 1 | While signed out, open `/goals` in the address bar | You are sent to the sign-in page |
| 2 | Click **Try as guest** | A guest account is created and the dashboard opens |
| 3 | Open the **Create account** tab, enter a new username and a password of 8+ characters | The account is created and the dashboard opens |
| 4 | On the sign-in page, enter a username that does not exist and any password | A message under the field says the account was not found |
| 5 | Click **Google** (or GitHub, GitLab) on the sign-in page | You go to the provider's page, then back to the dashboard |
| 6 | Click **Logout** | You return to the sign-in page |

#### Tracking and goals

| # | Steps | Expected result |
| --- | --- | --- |
| 7 | Open **Goals**, enter targets and click **Save goals** | The button shows *Saved!* and the targets appear on the Track page |
| 8 | Open **Track**, search `eggs`, pick a result, enter an amount and click **Add** | The item appears in the log and the totals update |
| 9 | Delete that entry with the × button | The entry disappears and the totals update |
| 10 | Log foods on several days, then open the **Dashboard** | The totals match the Track page, the doughnut shows the calorie split, and the 7-day chart has one bar per day with a dashed goal line |

#### Meal plans

| # | Steps | Expected result |
| --- | --- | --- |
| 11 | Open **Meal Plans**, choose a preset, change an item and click **Save plan** | The plan is listed with its item count and calories |
| 12 | Click **Log to today** on a plan, then open **Track** | Every item of the plan is in today's log |

#### Layout and setup

| # | Steps | Expected result |
| --- | --- | --- |
| 13 | Open the **Dashboard** at phone width (375 px) | Cards and charts stack in one column with no sideways scrolling |
| 14 | Delete both `.env` files and restart with `npm run dev` | The app starts with the built-in demo key and **Try as guest** works |
| 15 | Set `VITE_CLERK_PUBLISHABLE_KEY=nonsense` in `frontend/.env` and restart the frontend | A setup screen explains how to fix the key, instead of a blank page |

## Project structure

```
backend/
  src/
    server.ts            Starts the server locally
    app.ts               Express app, sign-in middleware, routes
    clerkConfig.ts       Built-in demo Clerk key and key helpers
    middleware/          Sign-in checks (Clerk middleware, or public-key check without a secret)
    database.ts          SQLite connection (DB_PATH can point it elsewhere)
    databaseinit.ts      Creates the tables on startup
    data/commonFoods.ts  Built-in common foods
    routes/              food, goals, logs and meal plan endpoints
    validation.ts        Input checks shared by the routes
  tests/                 API tests (Vitest and supertest)
frontend/
  src/
    main.ts              App start-up (demo Clerk key by default; setup screen if a key is invalid)
    App.vue              Layout and navigation bar
    router/              Routes and the sign-in guard
    views/               Sign in, sign up, dashboard, track, goals and meal plans pages
    components/          Sign-in card and forms, barbell, charts, icons
    services/api.ts      Typed client for the backend API
    utils/               Dates, dashboard and portion maths, food helpers, Clerk error messages
    data/                Meal plan presets
    __tests__/           Unit tests
api/index.ts             Runs the Express API as a Vercel serverless function
vercel.json              Vercel build settings and routes
scripts/dev.mjs          Starts the API and the website together (npm run dev)
screenshots/             Screenshots and the demo GIF used in this README
design/                  Screens exported from the Figma file
```

## API

Everything lives under `/api`. Every endpoint except food search needs a signed-in user and only
returns that user's own data.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/food/search?q=` | Search foods (public) |
| GET, PUT | `/api/goals` | Read or update daily goals |
| GET | `/api/logs?date=YYYY-MM-DD` | Log entries for a day |
| GET | `/api/logs/summary?date=YYYY-MM-DD` | Macro totals for a day |
| GET | `/api/logs/history?from=YYYY-MM-DD&to=YYYY-MM-DD` | Daily totals for up to 92 days (dashboard chart) |
| POST | `/api/logs` | Add a log entry |
| DELETE | `/api/logs/:id` | Delete a log entry |
| GET, POST | `/api/meal-plans` | List or create meal plans |
| DELETE | `/api/meal-plans/:id` | Delete a meal plan |
| POST | `/api/meal-plans/:id/log` | Log every item of a plan to `{ date: "YYYY-MM-DD" }` |

## Troubleshooting

- **`npm run dev` says `node_modules is missing`.** Run `npm run setup` first.
- **The API stops right away with "address already in use".** Another copy of the backend is
  already running on port 3000. Close it, or close the other terminal, and start again.
- **A setup screen instead of the app.** `VITE_CLERK_PUBLISHABLE_KEY` is set but isn't a valid
  publishable key. Fix it or delete the line to use the demo key, then restart `npm run dev`.
- **Every request fails with *Not signed in* while using your own keys.** The frontend and
  backend use keys from different Clerk applications. Put the same publishable key in both
  `.env` files.
- **The Vercel site shows a 404 or the API returns 404.** Vercel's Root Directory is set to
  `frontend/`. Change it to the repository root so `vercel.json` and `api/` are used.
- **Requests fail with a proxy error.** The backend isn't running on port 3000. If it runs on
  another port, start the frontend with `API_TARGET=http://localhost:<port>`.
- **Try as guest shows an error.** Your Clerk application requires an email address or phone
  number at sign-up. Allow sign-up with only a username and password, or use the normal sign-up
  page.
- **Social sign-in fails or doesn't come back to the app.** Turn the provider on under
  Configure → SSO connections in Clerk. For a production instance, also add your site's address
  to the allowed redirect URLs.
- **Sign-in asks for something the form doesn't show.** The forms handle username and password,
  social sign-in and a verification code. If you turn on other Clerk options (email links,
  passkeys, phone-only sign-in), the form shows Clerk's message instead of finishing.
- **Food search returns few results.** Open Food Facts is a free public service and can be slow
  or down. Search then returns only the matching built-in foods.
- **Saving fails with `FOREIGN KEY constraint failed`.** `backend/app.db` was created by an older
  version of the app. Stop the backend and delete `backend/app.db`; a fresh one is created on the
  next start.
- **Every request fails with *Not signed in* right after signing up.** Your Clerk session has a
  pending task, such as choosing an organization. The backend accepts these sessions, or you can
  turn off *Membership required* under Configure → Organizations in Clerk.
- **Reset all data.** Stop the backend and delete `backend/app.db`. It is recreated empty on the
  next start.

## Acknowledgements

Food data comes from [Open Food Facts](https://world.openfoodfacts.org/) and is available under
the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
