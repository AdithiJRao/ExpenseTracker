# Expense Tracker

A simple, beginner-friendly single-screen web application to record, filter, and review daily expenses using MongoDB, Express, React, and Node.js.

## Problem Statement

Tracking everyday expenses in notes or spreadsheets makes it easy to lose entries and difficult to check how much you spent in a specific category or month. This app provides one clean page to add, edit, delete, filter, and total expenses stored in your local MongoDB database.

## Features

- **Single-screen interface** — no extra pages or menus to navigate
- **Add expense** — title, amount (₹), category, and date
- **View expenses** — sorted newest first in a responsive table (collapses to stacked cards on mobile)
- **Edit expense** — load any entry back into the form and save changes
- **Delete expense** — inline `Confirm` / `Cancel` step to prevent accidental deletion
- **Filter by category and month** — combine one or both filters, with a `Clear` button
- **Totals** — shows the filtered total, all-time total, and count of visible entries
- **Validation and error handling** — validates inputs on both frontend and backend and displays clear messages if MongoDB or the server cannot be reached
- **Configuration & Git hygiene** — uses `.env`, `.env.example`, and `.gitignore`

## Workflow

1. Open the app in your browser at `http://localhost:5173`.
2. Enter **Title**, **Amount (₹)**, **Category**, and **Date**, then click **Add Expense**.
3. Use the **Category** and **Month** controls to filter expenses and see updated totals.
4. Click **Edit** on a row to load it into the form, update the values, and click **Save Changes** (or **Cancel**).
5. Click **Delete**, then **Confirm** to remove an entry.

## Technologies

| Layer | Technology |
|-------|------------|
| Database | Local MongoDB (via Mongoose) |
| Backend | Node.js, Express, CORS, `dotenv`, `nodemon` |
| Frontend | React 18, Vite 6, plain CSS (`Inter` font) |
| Tooling | Git, VS Code, CodeZero (`frigga.code0`) |

## Architecture

