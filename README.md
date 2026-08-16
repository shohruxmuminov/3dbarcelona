# TradeNova — AI Market Intelligence

A full-stack, responsive digital trading terminal for market monitoring, portfolio workflows, watchlists, alerts, transaction history, and multi-model AI chart analysis. The application opens directly into a persistent single-user workspace with no registration, login, or authentication flow.

## Highlights

- Professional dark trading-terminal dashboard with responsive navigation
- Interactive SVG candlestick chart, portfolio visualizations, market tables, and order ticket
- AI Analysis Center with drag-and-drop chart uploads, previews, progress, and structured BUY / SELL / HOLD output
- Multi-provider vision adapters for OpenAI, Google Gemini, and Anthropic Claude
- Confidence-weighted signal aggregation with agreement and risk disclosures
- Express API, SQLite persistence, validation, rate limiting, security headers, and audit logs
- AES-256-GCM encryption for AI provider keys stored on the server
- Persistent portfolio holdings, watchlists, transactions, alerts, prompts, and provider settings
- Direct dashboard access without authentication or account screens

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

`APP_ENCRYPTION_KEY` is mandatory in production. Set at least one AI provider key in the environment or connect a provider from the Administration panel. Never use `VITE_`-prefixed variables for secrets because Vite exposes those values to browser code.

## API security

Provider keys are accepted by `/api/admin/providers/:provider` and encrypted with AES-256-GCM before SQLite storage. Keys are never returned in API responses. Uploaded chart images are validated, held in memory only, limited to 10 MB, and sent directly to configured model providers; they are not written to disk.

Authentication has intentionally been removed. The application uses one shared workspace, so production deployments should restrict access at the network, VPN, reverse-proxy, or hosting-platform level—especially access to `/api/admin/*` routes.

AI results are always shown as probabilistic analysis, not guaranteed outcomes or financial advice.
