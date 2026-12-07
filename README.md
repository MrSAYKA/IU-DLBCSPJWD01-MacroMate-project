# MacroMate

MacroMate is a web application for tracking daily calories and macronutrients. Search for foods,
log what you eat, compare your day against personal targets, and build reusable meal plans that
you can log in one click.

Built for the IU International University module *Project: Java and Web Development* (DLBCSPJWD01).

## Features

- **Accounts with Clerk.** The sign-in and sign-up pages are the app's own forms, built on
  Clerk's API: username and password, or Google, GitHub and GitLab. A **Try as guest** button creates
  a separate throwaway account, so every visitor gets their own private data.
- **Dashboard.** Today's calories and macros against your goals, a doughnut chart of where
  today's calories come from (protein, carbs, fat) and a bar chart of the last 7 days with your
  calorie goal as a dashed line (Chart.js).
- **Track your food.** Search foods, choose an amount in grams and add them to a daily log. Macro
  cards show your progress against your goals, and a date picker lets you review any day.
- **Daily goals.** Set targets for calories, protein, carbs and fat.
- **Meal plans.** Build named plans grouped into breakfast, lunch, dinner and snacks. Start from
  a preset (*Balanced Full Day*, *High Protein Day*) and edit it before saving. Log a whole plan
  to today with one click.
