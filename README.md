# TaskTracker

A single-user task tracking app across three time horizons: **Semester**, **Weekly**, and **Daily**.

Built with **Node.js + Express + MongoDB + EJS + Tailwind CSS**.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) connection string

---

## Quick Start

### 1. Create the project folder and navigate into it

```bash
mkdir tasktracker
cd tasktracker
```

### 2. Copy all project files into the folder

Your folder structure should look like:

```
tasktracker/
├── models/
│   ├── Task.js
│   ├── Completion.js
│   └── Settings.js
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── index.ejs
│   ├── weekly.ejs
│   ├── daily.ejs
│   └── error.ejs
├── routes/
│   ├── index.js
│   └── api.js
├── controllers/
│   ├── homeController.js
│   ├── weeklyController.js
│   └── dailyController.js
├── utils/
│   ├── dateHelpers.js
│   └── seed.js
├── public/
├── .env
├── server.js
└── package.json
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Edit the `.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tasktracker
```

**Using MongoDB Atlas?** Replace `MONGODB_URI` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/tasktracker?retryWrites=true&w=majority
```

### 5. Start MongoDB (local only)

If running MongoDB locally, start the daemon first:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Windows
net start MongoDB
```

### 6. Run the app

**Development mode** (auto-restarts on file changes):
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 7. Open in browser

Visit: **http://localhost:3000**

The app will automatically seed default tasks and settings on first run.

---

## Features

### Semester Page (`/`)
- Progress bar showing how far through the semester you are
- Task list with checkboxes — completions persist forever (no weekly reset)
- Add / delete semester tasks

### Weekly Page (`/weekly`)
- Progress bar for current week elapsed
- Task completions reset each Monday automatically (stored per-week)
- Navigate to past weeks to review what was completed (read-only)
- Add / delete weekly tasks

### Daily Page (`/daily`)
- Progress bar for today's time elapsed (updates every minute)
- Task completions reset each midnight automatically (stored per-day)
- Navigate to past days to review completions (read-only)
- Add / delete daily tasks

---

## How Completions Work

- **No cron jobs needed.** All reset logic is date-based.
- When you check a task, a `Completion` document is created with a canonical date:
  - Semester: a fixed sentinel date (completions are permanent)
  - Weekly: the Monday of the current week
  - Daily: midnight of today
- Unchecking deletes the document.
- Navigating to a past week/day queries completions for that specific date — so past days are naturally read-only (you can't "uncheck" them; the toggle API is only called by non-disabled checkboxes).

---

## Customising Semester Dates

The semester dates are seeded automatically on first run (January 13 → May 15 of the current year). To change them, either:

1. **Edit `utils/seed.js`** before first run, or
2. **Update via MongoDB shell:**

```js
use tasktracker
db.settings.updateOne({}, { $set: {
  semesterStart: new Date("2025-08-25"),
  semesterEnd: new Date("2025-12-15")
}})
```

---

## Debugging Tips

| Issue | Fix |
|---|---|
| `MongoServerError: connect ECONNREFUSED` | MongoDB isn't running — start it (see Step 5) |
| `Cannot find module '...'` | Run `npm install` again |
| Port already in use | Change `PORT` in `.env` |
| Tasks not resetting | Check your system clock / timezone; dates are compared in UTC |
| Checkbox changes not saving | Open browser DevTools → Network tab; look for `/api/completions/toggle` errors |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Web framework | Express 4 |
| Database | MongoDB via Mongoose |
| Templating | EJS |
| Styling | Tailwind CSS (CDN) |
| Fonts | Space Mono + Rajdhani (Google Fonts) |
| Dev tooling | nodemon |

---

## Design Notes

- **Mobile-first**: On screens ≤768px, the sidebar is replaced by a bottom tab bar.
- **Neon green `#39FF14`** accent is used for all interactive elements, progress fills, and active states.
- **Scan-line overlay** adds a subtle CRT texture for a retro-futuristic feel.
- **No page reload needed** for checkbox toggles — uses `fetch()` for instant feedback.
- **Task progress bars** update live in the DOM without a page reload.