React + Vite Frontend (http://localhost:5173)
   │  fetch("/api/expenses")  ──►  Vite dev proxy (client/vite.config.js)
   ▼
Express + Node Backend (http://localhost:5000)
   │  Mongoose ODM (server/models/Expense.js)
   ▼
Local MongoDB (mongodb://127.0.0.1:27017/expense_tracker)

### Folder Structure
expensetracker/
├── name.txt                   # Existing starter file (kept untouched)
├── .gitignore                 # Ignores node_modules, .env, and build output
├── README.md
├── screenshots/
│   └── expenses-table.png     # Preview of the single-screen app
├── server/
│   ├── .env                   # MONGO_URI, PORT, CLIENT_URL (ignored by Git)
│   ├── .env.example           # Safe template for .env
│   ├── package.json
│   ├── server.js              # Express setup, CORS, DB connection, error handler
│   ├── models/Expense.js      # Mongoose schema & category list
│   └── routes/expenses.js     # GET, POST, PUT, DELETE + validation + totals
└── client/
    ├── .env                   # VITE_API_URL=/api (ignored by Git)
    ├── .env.example           # Safe template for .env
    ├── package.json
    ├── vite.config.js         # Proxies /api to http://127.0.0.1:5000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── index.css          # Single stylesheet for desktop and mobile
        └── App.jsx            # Single-screen UI

## Setup (Windows)

### Prerequisites

1. **Node.js** (LTS version, e.g., 20 or 22) — check with `node -v`
2. **MongoDB Community Server** installed locally and running on port `27017`
   - To check or start MongoDB: press `Win + R` → type `services.msc` → find **MongoDB Server (MongoDB)** → make sure its status is **Running**.
   - *(Alternatively, open the **PC's Command Prompt as Administrator** and run `net start MongoDB`.)*

### Environment Variables

If `.env` files are missing (for example, after cloning from GitHub), copy the templates:

- **`server/.env`** (from `server/.env.example`):
  env
  MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
  PORT=5000
  CLIENT_URL=http://localhost:5173
- **`client/.env`** (from `client/.env.example`):
  env
  VITE_API_URL=/api
  

`.env` files are listed in `.gitignore` so local configuration and secrets are never pushed to GitHub.

## Run Steps (Windows)

Open **two** terminals inside **VS Code's terminal** (`Terminal → New Terminal` or `` Ctrl + ` ``).

**Terminal 1 (VS Code's terminal) — Start the backend:**
```powershell
cd expensetracker\server
npm install
npm run dev
```
Expected output:
```text
Connected to MongoDB: mongodb://127.0.0.1:27017/expense_tracker
Server running at http://localhost:5000
```
Quick check in your browser: open `http://localhost:5000/api/health` → should show:
```json
{"status":"ok","database":"connected"}
```

**Terminal 2 (VS Code's terminal) — Start the frontend:**
```powershell
cd expensetracker\client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Testing

### Verified
- **Input & schema validation:** Valid/invalid titles, amounts (`0`, negative, `0.004`, rounding `12.345` → `12.35`), categories, `YYYY-MM-DD` dates (rejects invalid dates like `2026-02-31`), and `YYYY-MM` month filters (rejects `2026-13`).
- **Server error handling (without DB):** `/api/health` and `/api/expenses` return `503` when disconnected, unknown routes return `404`, malformed JSON returns `400`, disallowed CORS origins return `403`, and `node server.js` exits cleanly with a helpful error if MongoDB is unreachable.
- **Client build & UI:** `vite build` succeeds cleanly; initial layout, inline validation errors, category pills, and responsive desktop/mobile views were checked in a browser.
- **Proxy CRUD flow:** `GET` (all, filtered by category, filtered by month), invalid `POST` (`400`), valid `POST`, `PUT`, `DELETE`, and totals recalculation passed through the Vite `/api` proxy using a temporary mock API during initial development.

### Local Verification Checklist (on your Windows PC with MongoDB)
- [ ] Start local MongoDB and confirm `http://localhost:5000/api/health` returns `"database":"connected"`
- [ ] Add, edit, and delete an expense and refresh the browser to confirm it persists in MongoDB
- [ ] Filter by Category, by Month, and by both together, then click `Clear`
- [ ] Verify invalid form submissions show inline error messages

## Known Limitations

- **Single user only:** no login, accounts, or authentication.
- **No extra features by design:** no charts, budgets, recurring expenses, or CSV export.
- **Fixed currency:** formatted as INR (`₹`) using `en-IN`.
- **Development proxy:** `client/vite.config.js` proxies `/api` to `http://127.0.0.1:5000` during `npm run dev`. If `client/dist/` is served separately, set `VITE_API_URL` to your backend URL.
- **Mongoose 8 driver notice:** `npm audit` flags advisories in the transitive `mongodb` driver under `mongoose@8.x` affecting SRV/OIDC/timeout features not used by local `127.0.0.1` connections.

## AI Tools Used

- **Google Antigravity** — used for initial project scaffolding, backend/frontend code, CSS styling, build/validation checks, and documentation structure.
- **CodeZero / Code0 VS Code Extension (`frigga.code0`)** — used inside VS Code (with OpenRouter free model) to understand, review, and verify parts of the project.

### Code0 (CodeZero) Activity Log

| # | Activity | How Code0 Helped | What I Independently Verified | Final Outcome |
|---|----------|------------------|-------------------------------|---------------|
| 1 | **Application understanding** (`CodeZero: Chat`) | Traced the full "Add Expense" flow across `client/src/App.jsx` (`handleSubmit` line 170, `validateForm` line 175, `POST /api/expenses` line 185, button lines 401–403), `server/routes/expenses.js` (`router.post` line 116, `validateExpenseBody` lines 118–124, `Expense.create(data)` line 126), `server/models/Expense.js` (lines 23–59), and `server/server.js` (line 86). | Checked every cited file and line number in VS Code; confirmed they matched the real code, and noted two extra links Code0 skipped: `client/vite.config.js` proxies `/api` to `http://127.0.0.1:5000`, and `App.jsx` calls `await loadExpenses()` (line 204) to refresh the list and totals after saving. | Verified the complete frontend-to-MongoDB request path without editing any files. |
| 2 | **API, validation & security review** (`Bug Hunter` & `Security Reviewer`) | *[Paste what Code0 reported for `routes/expenses.js`, `server.js`, and `.gitignore`]* | *[Write what you personally checked, e.g., tested invalid inputs and confirmed `git status` ignores `.env`]* | *[Write the final result, e.g., no issues found / fixed X]* |
| 3 | **Database integration & month filter check** (`CodeZero: Chat`) | *[Paste what Code0 explained about `MONGO_URI`, `date` storage, and month filtering edge cases]* | *[Write what you checked on your PC with local MongoDB, e.g., `/api/health` and Month filter]* | *[Write the final result]* |
````
