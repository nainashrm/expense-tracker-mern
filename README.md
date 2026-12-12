# Expense Tracker (MERN)

A small full-stack app to record daily expenses, filter them by category and see where the money goes.

## Problem it solves
People lose track of small daily spends. This app gives a fast way to log an expense, edit/delete mistakes, and view totals per category.

## Features
- Add, edit, delete expenses (title, amount, category, date, note)
- Filter list by category
- Summary: total spent + per-category totals (MongoDB aggregation)
- Client + server validation, clear error messages
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose, Express.js, React (Vite), Node.js, Jest/Supertest

## Architecture
```
client (React, Vite)  --/api proxy-->  server (Express)  -->  MongoDB
  App.jsx (state)                        routes -> controllers -> Mongoose model
  components/ (Form, List, Summary)      middleware/errorHandler.js (central errors)
  api.js (fetch wrapper)
```
```
server/src
  config/db.js            DB connection
  models/Expense.js       schema + validation rules
  controllers/            request handling logic
  routes/                 URL -> controller mapping
  middleware/             404 + central error handler
```

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/expenses?category=Food | List (optional filter) |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete |
| GET | /api/expenses/summary | Totals by category |

## Setup & run
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
# 1. server
cd server
npm install
cp .env.example .env     # edit MONGO_URI if needed
npm run dev              # http://localhost:5000

# 2. client (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```

## Screenshots
<!-- TODO: add screenshots in /screenshots and link them here -->

## Known limitations
- No authentication (single shared list of expenses)
- No pagination (fine for small data sets)
- Currency fixed to INR display
- Tests cover the API only; UI was tested manually

## AI development experience (Code0)
<!-- TODO: write this in your own words, based on what you REALLY did. -->

I used the Code0 VS Code extension for ... (2-3 lines overall).

### 1. <task, e.g. Generating the Mongoose schema>
- **Prompt/what I asked:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

### 2. <task>
...

### 3. <task>
...
