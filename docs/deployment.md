# Deployment Guide — UPI Scam Shield

Because UPI Scam Shield uses a decoupled **React (Vite)** frontend and a **Next.js + Python ML** backend, deploy them as two services:

## 1. Frontend (`frontend/` on Vercel or Netlify)
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **Environment Variable:**
  * `VITE_API_BASE_URL=https://your-backend-domain.example.com`
* `frontend/vercel.json` is included for clean SPA routing.

## 2. Backend (`backend/` + `ml/` on Render / Railway / Docker)
Because `backend/lib/analyzer/ml/classifier.ts` invokes `python ml/src/predict.py --stdin`, deploy `backend/` and `ml/` together on a host with **Node.js 22+** and **Python 3.11+** (or set `ENABLE_LOCAL_ML=false` if deploying on Node-only serverless).
* **Install:**
  ```bash
  cd backend && npm install
  pip install -r ../ml/requirements.txt
  ```
* **Build & Start:**
  ```bash
  cd backend && npm run build && npm run start
  ```
* **Environment Variables:**
  * `ALLOWED_ORIGIN=https://your-frontend-domain.example.com`
  * `ENABLE_LOCAL_ML=true`
  * `LLM_PROVIDER=gemini` (or `none`)
  * `GEMINI_API_KEY=...` (optional)
