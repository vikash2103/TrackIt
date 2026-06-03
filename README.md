# TrackIt — Smart Expense Tracker PWA

> IA730001 Advanced Application Development — Assessment Project  
> **Student:** Vikash Kumar | **ID:** 1000122634

## Overview

TrackIt is a full-stack Progressive Web Application for tracking personal expenses, setting monthly budgets, and viewing spending analytics. Built with React + Vite (frontend) and Node.js + Express (backend), with MongoDB as the database.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, vite-plugin-pwa, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT, Google OAuth 2.0 |
| Push | Web Push API (web-push, VAPID) |
| Logging | Winston |
| Testing | Vitest (frontend), Jest (backend) |
| Patterns | MVC, Repository, Observer, Singleton |

## How to Run

### Backend
```bash
cd backend
npm install
npm run generate-vapid   # copy keys to backend/.env
npm run dev              # http://localhost:5000
```

### Frontend
```bash
npm install
npm run dev              # http://localhost:5173
```

## API — Quick Reference

- `POST /api/auth/register` — `{"name","email","password"}`
- `POST /api/auth/login` — returns JWT
- `GET  /api/expenses` — list (JWT required)
- `POST /api/expenses` — `{"amount","category","date","description"}`
- `PUT  /api/expenses/:id` — update
- `DELETE /api/expenses/:id` — delete
- `GET  /api/expenses/summary?month=5&year=2026` — analytics
- `GET  /api/budgets` — budget + breakdown
- `POST /api/budgets` — `{"month","year","categoryLimits":{"food":200,...}}`
- `POST /api/notifications/send` — `{"title","body"}` (test push)

## Tests
```bash
npm test              # frontend Vitest
cd backend && npm test  # backend Jest
```

## Design Patterns
- **MVC** — controllers/models/routes
- **Repository** — src/services/ abstracts API
- **Observer** — push notifications on budget threshold
- **Singleton** — MongoDB connection

## GitHub
https://github.com/vikash-1000122634/trackit

---
*Student: Vikash Kumar | ID: 1000122634 | IA730001 Advanced Application Development*

---

<!-- original vite readme below -->

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
