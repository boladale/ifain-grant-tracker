# IFAIN Grant Management & Tracking System

A full-stack web application for managing IFAIN's grant pipeline — from opportunity identification through to submission, award management, and outcome reporting.

Built with **React** (frontend) + **Node.js / Express** (backend) + **SQLite** (database).

---

## Features

- 🔐 **JWT Authentication** with role-based access control (Admin, Grants Lead, PI, Coordinator, Finance, Viewer)
- 📋 **Grants Pipeline** — full CRUD with search, filters, and status tracking
- 📊 **Dashboard** — stats cards, upcoming deadlines, funder breakdown chart
- 📈 **Reports** — status pie chart, funder distribution, deadline calendar, full summary table
- 📝 **Activity Log** — every status change and edit is tracked per grant
- 👥 **User Management** — admin can add users and change roles
- 🌱 **Pre-seeded** with IFAIN's 12 existing grant opportunities from the tracker

---

## Project Structure

```
ifain-grant-tracker/
├── client/                  React frontend (Vite)
│   ├── src/
│   │   ├── pages/           Dashboard, Grants, GrantDetail, Reports, Users, Login
│   │   ├── components/      Sidebar, GrantModal, Helpers (badges, formatters)
│   │   ├── context/         AuthContext (JWT, user state)
│   │   ├── api.js           Axios instance with auth interceptor
│   │   ├── App.jsx          Router and layout
│   │   └── index.css        Global styles (IFAIN brand)
│   └── package.json
└── server/                  Express API
    ├── routes/
    │   ├── auth.js          Login, register, user management
    │   └── grants.js        Full CRUD + stats endpoint
    ├── middleware/
    │   └── auth.js          JWT verification, role guard
    ├── db.js                SQLite schema setup
    ├── seed.js              Default users + IFAIN grant data
    ├── index.js             Server entry point
    └── package.json
```

---

## Quick Start

### Prerequisites
- Node.js v18 or higher
- npm v8+

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ifain-grant-tracker.git
cd ifain-grant-tracker
```

### 2. Set up the server
```bash
cd server
npm install
cp .env.example .env          # Edit JWT_SECRET before deploying
mkdir -p data
npm run seed                  # Creates DB and seeds grant data
npm run dev                   # Starts API on http://localhost:5000
```

### 3. Set up the client (new terminal)
```bash
cd client
npm install
npm run dev                   # Starts React app on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## Default Login Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@ifain.org | Admin@IFAIN2026 | admin |
| grants@ifain.org | Grants@IFAIN2026 | grants_lead |
| igumbor@ifain.org | Prof@IFAIN2026 | pi |
| finance@ifain.org | Finance@IFAIN2026 | finance |
| research@ifain.org | Research@IFAIN2026 | coordinator |

> ⚠️ **Change all passwords immediately before deploying to production.**

---

## API Endpoints

### Auth
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/api/auth/login` | Public | Login → returns JWT |
| GET | `/api/auth/me` | Authenticated | Current user info |
| POST | `/api/auth/register` | Admin only | Create new user |
| GET | `/api/auth/users` | Admin only | List all users |
| PUT | `/api/auth/users/:id/role` | Admin only | Update user role |

### Grants
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/api/grants` | Authenticated | List grants (filter by status, funder, search) |
| GET | `/api/grants/stats` | Authenticated | Dashboard statistics |
| GET | `/api/grants/:id` | Authenticated | Single grant + activity log |
| POST | `/api/grants` | Write roles | Create grant |
| PUT | `/api/grants/:id` | Write roles | Update grant |
| DELETE | `/api/grants/:id` | Admin / Grants Lead | Delete grant |

---

## Role Permissions

| Role | View | Add/Edit | Delete | Users |
|------|------|----------|--------|-------|
| admin | ✅ | ✅ | ✅ | ✅ |
| grants_lead | ✅ | ✅ | ✅ | ❌ |
| pi | ✅ | ✅ | ❌ | ❌ |
| coordinator | ✅ | ✅ | ❌ | ❌ |
| finance | ✅ | ❌ | ❌ | ❌ |
| viewer | ✅ | ❌ | ❌ | ❌ |

---

## Environment Variables

**server/.env**
```
PORT=5000
JWT_SECRET=replace-this-with-a-long-random-string-in-production
CLIENT_URL=http://localhost:5173
```

---

## Deployment Notes

- **Database**: SQLite file is at `server/data/grants.db`. Back this up regularly.
- **Production build**: Run `npm run build` in `client/` and serve the `dist/` folder statically from Express, or deploy client to Vercel/Netlify and server to Railway/Render.
- **JWT_SECRET**: Must be a strong random string in production (e.g. `openssl rand -hex 32`).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, Vite |
| Backend | Node.js, Express 4 |
| Database | SQLite (via better-sqlite3) |
| Auth | JWT (jsonwebtoken), bcryptjs |

---

## Organisation

**International Foundation Against Infectious Diseases in Nigeria (IFAIN)**  
Abuja, Nigeria · [www.ifain.org](https://www.ifain.org)
