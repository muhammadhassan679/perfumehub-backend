# PerfumeHub — Docker Deployment on Railway (No Vercel)

This project uses a **single multi-stage Docker container** deployed directly on **Railway** to serve both:
- **React Frontend (Vite Production Build):** `client/dist/` served as static files at `/`
- **Node.js + Express REST API:** `/api/*` (with health check at `/api/health`)
- **Database:** MongoDB (Railway MongoDB service or MongoDB Atlas via `MONGODB_URI`)

---

## 1. Deployment Configuration Files Added

| File | Purpose |
|---|---|
| `Dockerfile` | Multi-stage build: Stage 1 builds the React app (`client/dist`), Stage 2 runs Express in production with `npm ci --omit=dev` and a `/api/health` healthcheck. |
| `.dockerignore` | Excludes `node_modules`, `.git`, `.env`, archives, and dev folders for a smaller, faster image. |
| `railway.json` | Configures Railway to build using `DOCKERFILE`, run `node src/server.js`, check `/api/health`, and restart on failure. |
| `docker-compose.yml` | Runs both `app` and `mongo:7` locally via `docker compose up --build` for offline verification. |
| `src/app.js` | Serves `client/dist` and forwards non-`/api` routes to `index.html` for React Router SPA support. |

---

## 2. Step-by-Step Railway Deployment

1. **Push the latest code to GitHub** (`muhammadhassan679/perfumehub-backend`):
   ```powershell
   git push origin main
   ```
2. **Create a Railway Project:**
   - Go to https://railway.com → **New Project** → **Deploy from GitHub repo** → select `perfumehub-backend`.
   - Railway automatically detects `railway.json` and `Dockerfile` and builds the container.
3. **Add MongoDB on Railway:**
   - Inside the same Railway project, click **+ New** → **Database** → **Add MongoDB** (or paste your MongoDB Atlas connection string).
4. **Set Environment Variables** (Service → **Variables**):
   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` (Railway automatically injects `PORT` at runtime) |
   | `MONGODB_URI` | `${{MongoDB.MONGO_URL}}` (or your Atlas `mongodb+srv://...` URI) |
   | `USE_IN_MEMORY_DB` | `false` |
   | `JWT_SECRET` | `<a-long-random-secret>` |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_URL` | `https://<your-railway-domain>.up.railway.app` |
   | `STRIPE_SECRET_KEY` | Optional (`sk_test_...` for live Stripe mode) |
   | `STRIPE_WEBHOOK_SECRET` | Optional (`whsec_...`) |
   | `CLOUDINARY_CLOUD_NAME` | Optional |
   | `CLOUDINARY_API_KEY` | Optional |
   | `CLOUDINARY_API_SECRET` | Optional |
5. **Generate Public Domain:**
   - Go to **Settings** → **Networking** → **Generate Domain**.
   - Open `https://<your-domain>.up.railway.app` — both the **PerfumeHub React UI** and **API** (`/api/health`, `/api/products`) will be live on the same container.

---

## 3. Local Docker Verification

```powershell
docker compose up --build
```
- App & UI: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`
- Stop containers: `docker compose down`

---

## 4. Seeded Credentials (Auto-Created on First Boot)
- **Admin:** `admin@perfumehub.com` / `Admin@123`
- **Sample Customer:** `shahzaib@perfumehub.com` / `Customer@123`
- **Coupon:** `WELCOME10` (10% off, min spend \$50)
