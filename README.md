# 🌿 SustainLife

A gamified AI-powered sustainability platform that rewards students for healthy and eco-friendly habits. Users log meals for AI nutrition insights and earn EcoCoins for sustainable actions. Coins can be used to rescue surplus food at low prices, reduce waste, and redeem real-world rewards.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A [Groq API key](https://console.groq.com) (free tier available)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📦 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Vite + Express) |
| `npm run build` | Build frontend for production |
| `npm start` | Run production server |
| `npm run lint` | TypeScript type check |

---

## 🔧 API Reference

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get user stats + today's habit data |
| GET | `/api/health` | Health check (DB connectivity) |

### Habits (earn EcoCoins)
| Method | Endpoint | Body | Coins |
|--------|----------|------|-------|
| POST | `/api/analyze-meal` | `{ meal: string }` | +15 (once/day) |
| PATCH | `/api/habit/mood` | — | +10 (once/day) |
| PATCH | `/api/habit/water` | `{ glasses: number }` | +5/glass up to 8 |
| PATCH | `/api/habit/cards` | — | +20 (first 3/day) |

### Quiz
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quiz/status` | Check if today's quiz is done |
| GET | `/api/quiz/daily` | Get 5 daily questions |
| POST | `/api/quiz/submit` | `{ answers: [{questionId, selectedIndex}] }` |

### Marketplace
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vendor/foods` | List all food listings |
| POST | `/api/vendor/food` | Create food listing |
| DELETE | `/api/vendor/food/:id` | Remove listing |
| POST | `/api/marketplace/purchase` | `{ foodId, voucherCode? }` |
| GET | `/api/history` | Purchase history |

### Vouchers & Vendor
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/vouchers` | Register a voucher `{ code, amount }` |
| GET | `/api/vendor/stats` | Vendor eco_coins balance |
| POST | `/api/streak/update` | Recalculate user streak |

---

## 🏅 SDG Unlocks

| SDG | Trigger |
|-----|---------|
| SDG 3 — Good Health | Log a meal |
| SDG 4 — Quality Education | Score ≥ 3 on daily quiz |
| SDG 5 — Gender Equality | Read 3 eco-cards |
| SDG 6 — Clean Water | Drink 8 glasses of water |

---

## 🐛 Bugs Fixed (v1.0.0)

| # | File | Issue | Fix |
|---|------|-------|-----|
| 1 | `server.ts` | Meal logging awarded coins on every re-analysis | Now awards +15 coins once per day only |
| 2 | `server.ts` | Mood logging awarded coins every PATCH call | Now idempotent — coins awarded once per day |
| 3 | `server.ts` | Cards awarded unlimited coins per day | Capped at first 3 card reads per day |
| 4 | `server.ts` | Water intake endpoint was completely missing | Added `PATCH /api/habit/water` with SDG 6 unlock |
| 5 | `server.ts` | Streak never updated | Added `updateStreak()` with yesterday-check logic + `/api/streak/update` |
| 6 | `server.ts` | Quiz `correct_index` leaked to client | Removed from response — prevents answer cheating |
| 7 | `server.ts` | Marketplace purchase had no transaction | Wrapped in SQLite transaction — prevents partial state |
| 8 | `server.ts` | Purchase never deducted user's EcoCoins | Added `deductCoins()` with balance check; voucher covers partial cost |
| 9 | `server.ts` | DELETE `/api/vendor/food/:id` — no ID validation | Validates ID is integer; returns 404 if not found |
| 10 | `server.ts` | Voucher `code` not normalized | Trimmed and uppercased on create and lookup |
| 11 | `server.ts` | No SPA fallback in production | Added `app.get("*", ...)` for `dist/index.html` |
| 12 | `server.ts` | No graceful shutdown | Added `SIGINT`/`SIGTERM` handlers to close DB |
| 13 | `server.ts` | Groq response not validated | Added parse guard + value clamping |
| 14 | `vite_config.ts` | File named incorrectly (Vite expects `vite.config.ts`) | Renamed to `vite.config.ts` |
| 15 | `vite.config.ts` | No API proxy in dev mode | Added `/api` proxy to `localhost:3000` |
| 16 | `package.json` | `name` was `react-example`, unused deps (`@google/genai`, `mongoose`) | Fixed name, removed dead dependencies |
| 17 | `package.json` | Missing `@types/better-sqlite3`, `@types/cors` | Added missing dev type packages |

---

## 🗂️ Project Structure

```
sustainlife/
├── db.ts              # SQLite schema, seed data, helpers
├── server.ts          # Express API server
├── vite.config.ts     # Vite bundler config
├── tsconfig.json      # TypeScript config
├── package.json       # Dependencies & scripts
├── index.html         # SPA entry point
├── sustainlife.db     # SQLite database (auto-created)
├── .env.example       # Environment variable template
└── src/               # React frontend (your components)
```
