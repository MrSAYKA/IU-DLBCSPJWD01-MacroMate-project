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
- A free [Clerk](https://clerk.com/) account

### 1. Clone the repository

```bash
git clone https://github.com/MrSAYKA/IU-DLBCSPJWD01-MacroMate-project.git
cd IU-DLBCSPJWD01-MacroMate-project
```

### 2. Create a Clerk application

1. In the [Clerk dashboard](https://dashboard.clerk.com/), create a new application.
2. Under **User & authentication**, turn on **Username** and **Password**. For the guest button
   to work, don't require an email address or phone number at sign-up. Google, GitHub and
   GitLab are optional.
3. Open **API keys** and copy the **publishable key** (`pk_test_...`) and the **secret key**
   (`sk_test_...`).

### 3. Install the dependencies

From the project folder:

```bash
npm run setup
```

This runs `npm install` in both `backend/` and `frontend/`.

### 4. Add your Clerk keys

```bash
cp backend/.env.example backend/.env       # Windows: copy backend\.env.example backend\.env
cp frontend/.env.example frontend/.env     # Windows: copy frontend\.env.example frontend\.env
```

- In `backend/.env`, fill in `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
- In `frontend/.env`, set `VITE_CLERK_PUBLISHABLE_KEY` to the same publishable key.

### 5. Start the app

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

### Configuration

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `PORT` | Port for the API (default `3000`; must match the proxy in `frontend/vite.config.ts`) |
| `backend/.env` | `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `backend/.env` | `CLERK_SECRET_KEY` | Clerk secret key. Never commit or share it |
| `frontend/.env` | `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key for the browser |

`.env` files are ignored by git. Copy the `.env.example` next to each one to get started.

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

## Testing

### Automated tests

```bash
npm test
```

141 tests run with Vitest, without Clerk keys or a network connection.

**Backend (92 tests, `backend/tests/`).** The tests send real HTTP requests to the Express app
with supertest. Each test file gets its own in-memory SQLite database (`DB_PATH=:memory:`), so
`app.db` is never touched. Clerk is replaced by a stand-in that signs a request in as the user
named in a test header, and Open Food Facts is replaced by a fake `fetch`. They cover:
- signed-out requests getting `401`, and users only seeing and changing their own data
- logs: adding entries, the entries and totals for one day, the 7-day history and its date
  range limits, and deleting
- meal plans: creating, listing, deleting, and logging a plan to a day
- goals: saving and updating
- food search: common foods first, merging Open Food Facts results, and still answering when
  Open Food Facts is down, fails or takes more than 5 seconds
- input checks: missing request bodies, negative or non-number values, unknown meal types,
  and dates that don't exist such as `2026-02-30`

**Frontend (49 tests, `frontend/src/__tests__/`):**
- the Clerk key check and the setup screen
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
| 14 | Remove `frontend/.env` and restart the frontend | A setup screen explains how to add the Clerk key, instead of a blank page |

## Project structure

```
backend/
  src/
    server.ts            Checks the Clerk keys and starts the server
    app.ts               Express app, Clerk middleware, routes
    database.ts          SQLite connection (DB_PATH can point it elsewhere)
    databaseinit.ts      Creates the tables on startup
    data/commonFoods.ts  Built-in common foods
    routes/              food, goals, logs and meal plan endpoints
    validation.ts        Input checks shared by the routes
  tests/                 API tests (Vitest and supertest)
frontend/
  src/
    main.ts              App start-up (shows a setup screen if the Clerk key is missing)
    App.vue              Layout and navigation bar
    router/              Routes and the sign-in guard
    views/               Sign in, sign up, dashboard, track, goals and meal plans pages
    components/          Sign-in card and forms, barbell, charts, icons
    services/api.ts      Typed client for the backend API
    utils/               Dates, dashboard and portion maths, food helpers, Clerk error messages
    data/                Meal plan presets
    __tests__/           Unit tests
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
- **Blank page or a setup screen.** `frontend/.env` is missing or doesn't hold a valid
  `VITE_CLERK_PUBLISHABLE_KEY`. Restart `npm run dev` after editing it.
- **The backend stops right after starting.** `backend/.env` is missing `CLERK_PUBLISHABLE_KEY`
  or `CLERK_SECRET_KEY`. The error message names the missing value.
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
