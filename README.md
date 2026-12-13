# Expense Tracker (MERN)

A small full-stack app to record daily expenses, filter them and see where the money goes.

**Demo video:** <add link>

## Features

- Add, edit and delete expenses
- Filter by category and by date range (From / To, both inclusive)
- Total spent and a breakdown by category
- Validation in the form and in the database schema (title of at least 2 characters, amount above 0)
- Clear JSON error messages from the API, shown in the UI

## Technologies

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** MongoDB (Atlas) with Mongoose
- **Testing:** Jest, Supertest, mongodb-memory-server

## Architecture

```
React (client/) --HTTP /api--> Express routes --> controller --> Mongoose model --> MongoDB
```

```
client/src/
  App.jsx                 state, filters, data loading
  api.js                  API calls
  components/             ExpenseForm, ExpenseList, Summary
server/src/
  index.js                loads .env, connects to the database, starts the server
  app.js                  middleware, routes, health check
  routes/                 URL to controller mapping
  controllers/            request handlers
  models/                 Expense schema and validation
  middleware/             central error handler
  config/db.js            database connection
server/tests/             API tests
```

## API

| Method | URL | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/expenses?category=&from=&to= | List and filter (dates as YYYY-MM-DD) |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete |
| GET | /api/expenses/summary | Totals by category |

## Setup

Requires Node.js 18+ and a MongoDB connection string.

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set `MONGO_URI`.

```bash
npm run dev        # API on http://localhost:5000
```

In a second terminal:

```bash
cd client
npm install
npm run dev        # app on http://localhost:5173
```

## Tests

```bash
cd server
npm test
```

14 tests cover create, list, update, delete, summary, invalid input and the date filter.

## Screenshots

![Main page](screenshots/app-main.png)
![Date filter](screenshots/date-filter.png)
![Filter error](screenshots/filter-error.png)

## AI development experience

I used an AI assistant (Claude) to generate the starting project, to guide setup and to help review changes. I then used the Code0 VS Code extension for the tasks below.

### 1. Understanding the codebase
- **Asked:** how adding an expense flows from the React form to MongoDB and back, why `/summary` is declared before `/:id`, and what `wrap` does.
- **Helped:** traced the request across the client and server files.
- **Checked:** compared with the code, with Claude's help. Corrections: routes and the health check are in `app.js`, not `index.js`; the overall total is summed in JavaScript, not by the aggregation; `handleSave` handles updates as well as creates.
- **Outcome:** the overall flow was correct, with the corrections above.

### 2. Date-range filter
- **Asked:** add `from` and `to` filtering to the API and UI.
- **Helped:** planned and wrote the changes in the controller, `api.js` and `App.jsx`.
- **Checked:** rejected the first draft (invalid dates would have returned 500, and end of day used local time). In the second version, a review with Claude found that the Clear button ran its state setters during render, which I fixed by hand. I tried invalid and reversed dates in the browser.
- **Outcome:** the filter works, and bad input gets a clear error.

### 3. Tests for the date filter
- **Asked:** add tests for same-day, from-only, category combination and invalid input.
- **Helped:** wrote six tests in `expense.test.js`.
- **Checked:** ran the suite (14 passed). Changed the end-of-day time to midnight on purpose, saw the same-day test fail, then restored it.
- **Outcome:** the tests guard the inclusive end date.

## Debugging note

The `mongodb+srv` address failed with `querySrv ECONNREFUSED` on my network. Setting public DNS servers in `config/db.js` fixed it.

## Known limitations

- No user accounts or authentication
- No pagination
- Date filtering uses UTC days, so in India an expense added between midnight and 5:30 am counts as the previous day
- The total and category summary do not follow the list filters
- Repeating a date parameter in the URL (`?from=a&from=b`) returns a 500
- `npm audit` reports vulnerabilities in server dependencies that are not yet resolved
