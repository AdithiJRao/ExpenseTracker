# Expense Tracker

A single-screen web app to record and review daily spending, built with MongoDB, Express, React and Node.js.

## Problem Solved

Expenses kept in notes or spreadsheets are easy to lose and hard to total by category or month. This app keeps them on one page.

## Features

- Add, view, edit and delete expenses (title, amount in ₹, category, date)
- Newest expenses first, with a confirm step before deleting
- Filter by category and month
- Filtered total, all-time total and entry count
- Frontend and backend validation with clear error messages

## Workflow

1. Enter the title, amount, category and date, then click **Add Expense**.
2. Filter by category or month to see totals.
3. Use **Edit** then **Save Changes**, or **Delete** then **Confirm**.

## Technologies

- MongoDB with Mongoose
- Node.js, Express, CORS, dotenv, nodemon
- React 18, Vite 6, CSS

## Architecture

```text
React + Vite (localhost:5173)
   |  /api through the Vite proxy
Express API (localhost:5000)
   |  Mongoose
MongoDB (expense_tracker database)
```

```text
server/server.js            Setup, database connection, error handling
server/models/Expense.js    Schema
server/routes/expenses.js   CRUD, validation, filters, totals
client/src/App.jsx          The single screen
client/vite.config.js       API proxy
```

## Setup (Windows)

Install Node.js and MongoDB Community Server. Then copy `.env.example` to `.env` in both `server` and `client`.

## Run

Terminal 1:

```bash
cd server
npm install
npm run dev
```

Terminal 2:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Screenshot

<img alt="Expense Tracker screen" src="https://github.com/user-attachments/assets/fa93431c-c9ee-45a2-858f-dd8e32e9ccc6" />

## Testing

- On my Windows PC with local MongoDB: added an expense, filtered by month and confirmed it remained after refresh.
- In Antigravity (without MongoDB): validation, error responses, client build, and add/edit/delete flows against a mock API.

## Known Limitations

- Single user, no login
- Currency is fixed to INR
- An amount of 0.005 is rounded up to 0.01 and accepted
- Future dates are allowed
- The Code0 security review did not complete

## AI Tools Used

**Google Antigravity** was used to build and test the initial version. **Code0 (CodeZero)** was used for the activities below.

### 1. Tracing the Add Expense flow
- **How it helped:** Traced the request from `App.jsx` through the API route and model to MongoDB.
- **What I verified:** The files and functions involved.
- **Outcome:** Understood the full flow.

### 2. Bug and validation review
- **How it helped:** Bug Hunter reported rounding, date and update-validation issues. The Security Reviewer was blocked and returned no findings.
- **What I verified:** Compared the date and amount findings with the code. The date finding was incorrect, as invalid calendar dates are rejected. The rounding behaviour is real.
- **Outcome:** Recorded the rounding issue as a known limitation. No code changes.

### 3. Database and month filtering
- **How it helped:** Explained the MongoDB connection, string date storage and month filtering.
- **What I verified:** Month filtering and saved data after refresh in the running app.
- **Outcome:** Understood how dates are stored and filtered.
