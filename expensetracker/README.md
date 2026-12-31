# Expense Tracker

A simple, beginner-friendly single-screen web app to record and review daily spending using MongoDB, Express, React, and Node.js.

## Problem Solved

Tracking everyday expenses in notes or spreadsheets makes it easy to lose entries and hard to see how much you spent in a specific category or month. This app gives you one clean page to add, edit, delete, filter, and total expenses stored in your local MongoDB database.

## Features

- **Single-screen interface** — no extra pages or menus to navigate
- **Add expense** — title, amount (₹), category, and date
- **View expenses** — sorted newest first in a clean responsive table
- **Edit expense** — load any entry back into the form and save changes
- **Delete expense** — inline `Confirm` / `Cancel` step to prevent accidental deletion
- **Filter by category and month** — narrow the list using one or both filters, with a quick `Clear` button
- **Totals** — shows the filtered total, all-time total, and count of visible entries
- **Validation and error handling** — checks inputs on both the frontend and backend and displays clear messages if MongoDB or the server cannot be reached
- **Environment files and Git hygiene** — includes `.env`, `.env.example`, and `.gitignore`

## Workflow

1. Open the app in your browser.
2. Fill in **Title**, **Amount (₹)**, **Category**, and **Date**, then click **Add Expense**.
3. Use the **Category** and **Month** controls to filter entries and see updated totals.
4. Click **Edit** on a row to update it, then click **Save Changes** (or **Cancel**).
5. Click **Delete**, then **Confirm** to remove an entry.

## Technologies

- **Database:** Local MongoDB (accessed via Mongoose)
- **Backend:** Node.js, Express, CORS, dotenv, nodemon
- **Frontend:** React 18, Vite 6, plain CSS (`Inter` font)

## Architecture

```text
React + Vite Frontend (http://localhost:5173)
   │  fetch("/api/expenses")  ──►  Vite dev proxy
   ▼
Express + Node Backend (http://localhost:5000)
   │  Mongoose ODM
   ▼
Local MongoDB (mongodb://127.0.0.1:27017/expense_tracker)
```

### Folder Structure

```text
expensetracker/
├── name.txt                   # Existing starter file kept untouched
├── .gitignore                 # Ignores node_modules, .env, and build output
├── README.md
├── screenshots/
│   └── expenses-table.png     # Preview of the single-screen app
├── server/
│   ├── .env                   # MONGO_URI, PORT, CLIENT_URL
│   ├── .env.example
│   ├── package.json
│   ├── server.js              # Express setup, CORS, DB connection, error handler
│   ├── models/Expense.js      # Mongoose schema & category list
│   └── routes/expenses.js     # GET, POST, PUT, DELETE + validation + totals
└── client/
    ├── .env                   # VITE_API_URL=/api
    ├── .env.example
    ├── package.json
    ├── vite.config.js         # Proxies /api to http://127.0.0.1:5000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── index.css          # Single stylesheet for desktop and mobile
        └── App.jsx            # Single-screen UI
```

## Setup (Windows)

### Prerequisites

1. **Node.js** (LTS version, e.g. 20 or 22) — check with `node -v`
2. **MongoDB Community Server** installed locally and running on port `27017`
   - To check or start the MongoDB service on Windows, open **Services** (`Win + R` → `services.msc`), find **MongoDB Server (MongoDB)**, and make sure its status is **Running** (or run `net start MongoDB` in an Administrator Command Prompt).

### Check `.env` Files

Both `.env` files are already included in this zip for local Windows use:

- **`server/.env`**
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
  PORT=5000
  CLIENT_URL=http://localhost:5173
  ```
- **`client/.env`**
  ```env
  VITE_API_URL=/api
  ```

*(Note: `.env` is listed in `.gitignore` so secrets are never pushed to GitHub. Use `.env.example` as a template if you clone the repo later.)*

## Run Steps (Windows)

Open **two** terminals (PowerShell or Command Prompt) inside the `expensetracker` folder.

**Terminal 1 — Start the backend:**
```powershell
cd server
npm install
npm run dev
```
You should see:
```text
Connected to MongoDB: mongodb://127.0.0.1:27017/expense_tracker
Server running at http://localhost:5000
```
Quick check in your browser: open `http://localhost:5000/api/health` — it should show `{"status":"ok","database":"connected"}`.

**Terminal 2 — Start the frontend:**
```powershell
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Screenshot

![Expense Tracker single-screen table view](screenshots/expenses-table.png)

*(Captured using temporary sample data through a mock API during UI testing because MongoDB was unavailable in the build environment.)*

## Testing

### Verified in this environment
- **Mongoose schema & validation helpers:** valid/invalid titles, amounts (including `0`, negative, `0.004`, and rounding `12.345` → `12.35`), categories, `YYYY-MM-DD` dates (rejecting `2026-02-31`), and `YYYY-MM` months (rejecting `2026-13`).
- **Express server behavior without MongoDB:** `GET /api/health` returns `503` when disconnected, `GET /api/expenses` returns `503` with a clear message, unknown routes return `404`, malformed JSON returns `400`, disallowed CORS origins return `403`, and `node server.js` exits cleanly with a helpful message when MongoDB is unreachable.
- **Client build & UI:** `vite build` succeeds cleanly; initial page render, inline validation errors, and desktop/mobile layouts were visually verified in a browser against a temporary mock API (not included in this zip).
- **Proxy CRUD flow:** `GET` (all, filtered by category, filtered by month), invalid `POST` (`400`), valid `POST`, `PUT`, `DELETE`, and totals recalculation passed against the Vite `/api` proxy and temporary mock API.

### Not tested (no local MongoDB available in the build environment)
- Connecting `server/server.js` to a live local MongoDB instance.
- Saving, editing, deleting, sorting, and filtering real documents persisted in MongoDB (including Mongoose `aggregate` for `overallTotal` and regex month matching).
- Testing directly on Windows PowerShell/CMD.

## Known Limitations

- **Single user only:** no login, accounts, or authentication.
- **No extra features by design:** no charts, budgets, recurring expenses, or CSV export.
- **Currency is fixed to INR (`₹`)** in the UI formatting (`en-IN`).
- **Dev proxy for `/api`:** `client/vite.config.js` proxies `/api` to `http://127.0.0.1:5000` for local `npm run dev`. If you deploy or serve `client/dist/` separately, set `VITE_API_URL` to your deployed backend URL.
- **Mongoose 8 advisory note:** `npm audit` reports advisories in the transitive `mongodb` driver under `mongoose@8.x` (SRV/OIDC/timeout features not used by simple local `127.0.0.1` connections).

## AI Tools Used

- Built with **Google Antigravity** to scaffold, write, review, and test the backend, frontend, styles, and documentation.