- **Food data.** Results come from [Open Food Facts](https://world.openfoodfacts.org/) plus a
  built-in list of 38 common staples (rice varieties, chicken, eggs, oats, fruit and more) with
  fixed macros, so basic searches always work.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Vue 3, Vue Router, Vite, TypeScript, Tailwind CSS 4, Chart.js |
| Authentication | Clerk (`@clerk/vue` in the browser, `@clerk/express` on the server) |
| Backend | Node.js, Express 5, TypeScript |
| Database | SQLite through `better-sqlite3` |
| Food data | Open Food Facts API and a built-in list of common foods |
| Tests | Vitest, Vue Test Utils |

## How it fits together

```
Browser (Vue app) --/api--> Express API --> SQLite (backend/app.db)
      |                          |
      +--> Clerk (sign-in)       +--> Clerk (verifies the session token)
                                 +--> Open Food Facts (food search)
```

In development the Vite server runs on port 5173 and proxies every `/api` request to the Express
server on port 3000. The browser attaches a Clerk session token to each request, and the server
uses the Clerk user id to keep each person's data separate.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12 or newer), which includes npm
- A free [Clerk](https://clerk.com/) account

### 1. Clone the repository

```bash
git clone https://github.com/MrSAYKA/IU-DLBCSPJWD01-MacroMate.git
cd IU-DLBCSPJWD01-MacroMate
```

### 2. Create a Clerk application

1. In the [Clerk dashboard](https://dashboard.clerk.com/), create a new application.
2. Under **User & authentication**, enable **Username** and **Password**. To allow the guest
   button, do not require an email address or phone number at sign-up. Social providers such as
   GitHub and Google are optional.
3. Open **API keys** and keep the **publishable key** (`pk_test_...`) and **secret key**
   (`sk_test_...`) at hand.

### 3. Start the backend

```bash
cd backend
npm install
cp .env.example .env      # on Windows cmd: copy .env.example .env
```

Open `backend/.env` and fill in `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Then:

```bash
npm run start:dev
```

The API listens on <http://localhost:3000>. The SQLite database file `backend/app.db` is created
automatically on first start.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env      # on Windows cmd: copy .env.example .env
```

Open `frontend/.env` and set `VITE_CLERK_PUBLISHABLE_KEY` to the same publishable key. Then:

```bash
npm run dev
```

Open <http://localhost:5173>.

## Configuration

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `PORT` | Port for the API (default `3000`, must match the proxy in `frontend/vite.config.ts`) |
| `backend/.env` | `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `backend/.env` | `CLERK_SECRET_KEY` | Clerk secret key, never commit or share it |
| `frontend/.env` | `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key for the browser |

`.env` files are ignored by git. Copy the `.env.example` next to each one to get started.

## Scripts

Run these inside `frontend/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check, then create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run type-check` | Type-check the Vue and TypeScript code |
| `npm run test:unit` | Run the unit tests in watch mode (add `-- --run` to run once) |

Run these inside `backend/`:

| Command | What it does |
| --- | --- |
| `npm run start:dev` | Start the API and restart it when files change |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server (run `npm run build` first) |

## Project structure

```
backend/
  src/
    server.ts            Express app, Clerk middleware, route registration
    database.ts          SQLite connection
    databaseinit.ts      Creates the tables on startup
    data/commonFoods.ts  Built-in common foods
    routes/              food, goals, logs and mealPlans endpoints
frontend/
  src/
    main.ts              App start-up (shows a setup screen if the Clerk key is missing)
    App.vue              Layout and navigation bar
    router/              Routes and the sign-in guard
    views/               Sign in, sign up, home, track, goals and meal plans pages
    services/api.ts      Typed client for the backend API
    data/                Meal plan presets
    components/          Small shared components
    __tests__/           Unit tests
```

## API

The server only exposes `/api`. Every endpoint except food search requires a signed-in user and
only returns that user's own data.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/food/search?q=` | Search foods (public) |
| GET, PUT | `/api/goals` | Read or update daily goals |
| GET | `/api/logs?date=YYYY-MM-DD` | Log entries for a day |
| GET | `/api/logs/summary?date=YYYY-MM-DD` | Macro totals for a day |
| GET | `/api/logs/history?from=YYYY-MM-DD&to=YYYY-MM-DD` | Daily totals for a range of up to 92 days (dashboard chart) |
| POST | `/api/logs` | Add a log entry |
| DELETE | `/api/logs/:id` | Delete a log entry |
| GET, POST | `/api/meal-plans` | List or create meal plans |
| DELETE | `/api/meal-plans/:id` | Delete a meal plan |
| POST | `/api/meal-plans/:id/log` | Log every item of a plan to a date (default today) |

## Testing

### Automated

```bash
cd frontend
npm run test:unit -- --run
```

The unit tests cover the Clerk key validation, the Clerk error messages on the sign-in forms, the setup screen, the meal plan presets, the
local-date helpers and the dashboard calculations (7-day range, filling empty days, calorie
split, goal percentages, weekly average).

### Manual test cases

| # | Steps | Expected result |
| --- | --- | --- |
| 1 | Open the app while signed out and go to `/goals` | You are redirected to the sign-in page |
| 2 | Click **Try as guest** | A guest account is created and the dashboard opens with the navigation bar |
| 3 | Open **Goals**, enter targets and save | The button shows *Saved!* and the targets appear on the Track page |
| 4 | Open **Track Your Food**, search `eggs`, pick a result, enter an amount, click **Add** | The item appears in the log and the macro cards update |
| 5 | Delete the log entry with the × button | The entry disappears and the totals update |
| 6 | Open **Meal Plans**, choose a preset, edit an item and save | The plan is listed with its item count and calories |
| 7 | Click **Log to Today** on a plan, then open **Track Your Food** | All items of the plan are in today's log |
| 8 | Click **Logout** | You return to the sign-in page |
| 9 | Log foods on several days, then open the **Dashboard** | The progress bars match the Track page, the doughnut shows the calorie split, and the 7-day chart has one bar per day (an empty day shows no bar) and a dashed goal line |
| 10 | Open the **Dashboard** at phone width (375 px) | Cards and charts stack in one column with no sideways scrolling |
| 11 | On the sign-in page, enter a username that does not exist and any password | A message under the field says the account was not found; nothing else changes |
| 12 | Open **Create an account**, enter a new username and a password of 8+ characters | The account is created and the dashboard opens |
| 13 | Click **Google** (or GitHub, GitLab) on the sign-in page | You go to the provider's page, then back through `/sso-callback` to the dashboard |
| 14 | Remove `frontend/.env` and restart the frontend | A setup screen explains how to add the Clerk key instead of a blank page |

## Troubleshooting

- **Blank page or a setup screen.** `frontend/.env` is missing or does not contain a valid
  `VITE_CLERK_PUBLISHABLE_KEY`. Restart `npm run dev` after editing it.
- **The backend stops right after starting.** `backend/.env` is missing `CLERK_PUBLISHABLE_KEY`
  or `CLERK_SECRET_KEY`. The error message names the missing value.
- **Requests fail with a proxy error.** The backend is not running on port 3000. If it runs on
  another port, start the frontend with `API_TARGET=http://localhost:<port>`.
- **Try as guest shows an error.** Your Clerk application requires an email address or phone
  number at sign-up. Allow sign-up with a username and password only, or use the normal sign-up
  page.
- **Social sign-in fails or does not come back to the app.** The provider must be turned on under
  Configure → SSO connections in Clerk. For a production instance, also add your site's address to
  the allowed redirect URLs.
- **Sign-in asks for something the form does not show.** The custom forms handle username and
  password, social sign-in and a verification code. If you turn on other Clerk options (email
  links, passkeys, phone-only sign-in), the form shows Clerk's message instead of finishing.
- **Food search returns few results.** Open Food Facts is a free public service and can be slow
  or unavailable. The search then returns only the matching built-in foods (or an empty list)
  instead of an error.
- **Saving goals or logging food fails with a server error (`FOREIGN KEY constraint failed`).**
  `backend/app.db` was created by an older version of the app. Stop the backend and move or
  delete `backend/app.db`; a database with the current tables is created on the next start.
- **Every request fails with *Not signed in* right after signing up.** Older backend versions
  rejected Clerk sessions that still have a pending task, such as choosing an organization when
  Organizations are enabled with membership required. The backend now accepts those sessions;
  you can also turn off *Membership required* under Configure → Organizations in Clerk.
- **Reset all data.** Stop the backend and delete `backend/app.db`. It is recreated empty on the
  next start.

## Acknowledgements

Food data comes from [Open Food Facts](https://world.openfoodfacts.org/) and is available under
the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
