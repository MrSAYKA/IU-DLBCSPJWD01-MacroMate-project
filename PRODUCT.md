# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** health-conscious young adults and students, gym beginners and fitness enthusiasts who want to manage what they eat without paying for or learning a complicated tracking app.
- **Job:** log meals quickly, see how the day compares with personal calorie and macro targets, and plan repeatable days of eating.
- **Assessor:** the app is also a graded university project (IU International University, module DLBCSPJWD01, tutor review). The design must serve real day-to-day use and a clear evaluation and demo at the same time.

## Product Purpose

MacroMate tracks daily calories and macronutrients (protein, carbs, fat). Users search foods, log portions in grams, set daily goals, review progress on a dashboard and build reusable meal plans that can be logged to a day in one click.

Success means a user can log a meal in seconds, understand their day at a glance, and keep it up because the app stays simple. For the course, success also means every requirement of the assignment brief is visibly met.

## Positioning

Simple and free, where established trackers are complex and paid. Personal accounts keep each user's data private. Food search combines a built-in list of reliable common staples with the open Open Food Facts database, so basic searches always return good results.

## Operating Context

- Runs in a web browser. The assignment brief requires the front end to stay readable on desktop, tablet and smartphone, and the demo screencast must show both desktop and responsive views. Desktop and phone are both first-class.
- Typical loop: search a food, choose an amount in grams, add it to today; check the dashboard; occasionally set goals or build a meal plan.
- Dates are the user's local calendar day.

## Capabilities and Constraints

- **Pages:** sign-in and sign-up (Clerk, including *Continue as Guest*), Dashboard (today vs. goals, calorie-split doughnut, 7-day calorie chart), Track Your Food (date picker, search, log, delete), Goals, Meal Plans (presets *Balanced Full Day* and *High Protein Day*, create, delete, log to today).
- **Stack (existing):** Vue 3, Vue Router, Vite, TypeScript, Tailwind CSS 4, Chart.js; Node.js/Express 5 API with SQLite (better-sqlite3); Clerk authentication; Open Food Facts API.
- **Assignment constraints (binding):**
  - front end in HTML/CSS/JavaScript or a JS framework
  - own back end; external APIs are called only from the back end
  - at least two dynamic, back-end-driven interactions
  - responsive
  - runs in a browser
  - documented code and technology choices
  - install instructions in the README
  - unit or integration tests
- **Terminology:** "log" or "entry" for an eaten food, "goals" for daily targets, "meal plan" for a reusable day, meal types *breakfast, lunch, dinner, snack*. Nutrition values are per 100 g in search and per portion once logged.
- **Undecided:** no deployment target; the app runs locally from the README instructions.

## Brand Commitments

- Name: **MacroMate** (renamed from "Calori Tracker").
- The existing UI already shows the product's personality, which this record doesn't fix as binding visual rules: friendly and uncluttered, purple wordmark, emerald accents, one consistent colour per macro (calories orange, protein blue, carbs yellow, fat red).

## Evidence on Hand

- Assignment brief and Phase 1 concept presentation (outside the repo).
- README with features, architecture, API, test cases and setup.
- No real users, testimonials, usage data or statistics exist. Do not fabricate any.

## Product Principles

1. **Logging is the core loop.** Anything that slows down adding a food has to earn its place.
2. **Understandable at a glance.** Progress against goals and the day's balance should read without explanation.
3. **Simple over complete.** Prefer fewer, clearer features to the depth of paid trackers.
4. **Visibly meets the brief.** Responsive behaviour, back-end interaction and documentation should be easy to demonstrate.
5. **Honest data.** Show missing values as missing; never invent nutrition numbers or claims.

## Accessibility & Inclusion

Target WCAG 2.1 AA:
- text contrast
- full keyboard operation
- visible focus
- labelled inputs and icon buttons
- information never conveyed by colour alone (each macro colour also has a text label)
