# PerfumeHub Backend (Node.js + Express + MongoDB)

Complete REST API backend with database integration for **PerfumeHub**, built according to the Semester Project Proposal and Deliverable 2 Design Document (Air University, Full Stack Web Development CS-301L).

## Team Members
- **Muhammad Hassan (241933)** — Backend, Database, Payments, Testing & DevOps
- **Muhammad Shahzaib Qamar (243454)** — Frontend (React), UI/UX (Figma), Maps/Stripe Client & QA
- **Instructor:** Hafiz Ubaid Ullah Khan

## Tech Stack
- **Runtime & Framework:** Node.js + Express.js
- **Database:** MongoDB + Mongoose ODM (with `mongodb-memory-server` support for zero-config testing)
- **Authentication & Security:** JWT (with token-version revocation on logout), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `zod` validation
- **Payments & Media:** Stripe (`PaymentIntent` + idempotent webhook verification), Cloudinary (`multer` upload)

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your `MONGODB_URI` (local MongoDB or MongoDB Atlas `mongodb+srv://...`):
   ```bash
   cp .env.example .env
   ```
   *(For quick local testing without installing MongoDB locally, set `USE_IN_MEMORY_DB=true` in `.env`.)*
3. Seed sample data (Admin, Customer, Categories, Perfumes, Coupon `WELCOME10`):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Run automated integration tests:
   ```bash
   npm test
   ```

## API Endpoints Overview
- `GET /api/health` — Service & database connection health check
- `POST /api/auth/register`, `/login`, `/logout`
- `GET/PATCH/DELETE /api/users/me` | Admin: `GET /api/users`, `PATCH /api/users/:id`
- `GET/POST/PATCH/DELETE /api/categories`
- `GET/POST/PATCH/DELETE /api/products`, `PATCH /api/products/:id/stock`
- `POST/PUT/DELETE /api/products/:id/images`
- `GET/POST/PATCH/DELETE /api/cart`
- `GET/POST/PATCH/DELETE /api/wishlist`
- `GET/POST/PATCH/DELETE /api/addresses` (stores Google Maps `latitude` & `longitude`)
- `POST /api/coupons/validate` | Admin: `GET/POST/PATCH/DELETE /api/coupons`
- `POST /api/orders/checkout-summary`, `POST /api/orders`, `GET /api/orders/my`, `POST /api/orders/:id/cancel` | Admin: `GET /api/orders/all`, `PATCH /api/orders/:id/status`
- `POST /api/payments/create-intent`, `POST /api/payments/webhook`, `POST /api/payments/confirm-dev`
- `GET/POST /api/products/:productId/reviews`, `PATCH/DELETE /api/reviews/:id`
- `GET /api/admin/stats` — Paid revenue, order counts, low-stock products, recent orders

## Deliverables Included
- `JIRA_TASK_BREAKDOWN.md` — Full project task division across Sprints 1–6
- `jira-import.csv` — Ready-to-import CSV for Jira
- `PerfumeHub_Postman_Collection.json` — Import into Postman to test all endpoints
