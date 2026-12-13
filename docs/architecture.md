# System Architecture — UPI Scam Shield

## 1. High-Level Request Flow

```mermaid
flowchart TD
    UI["React 19 + Vite Frontend (frontend/)"] -->|"POST /api/analyze { message, language }"| API["Next.js 16 API Route (backend/app/api/analyze)"]
    API --> RL["Per-IP Rate Limiter & Input Sanitizer"]
    RL --> RULES["Deterministic Rule Engine (6 UPI Categories)"]
    RL --> ML["Local ML Baseline (TF-IDF + Logistic Regression)"]
    RL --> MASK["Conservative PII Masking (OTP/PIN/Phone/UPI)"]
    MASK -->|"Optional (when GEMINI_API_KEY set)"| LLM["Gemini API Adapter (Prompt-Injection Delimited)"]
    RULES --> MERGE["Conservative 3-Way Decision Merger"]
    ML --> MERGE
    LLM --> MERGE
    MERGE --> I18N["Localized Templates (en / hi / mr)"]
    I18N --> UI
    UI -->|"Optional metadata-only"| FB["POST /api/feedback { helpful, language }"]
```

## 2. API Contracts

### `POST /api/analyze`
* **Request:**
  ```json
  {
    "message": "string (1..5000 chars)",
    "language": "en | hi | mr"
  }
  ```
* **Response (`200 OK`):**
  ```json
  {
    "status": "completed | rules_only | unavailable",
    "verdict": "scam | suspicious | ok | unsure",
    "risk": "high | medium | low",
    "categories": ["COLLECT_REQUEST | FAKE_KYC | FAKE_CUSTOMER_SUPPORT | PRIZE_CASHBACK | FAKE_JOB_TASK | BILL_THREAT"],
    "redFlags": ["string"],
    "matchedRules": ["string"],
    "explanation": ["string"],
    "nextSteps": ["string"],
    "language": "en | hi | mr",
    "disclaimer": "string",
    "analysisSource": "rules | rules+ml | hybrid"
  }
  ```

### `POST /api/feedback`
* **Request:** `{ "helpful": true, "language": "en | hi | mr" }`
* **Privacy:** Never accepts or retains raw message text.
