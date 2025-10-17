# Siri Accounting Bot
Voice-controlled finance tracker integrated with Siri and Google Sheets.
Record expenses and incomes via Siri → ChatGPT → JSON → Node.js backend → Google Sheets.

## Quick start
1) `cp .env.example .env` e imposta `WEBHOOK_SECRET`, `GOOGLE_SHEETS_ID`.
2) Metti `gsa-key.json` nella root e condividi lo Sheet con l'email del Service Account.
3) `npm i && npm run dev`
4) `curl http://localhost:8080/health` → ok
5) POST /siri con header `x-secret`.

Vedi la conversazione per README completo e prompt Siri.
