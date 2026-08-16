# TradeNova — AI Market Intelligence

A full-stack, responsive digital trading terminal for market monitoring, portfolio workflows, watchlists, alerts, transaction history, and multi-model AI chart analysis.

## Highlights

- Professional dark trading-terminal dashboard with responsive navigation
- Interactive SVG candlestick chart, portfolio visualizations, market tables, and order ticket
- AI Analysis Center with drag-and-drop chart uploads, previews, progress, and structured BUY / SELL / HOLD output
- Multi-provider vision adapters for OpenAI, Google Gemini, and Anthropic Claude
- Confidence-weighted signal aggregation with agreement and risk disclosures
- Express API, SQLite persistence, JWT sessions in HTTP-only cookies, password hashing, validation, rate limiting, security headers, and audit logs
- AES-256-GCM encryption for AI provider keys stored by administrators
- Persistent watchlists, transactions, alerts, users, prompts, and provider settings

## Development

```bash
cp .env.example .env
npm install
npm run dev
```

The web app runs on port 5173 and proxies `/api` to the API on port 8787. Both bind correctly for hosted preview environments.

To run only one service:

```bash
npm run dev:web
npm run dev:api
```

## Production

```bash
npm run build
NODE_ENV=production npm start
```

`JWT_SECRET` and `APP_ENCRYPTION_KEY` are mandatory in production. Set at least one AI provider key in the environment or connect a provider from the admin panel. Never use `VITE_`-prefixed variables for secrets because Vite exposes those values to browser code.

## API security

Provider keys are accepted by the admin-only `/api/admin/providers/:provider` route and encrypted with AES-256-GCM before SQLite storage. Keys are never returned in API responses. Uploaded chart images are validated, held in memory only, limited to 10 MB, and sent directly to configured model providers; they are not written to disk.

AI results are always shown as probabilistic analysis, not guaranteed outcomes or financial advice.
