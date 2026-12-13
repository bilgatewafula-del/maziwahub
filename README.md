# MaziwaHub - Elgon Valley Dairy Cooperative

Web system for recording milk deliveries (Node.js, Express, MySQL).
BIT 3120 Web Technologies II - Take-Away CAT, Kibabii University.

## What you need
- Node.js 18 or newer
- MySQL 8 (running on your computer) or an online MySQL database

## How to run
1. Install packages:  `npm install`
2. Copy `.env.example` to `.env` and fill in your MySQL password and a JWT_SECRET:
   `copy .env.example .env`
3. Create the tables and the 5 sample rows:  `npm run setup-db`
4. Create test users (hashed passwords):  `npm run seed-users`
5. Start the server:  `npm start`
6. Open http://localhost:3000/portal.html  (farmer portal) or http://localhost:3000/health

## Test users
| Role    | Phone      | Password    |
|---------|------------|-------------|
| Farmer F012 | 0700000111 | Farmer@123  |
| Farmer F047 | 0700000222 | Farmer@123  |
| Clerk   | 0711111111 | Clerk@123   |
| Manager | 0722222222 | Manager@123 |

## Run the tests
`npm test`

## Main routes
| Method | URL | Who |
|--------|-----|-----|
| GET | /health | anyone |
| POST | /api/auth/register, /api/auth/login | anyone |
| GET/POST | /api/deliveries | clerk, manager |
| PATCH/DELETE | /api/deliveries/:id | clerk, manager |
| POST | /api/farmers | clerk, manager |
| GET | /api/farmers/:id/deliveries?page=1&limit=5 | own farmer, clerk, manager |
| GET | /api/reports/farmer-totals, /api/reports/centre-counts | clerk, manager |
| GET | /api/payments/:farmerId | own farmer, clerk, manager |
| POST | /api/payouts/approve | manager |
| POST | /api/centres/:id/certificates | clerk, manager |

## Online deployment
Set these variables in the hosting dashboard (never push `.env`):
PORT (host sets it), DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL, JWT_SECRET, ENABLE_CORS, CORS_ORIGIN.
Build command: `npm install`  Start command: `npm start`
Then run `npm run setup-db` and `npm run seed-users` once against the online database.
