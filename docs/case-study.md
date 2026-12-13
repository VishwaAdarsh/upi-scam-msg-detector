# Case Study — UPI Scam Shield

## Problem
Many Indian digital-payment users—especially parents, shopkeepers, and first-time UPI users—receive deceptive SMS or WhatsApp messages creating urgency (fake KYC blocks, electricity disconnection threats, or *"approve this collect request / enter your UPI PIN to receive money"*). Existing security warnings are often written in English cybersecurity jargon.

## Solution & Design Choices
* **Paste-and-Explain Workflow:** Users paste suspicious text, choose **English**, **Hindi (`हिंदी`)**, or **Marathi (`मराठी`)**, and receive a cautious verdict, risk level, plain-language reasons, and `1930` / `cybercrime.gov.in` reporting guidance.
* **Safety-First Framing:** Never displays `"Safe"` or uncalibrated fraud percentages; uses `"No strong scam indicators found"` and `"Not Sure — Be Careful"`.
* **Privacy-by-Design:** Warns users not to paste OTPs/PINs, masks sensitive digit sequences before any external LLM call, never fetches pasted URLs, and never stores raw messages by default.
* **Decoupled Stack:** Standalone React 19 + Vite + Tailwind CSS v4 frontend (`frontend/`) backed by a Next.js 16 API (`backend/`) and a Scikit-learn TF-IDF + Logistic Regression baseline (`ml/`).

## Measured Outcomes (Held-Out Real-World Test Set: `2,837` Messages)
Evaluated via leak-free `GroupShuffleSplit` (`0` synthetic rows, `0` duplicate-group overlap; `99.9%` English):
* **Phase 2 Deterministic Rules:** Accuracy `0.9154`, Scam Precision `0.8736`, Scam Recall `0.7723`, F1 `0.8198`
* **Phase 4 ML Baseline (`TF-IDF + LogisticRegression`, `t=0.45`):** Accuracy `0.9968`, Scam Precision `0.9957`, Scam Recall `0.9915`, F1 `0.9936`
* **Phase 5 Conservative Hybrid (`Rules OR ML >= 0.70`):** Accuracy `0.9690`, Scam Precision `0.8963`, Scam Recall `0.9901`, F1 `0.9409`

## Limitations & Next Steps
* Non-English real-world test coverage (`hi: 2`, `hinglish: 1`, `mr: 0`) is insufficient for statistical claims in Hindi/Marathi.
* Next steps: native-speaker template review, 10–20 person usability pilot, and consented Hindi/Marathi real-world message collection.
