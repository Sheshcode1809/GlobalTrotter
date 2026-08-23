# 🚀 Vercel Deployment Guide for GlobalTrotter

This guide walks you through deploying the **GlobalTrotter** fullstack application to **Vercel**.

---

## 📋 Prerequisites & Setup

### 1. Database Setup (Cloud PostgreSQL)
Vercel Serverless Functions require a cloud-hosted PostgreSQL database. You can create a **free PostgreSQL database** in ~1 minute on any of these platforms:
- **[Neon Postgres](https://neon.tech)** (Recommended — 1-click serverless Postgres)
- **[Supabase](https://supabase.com)** (Free PostgreSQL + Auth/Storage)
- **[Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)** (Native Vercel integration)

Copy your connection string (e.g. `postgres://user:password@ep-xyz.neon.tech/neondb?sslmode=require`).

---

## 🛠️ Deployment Methods

### Method 1: Deploying via Vercel CLI (Recommended)

1. Open your terminal in the root `GlobalTrotter` folder:
   ```bash
   npx vercel login
   ```
2. Run the deployment command:
   ```bash
   npx vercel
   ```
3. Follow the CLI prompts:
   - **Set up and deploy?** `Y`
   - **Which scope?** (Select your personal or team account)
   - **Link to existing project?** `N`
   - **Project name:** `globaltrotter` (or preferred name)
   - **In which directory is your code located?** `./`
4. Set Environment Variables in Vercel:
   ```bash
   npx vercel env add DATABASE_URL
   # Enter your PostgreSQL URI (e.g. postgresql://user:pass@ep-xyz.neon.tech/neondb)
   
   npx vercel env add SECRET_KEY
   # Enter a secure random string (e.g. 64-char hex string)
   ```
5. Deploy to Production:
   ```bash
   npx vercel --prod
   ```

---

### Method 2: Deploying via Vercel Web Dashboard (GitHub Integration)

1. Push your changes to your GitHub repository:
   ```bash
   git add .
   git commit -m "Configure project for Vercel deployment"
   git push origin main
   ```
2. Log in to [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New..."** -> **"Project"**.
3. Import the `GlobalTrotter` repository.
4. Configure Project Settings:
   - **Framework Preset**: `Other` (or select `Vite` for Frontend)
   - **Root Directory**: `./`
5. Expand **Environment Variables** and add:
   - `DATABASE_URL`: `postgresql://user:pass@ep-xyz.neon.tech/neondb?sslmode=require`
   - `SECRET_KEY`: `your-super-secret-production-key`
   - `ALLOWED_ORIGINS`: `["https://your-app.vercel.app"]`
6. Click **Deploy**.

---

## 🌐 Verifying Your Deployment

Once deployed, Vercel will provide your live URL (e.g. `https://globaltrotter.vercel.app`):
- **Frontend SPA**: `https://globaltrotter.vercel.app`
- **Backend Health Check**: `https://globaltrotter.vercel.app/health`
- **Interactive API Docs (Swagger UI)**: `https://globaltrotter.vercel.app/docs`
- **ReDoc API Documentation**: `https://globaltrotter.vercel.app/redoc`

---

## 📁 Configured Files Summary

| File Path | Description |
|---|---|
| [`vercel.json`](file:///s:/Projects/newcode/GlobalTrotter/vercel.json) | Root fullstack orchestration for routing API & SPA requests |
| [`api/index.py`](file:///s:/Projects/newcode/GlobalTrotter/api/index.py) | Python serverless entry point for FastAPI backend |
| [`requirements.txt`](file:///s:/Projects/newcode/GlobalTrotter/requirements.txt) | Root Python dependencies for Vercel build process |
| [`Frontend/vercel.json`](file:///s:/Projects/newcode/GlobalTrotter/Frontend/vercel.json) | Clean SPA rewrites for standalone frontend deployment |
| [`Backend/app/config.py`](file:///s:/Projects/newcode/GlobalTrotter/Backend/app/config.py) | Fixed `DATABASE_URL` validator to support Cloud PostgreSQL |
| [`Backend/app/main.py`](file:///s:/Projects/newcode/GlobalTrotter/Backend/app/main.py) | Read-only serverless filesystem safety wrappers |
