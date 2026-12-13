# UPI Scam Shield

A mobile-first multilingual awareness and scam-message assessment platform for Indian digital-payment users, supporting **English**, **Hindi (`हिंदी`)**, **Marathi (`मराठी`)**, and **Hinglish** inputs.

## Architecture

- **`frontend/`** — Standalone **React 19 + Vite + Tailwind CSS v4** UI (`http://localhost:5180`)
- **`backend/`** — **Next.js 16** API service (`http://localhost:4001`) combining:
  - Deterministic rule-based detection engine (`lib/analyzer/rules/`)
  - Local Phase 4 TF-IDF + Logistic Regression baseline (`lib/analyzer/ml/classifier.ts` → `ml/src/predict.py`)
  - Conservative sensitive-data masking (`lib/analyzer/masking.ts`)
  - Optional configurable Gemini LLM provider (`lib/analyzer/providers/gemini.ts`)
  - Conservative 3-way decision merger & localized `en`/`hi`/`mr` templates (`lib/analyzer/merge.ts`, `lib/analyzer/i18n/resultTemplates.ts`)
  - Rate limiting & metadata-only feedback (`POST /api/feedback`)
- **`ml/`** — Python dataset engineering (Phase 3) and `scikit-learn` TF-IDF + Logistic Regression baseline (Phase 4)

## Running Locally

Open two terminals:

**1. Start the Next.js backend API (`http://localhost:4001`):**
```bash
cd backend
npm install
npm run dev
```

**2. Start the React frontend (`http://localhost:5180`):**
```bash
cd frontend
npm install
npm run dev
```

Vite automatically proxies `/api/*` requests to `http://localhost:4001`.

## Testing & Verification

- **Backend (`backend/`):** `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`
- **Frontend (`frontend/`):** `npm run lint`, `npm run build`
- **ML (`ml/`):** `pytest ml/tests -v`

## Safety & Limitations

- **Educational tool only:** UPI Scam Shield provides awareness guidance, not a guarantee. If unsure, do not click, pay, or share sensitive information. Verify through official bank channels.
- **ML baseline scope:** The Phase 4 TF-IDF + Logistic Regression model was evaluated primarily on English real-world SMS data (`99.5%` English); Hindi, Marathi, and Hinglish real-world coverage remains limited.
- **Privacy:** Do not paste OTPs, UPI PINs, passwords, or bank/card details. Raw submitted messages are never logged or stored.
- **Emergency reporting:** If you suspect financial cyber fraud in India, contact your bank immediately, call **1930**, and report at [https://cybercrime.gov.in/](https://cybercrime.gov.in/).
