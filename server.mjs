import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";
import pino from "pino";
import pinoHttp from "pino-http";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 8787);
const logger = pino({ level: process.env.LOG_LEVEL || "info", redact: ["req.headers.authorization", "req.headers.cookie", "apiKey", "key"] });

const dataDir = path.join(__dirname, "data");
mkdirSync(dataDir, { recursive: true });
const db = new Database(process.env.DATABASE_PATH || path.join(dataDir, "tradenova.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  plan TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS assets (
  symbol TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  instrument_type TEXT NOT NULL,
  quote_currency TEXT NOT NULL DEFAULT 'USD',
  enabled INTEGER NOT NULL DEFAULT 1,
  config TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS holdings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  quantity REAL NOT NULL DEFAULT 0,
  average_cost REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, symbol),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS watchlists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, symbol),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL,
  quantity REAL NOT NULL,
  price REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  condition TEXT NOT NULL,
  threshold REAL NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ai_providers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT UNIQUE NOT NULL,
  model TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 50,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS market_providers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  base_url TEXT NOT NULL,
  encrypted_key TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  renews_at TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ai_prompts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  prompt TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);

const defaultPrompt = `You are a cautious institutional market analyst. Analyze the supplied market context and optional trading chart image. Identify candlestick patterns, support and resistance, trend, chart patterns, visible indicators, market structure, breakout or reversal signals, and risk areas. Never claim certainty or guaranteed profit. Return ONLY valid JSON with this exact shape: {"signal":"BUY|SELL|HOLD","confidence":0-100,"summary":"string","entryZone":"string","targets":["string"],"stopLoss":"string","timeframe":"string","risks":["string"],"indicators":[{"name":"string","value":"string","state":"string"}]}. Confidence must reflect uncertainty and risks.`;
db.prepare("INSERT OR IGNORE INTO ai_prompts(name,prompt) VALUES(?,?)").run("default-market-analysis", defaultPrompt);
for (const asset of [
  ["BTC", "Bitcoin", "crypto"], ["ETH", "Ethereum", "crypto"], ["SOL", "Solana", "crypto"],
  ["BNB", "BNB", "crypto"], ["AAPL", "Apple Inc.", "stock"], ["EUR/USD", "Euro / U.S. Dollar", "forex"],
]) db.prepare("INSERT OR IGNORE INTO assets(symbol,name,instrument_type) VALUES(?,?,?)").run(...asset);
db.prepare("INSERT OR IGNORE INTO platform_settings(key,value) VALUES(?,?)").run("risk_profile", "balanced");
db.prepare("INSERT OR IGNORE INTO platform_settings(key,value) VALUES(?,?)").run("aggregation_strategy", "confidence_weighted_consensus");

// Seed a local demo account only outside production. The password can be replaced via the normal profile flow.
if (!isProduction) {
  const demoHash = bcrypt.hashSync("TradeNovaDemo!2026", 12);
  db.prepare("INSERT OR IGNORE INTO users(email,password_hash,name,role,plan) VALUES(?,?,?,?,?)").run("alex@tradenova.app", demoHash, "Alex Stone", "admin", "pro");
  const demoUser = db.prepare("SELECT id FROM users WHERE email = ?").get("alex@tradenova.app");
  for (const symbol of ["BTC", "ETH", "SOL", "BNB"]) db.prepare("INSERT OR IGNORE INTO watchlists(user_id,symbol) VALUES(?,?)").run(demoUser.id, symbol);
  for (const holding of [["BTC", 0.84, 52100], ["ETH", 8.2, 2840], ["SOL", 92, 118], ["AAPL", 34, 188]]) db.prepare("INSERT OR IGNORE INTO holdings(user_id,symbol,quantity,average_cost) VALUES(?,?,?,?)").run(demoUser.id, ...holding);
  db.prepare("INSERT OR IGNORE INTO subscriptions(user_id,plan,status) VALUES(?,?,?)").run(demoUser.id, "pro", "active");
}

function encryptionKey() {
  const secret = process.env.APP_ENCRYPTION_KEY;
  if (!secret && isProduction) throw new Error("APP_ENCRYPTION_KEY is required in production");
  return createHash("sha256").update(secret || "local-development-key-change-before-production").digest();
}
function encrypt(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}
function decrypt(value) {
  const raw = Buffer.from(value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.APP_ORIGIN ? process.env.APP_ORIGIN.split(",") : isProduction ? false : true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(pinoHttp({ logger }));

const apiLimiter = rateLimit({ windowMs: 60_000, limit: 180, standardHeaders: "draft-7", legacyHeaders: false });
const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 15, standardHeaders: "draft-7", legacyHeaders: false });
const aiLimiter = rateLimit({ windowMs: 60_000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "AI analysis rate limit reached. Please try again shortly." } });
app.use("/api", apiLimiter);

const JWT_SECRET = process.env.JWT_SECRET || (isProduction ? "" : "local-jwt-secret-change-before-production");
if (!JWT_SECRET) throw new Error("JWT_SECRET is required in production");
function signSession(user) { return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d", issuer: "tradenova" }); }
function setSession(res, token) { res.cookie("tn_session", token, { httpOnly: true, secure: isProduction, sameSite: "lax", maxAge: 7 * 86400000, path: "/" }); }
function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = req.cookies.tn_session || (header?.startsWith("Bearer ") ? header.slice(7) : null);
    if (!token) return res.status(401).json({ error: "Authentication required" });
    req.user = jwt.verify(token, JWT_SECRET, { issuer: "tradenova" });
    next();
  } catch { res.status(401).json({ error: "Invalid or expired session" }); }
}
function optionalAuth(req, _res, next) {
  try { const token = req.cookies.tn_session; if (token) req.user = jwt.verify(token, JWT_SECRET, { issuer: "tradenova" }); } catch { /* anonymous demo */ }
  next();
}
function adminOnly(req, res, next) { if (req.user?.role !== "admin") return res.status(403).json({ error: "Admin access required" }); next(); }

const credentialsSchema = z.object({ email: z.string().email().max(254), password: z.string().min(10).max(128), name: z.string().trim().min(2).max(80).optional() });
app.post("/api/auth/register", authLimiter, async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success || !parsed.data.name) return res.status(400).json({ error: "Valid name, email, and a 10+ character password are required" });
  try {
    const hash = await bcrypt.hash(parsed.data.password, 12);
    const result = db.prepare("INSERT INTO users(email,password_hash,name) VALUES(?,?,?)").run(parsed.data.email.toLowerCase(), hash, parsed.data.name);
    const user = { id: Number(result.lastInsertRowid), name: parsed.data.name, email: parsed.data.email.toLowerCase(), role: "user", plan: "free" };
    setSession(res, signSession(user)); res.status(201).json({ user });
  } catch (error) { if (String(error).includes("UNIQUE")) return res.status(409).json({ error: "An account with this email already exists" }); throw error; }
});
app.post("/api/auth/login", authLimiter, async (req, res) => {
  const parsed = credentialsSchema.omit({ name: true }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid credentials" });
  const user = db.prepare("SELECT id,email,name,role,plan,password_hash FROM users WHERE email = ?").get(parsed.data.email.toLowerCase());
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) return res.status(401).json({ error: "Invalid credentials" });
  setSession(res, signSession(user));
  const { password_hash: _passwordHash, ...safeUser } = user;
  res.json({ user: safeUser });
});
app.post("/api/auth/logout", (_req, res) => { res.clearCookie("tn_session", { path: "/" }); res.status(204).end(); });
app.get("/api/auth/me", authenticate, (req, res) => { const user = db.prepare("SELECT id,email,name,role,plan,created_at FROM users WHERE id = ?").get(req.user.sub); res.json({ user }); });
app.patch("/api/profile", authenticate, (req, res) => {
  const parsed = z.object({ name: z.string().trim().min(2).max(80) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid profile" });
  db.prepare("UPDATE users SET name=? WHERE id=?").run(parsed.data.name, req.user.sub);
  res.json({ user: db.prepare("SELECT id,email,name,role,plan,created_at FROM users WHERE id=?").get(req.user.sub) });
});

const marketFallback = [
  { symbol: "BTC", name: "Bitcoin", price: 67428.31, change: 2.41 }, { symbol: "ETH", name: "Ethereum", price: 3542.18, change: 1.86 },
  { symbol: "SOL", name: "Solana", price: 148.62, change: -0.74 }, { symbol: "BNB", name: "BNB", price: 603.45, change: 0.92 },
];
app.get("/api/market/quotes", async (_req, res) => {
  // Integrate any normalized market provider through MARKET_DATA_API_URL and MARKET_DATA_API_KEY.
  if (process.env.MARKET_DATA_API_URL) {
    try {
      const response = await fetch(process.env.MARKET_DATA_API_URL, { headers: process.env.MARKET_DATA_API_KEY ? { Authorization: `Bearer ${process.env.MARKET_DATA_API_KEY}` } : {} });
      if (response.ok) return res.json({ source: "external", data: await response.json() });
    } catch (error) { logger.warn({ err: error }, "Market provider unavailable; returning demo feed"); }
  }
  res.json({ source: "demo", delayed: true, data: marketFallback, warning: "Demo data — configure a market data provider for live quotes." });
});

app.get("/api/portfolio", authenticate, (req, res) => {
  const holdings = db.prepare("SELECT h.symbol,a.name,a.instrument_type,h.quantity,h.average_cost,h.updated_at FROM holdings h LEFT JOIN assets a ON a.symbol=h.symbol WHERE h.user_id=? ORDER BY h.updated_at DESC").all(req.user.sub);
  res.json({ holdings });
});
app.put("/api/portfolio/:symbol", authenticate, (req, res) => {
  const parsed = z.object({ quantity: z.number().min(0), averageCost: z.number().min(0) }).safeParse(req.body);
  const symbol = z.string().regex(/^[A-Z0-9/.:-]{2,20}$/).safeParse(req.params.symbol);
  if (!parsed.success || !symbol.success) return res.status(400).json({ error: "Invalid holding" });
  db.prepare(`INSERT INTO holdings(user_id,symbol,quantity,average_cost,updated_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(user_id,symbol) DO UPDATE SET quantity=excluded.quantity, average_cost=excluded.average_cost, updated_at=CURRENT_TIMESTAMP`)
    .run(req.user.sub, symbol.data, parsed.data.quantity, parsed.data.averageCost);
  res.json({ symbol: symbol.data, ...parsed.data });
});
app.get("/api/watchlist", authenticate, (req, res) => res.json({ items: db.prepare("SELECT symbol,created_at FROM watchlists WHERE user_id=? ORDER BY created_at DESC").all(req.user.sub) }));
app.post("/api/watchlist", authenticate, (req, res) => { const symbol = z.string().regex(/^[A-Z0-9/.:-]{2,20}$/).safeParse(req.body.symbol); if (!symbol.success) return res.status(400).json({ error: "Invalid symbol" }); db.prepare("INSERT OR IGNORE INTO watchlists(user_id,symbol) VALUES(?,?)").run(req.user.sub, symbol.data); res.status(201).json({ symbol: symbol.data }); });
app.delete("/api/watchlist/:symbol", authenticate, (req, res) => { db.prepare("DELETE FROM watchlists WHERE user_id=? AND symbol=?").run(req.user.sub, req.params.symbol); res.status(204).end(); });
app.get("/api/transactions", authenticate, (req, res) => res.json({ items: db.prepare("SELECT id,symbol,side,quantity,price,status,created_at FROM transactions WHERE user_id=? ORDER BY created_at DESC LIMIT 100").all(req.user.sub) }));
app.post("/api/transactions", authenticate, (req, res) => {
  const parsed = z.object({ symbol: z.string().regex(/^[A-Z0-9/.:-]{2,20}$/), side: z.enum(["buy", "sell"]), quantity: z.number().positive(), price: z.number().positive() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid order" });
  const result = db.prepare("INSERT INTO transactions(user_id,symbol,side,quantity,price) VALUES(?,?,?,?,?)").run(req.user.sub, parsed.data.symbol, parsed.data.side, parsed.data.quantity, parsed.data.price);
  db.prepare("INSERT INTO audit_log(user_id,action,metadata) VALUES(?,?,?)").run(req.user.sub, "transaction.created", JSON.stringify({ id: Number(result.lastInsertRowid), symbol: parsed.data.symbol, side: parsed.data.side }));
  res.status(201).json({ id: Number(result.lastInsertRowid), status: "completed" });
});
app.get("/api/alerts", authenticate, (req, res) => res.json({ items: db.prepare("SELECT id,symbol,condition,threshold,active,created_at FROM alerts WHERE user_id=? ORDER BY created_at DESC").all(req.user.sub) }));
app.post("/api/alerts", authenticate, (req, res) => { const parsed = z.object({ symbol: z.string().min(2).max(20), condition: z.enum(["above", "below", "change"]), threshold: z.number() }).safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid alert" }); const result = db.prepare("INSERT INTO alerts(user_id,symbol,condition,threshold) VALUES(?,?,?,?)").run(req.user.sub, parsed.data.symbol, parsed.data.condition, parsed.data.threshold); res.status(201).json({ id: Number(result.lastInsertRowid) }); });

function providerRecord(provider) { return db.prepare("SELECT provider,model,encrypted_key,priority,enabled FROM ai_providers WHERE provider=? AND enabled=1").get(provider); }
function providerConfig(provider) {
  const saved = providerRecord(provider);
  if (saved) return { provider, model: saved.model, key: decrypt(saved.encrypted_key), priority: saved.priority };
  const envMap = {
    openai: { key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL || "gpt-4.1-mini" },
    gemini: { key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-2.5-flash" },
    anthropic: { key: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514" },
  };
  return envMap[provider]?.key ? { provider, ...envMap[provider], priority: 50 } : null;
}
function extractJson(text) {
  const clean = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = clean.indexOf("{"); const end = clean.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("AI provider did not return JSON");
  return JSON.parse(clean.slice(start, end + 1));
}
function userPrompt(fields) { return `Instrument: ${fields.asset}\nRequested timeframe: ${fields.timeframe}\nUser question: ${fields.question || "Provide a complete market analysis."}\nVisible chart image: ${fields.image ? "attached" : "not attached"}`; }
async function analyzeOpenAI(config, fields) {
  const content = [{ type: "text", text: userPrompt(fields) }];
  if (fields.image) content.push({ type: "image_url", image_url: { url: fields.image } });
  const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: config.model, temperature: 0.2, max_tokens: 1400, response_format: { type: "json_object" }, messages: [{ role: "system", content: fields.systemPrompt }, { role: "user", content }] }) });
  if (!response.ok) throw new Error(`OpenAI request failed (${response.status})`);
  const data = await response.json(); return extractJson(data.choices?.[0]?.message?.content || "");
}
async function analyzeGemini(config, fields) {
  const parts = [{ text: `${fields.systemPrompt}\n\n${userPrompt(fields)}` }];
  if (fields.image) { const [header, bytes] = fields.image.split(","); parts.push({ inlineData: { mimeType: header.match(/data:(.*);base64/)?.[1] || "image/png", data: bytes } }); }
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }) });
  if (!response.ok) throw new Error(`Gemini request failed (${response.status})`);
  const data = await response.json(); return extractJson(data.candidates?.[0]?.content?.parts?.[0]?.text || "");
}
async function analyzeAnthropic(config, fields) {
  const content = [];
  if (fields.image) { const [header, bytes] = fields.image.split(","); content.push({ type: "image", source: { type: "base64", media_type: header.match(/data:(.*);base64/)?.[1] || "image/png", data: bytes } }); }
  content.push({ type: "text", text: userPrompt(fields) });
  const response = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": config.key, "anthropic-version": "2023-06-01", "Content-Type": "application/json" }, body: JSON.stringify({ model: config.model, max_tokens: 1400, temperature: 0.2, system: fields.systemPrompt, messages: [{ role: "user", content }] }) });
  if (!response.ok) throw new Error(`Anthropic request failed (${response.status})`);
  const data = await response.json(); return extractJson(data.content?.find((item) => item.type === "text")?.text || "");
}
const adapters = { openai: analyzeOpenAI, gemini: analyzeGemini, anthropic: analyzeAnthropic };
const analysisSchema = z.object({ signal: z.enum(["BUY", "SELL", "HOLD"]), confidence: z.number().min(0).max(100), summary: z.string(), entryZone: z.string(), targets: z.array(z.string()), stopLoss: z.string(), timeframe: z.string(), risks: z.array(z.string()), indicators: z.array(z.object({ name: z.string(), value: z.string(), state: z.string() })) });
function aggregate(results, timeframe) {
  const scoreMap = { BUY: 1, HOLD: 0, SELL: -1 };
  const score = results.reduce((sum, item) => sum + scoreMap[item.analysis.signal] * item.analysis.confidence * item.priority, 0) / results.reduce((sum, item) => sum + item.analysis.confidence * item.priority, 0);
  const signal = score > 0.22 ? "BUY" : score < -0.22 ? "SELL" : "HOLD";
  const agreeing = results.filter(item => item.analysis.signal === signal);
  const confidence = Math.round(results.reduce((sum, item) => sum + item.analysis.confidence, 0) / results.length * (.72 + Math.abs(score) * .28));
  const lead = (agreeing.length ? agreeing : results).sort((a,b) => b.analysis.confidence - a.analysis.confidence)[0].analysis;
  return { ...lead, signal, confidence: Math.min(96, confidence), timeframe: lead.timeframe || timeframe, summary: `${results.filter(r => r.analysis.signal === signal).length} of ${results.length} models support the aggregated ${signal} signal. ${lead.summary}` };
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, cb) => cb(null, ["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)) });
app.post("/api/ai/analyze", aiLimiter, optionalAuth, upload.single("chart"), async (req, res) => {
  const parsed = z.object({ asset: z.string().min(2).max(40), timeframe: z.string().min(2).max(40), question: z.string().max(500).default(""), providers: z.string().max(100).default("openai") }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid analysis request" });
  const requested = parsed.data.providers.toLowerCase();
  const providerNames = [requested.includes("gpt") || requested.includes("openai") ? "openai" : null, requested.includes("gemini") ? "gemini" : null, requested.includes("claude") || requested.includes("anthropic") ? "anthropic" : null].filter(Boolean);
  const configs = [...new Set(providerNames)].map(providerConfig).filter(Boolean);
  if (!configs.length) return res.status(503).json({ error: "No AI provider is configured", code: "AI_NOT_CONFIGURED", hint: "Configure OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY, or add an encrypted provider in Admin." });
  const promptRow = db.prepare("SELECT prompt FROM ai_prompts WHERE active=1 ORDER BY updated_at DESC LIMIT 1").get();
  const fields = { ...parsed.data, systemPrompt: promptRow?.prompt || defaultPrompt, image: req.file ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}` : null };
  const settled = await Promise.allSettled(configs.map(async config => ({ provider: config.provider, priority: config.priority, analysis: analysisSchema.parse(await adapters[config.provider](config, fields)) })));
  const successful = settled.filter(item => item.status === "fulfilled").map(item => item.value);
  const failures = settled.flatMap((item, index) => item.status === "rejected" ? [{ provider: configs[index]?.provider || "unknown", error: item.reason?.message || "Provider failed" }] : []);
  if (!successful.length) { logger.warn({ failures }, "All AI providers failed"); return res.status(502).json({ error: "Configured AI providers could not complete this analysis", failures }); }
  const analysis = aggregate(successful, parsed.data.timeframe);
  if (req.user?.sub) db.prepare("INSERT INTO audit_log(user_id,action,metadata) VALUES(?,?,?)").run(req.user.sub, "ai.analysis", JSON.stringify({ asset: parsed.data.asset, providers: successful.map(x => x.provider), signal: analysis.signal }));
  res.json({ analysis, models: successful.map(x => ({ provider: x.provider, signal: x.analysis.signal, confidence: x.analysis.confidence })), failures, disclaimer: "AI-generated analysis is probabilistic, can be incorrect, and is not financial advice. Market conditions can change rapidly." });
});

const providerSchema = z.object({ provider: z.enum(["openai", "gemini", "anthropic"]), model: z.string().min(2).max(100), apiKey: z.string().min(12).max(500), priority: z.number().int().min(1).max(100).default(50), enabled: z.boolean().default(true) });
app.get("/api/admin/providers", authenticate, adminOnly, (_req, res) => { const rows = db.prepare("SELECT provider,model,priority,enabled,updated_at FROM ai_providers ORDER BY priority DESC").all(); res.json({ providers: rows.map(row => ({ ...row, configured: true })) }); });
app.put("/api/admin/providers/:provider", authenticate, adminOnly, (req, res) => {
  const parsed = providerSchema.safeParse({ ...req.body, provider: req.params.provider });
  if (!parsed.success) return res.status(400).json({ error: "Invalid provider configuration" });
  db.prepare(`INSERT INTO ai_providers(provider,model,encrypted_key,priority,enabled,updated_at) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(provider) DO UPDATE SET model=excluded.model, encrypted_key=excluded.encrypted_key, priority=excluded.priority, enabled=excluded.enabled, updated_at=CURRENT_TIMESTAMP`)
    .run(parsed.data.provider, parsed.data.model, encrypt(parsed.data.apiKey), parsed.data.priority, parsed.data.enabled ? 1 : 0);
  db.prepare("INSERT INTO audit_log(user_id,action,metadata) VALUES(?,?,?)").run(req.user.sub, "ai_provider.updated", JSON.stringify({ provider: parsed.data.provider, model: parsed.data.model }));
  res.json({ provider: parsed.data.provider, configured: true });
});
app.delete("/api/admin/providers/:provider", authenticate, adminOnly, (req, res) => { db.prepare("DELETE FROM ai_providers WHERE provider=?").run(req.params.provider); res.status(204).end(); });
app.get("/api/admin/analytics", authenticate, adminOnly, (_req, res) => { const users = db.prepare("SELECT COUNT(*) AS count FROM users").get().count; const analyses = db.prepare("SELECT COUNT(*) AS count FROM audit_log WHERE action='ai.analysis'").get().count; const orders = db.prepare("SELECT COUNT(*) AS count FROM transactions").get().count; res.json({ users, analyses, orders, providers: db.prepare("SELECT COUNT(*) AS count FROM ai_providers WHERE enabled=1").get().count }); });
app.get("/api/admin/users", authenticate, adminOnly, (_req, res) => res.json({ users: db.prepare("SELECT id,email,name,role,plan,created_at FROM users ORDER BY created_at DESC LIMIT 250").all() }));
app.patch("/api/admin/users/:id", authenticate, adminOnly, (req, res) => { const parsed = z.object({ role: z.enum(["user", "admin"]).optional(), plan: z.enum(["free", "pro", "enterprise"]).optional() }).refine(v => v.role || v.plan).safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid user update" }); if (parsed.data.role) db.prepare("UPDATE users SET role=? WHERE id=?").run(parsed.data.role, req.params.id); if (parsed.data.plan) db.prepare("UPDATE users SET plan=? WHERE id=?").run(parsed.data.plan, req.params.id); res.json({ user: db.prepare("SELECT id,email,name,role,plan,created_at FROM users WHERE id=?").get(req.params.id) }); });
app.get("/api/admin/assets", authenticate, adminOnly, (_req, res) => res.json({ assets: db.prepare("SELECT symbol,name,instrument_type,quote_currency,enabled,config,updated_at FROM assets ORDER BY symbol").all() }));
app.put("/api/admin/assets/:symbol", authenticate, adminOnly, (req, res) => { const parsed = z.object({ name: z.string().min(1).max(100), instrumentType: z.enum(["crypto", "digital_asset", "stock", "forex", "commodity", "other"]), quoteCurrency: z.string().min(2).max(10).default("USD"), enabled: z.boolean().default(true), config: z.record(z.string(), z.unknown()).optional() }).safeParse(req.body); const symbol = z.string().regex(/^[A-Z0-9/.:-]{2,20}$/).safeParse(req.params.symbol); if (!parsed.success || !symbol.success) return res.status(400).json({ error: "Invalid asset" }); db.prepare(`INSERT INTO assets(symbol,name,instrument_type,quote_currency,enabled,config,updated_at) VALUES(?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(symbol) DO UPDATE SET name=excluded.name,instrument_type=excluded.instrument_type,quote_currency=excluded.quote_currency,enabled=excluded.enabled,config=excluded.config,updated_at=CURRENT_TIMESTAMP`).run(symbol.data, parsed.data.name, parsed.data.instrumentType, parsed.data.quoteCurrency, parsed.data.enabled ? 1 : 0, JSON.stringify(parsed.data.config || {})); res.json({ symbol: symbol.data }); });
app.get("/api/admin/market-providers", authenticate, adminOnly, (_req, res) => res.json({ providers: db.prepare("SELECT name,base_url,enabled,updated_at,CASE WHEN encrypted_key IS NOT NULL THEN 1 ELSE 0 END AS configured FROM market_providers").all() }));
app.put("/api/admin/market-providers/:name", authenticate, adminOnly, (req, res) => { const parsed = z.object({ baseUrl: z.string().url(), apiKey: z.string().min(8).max(500).optional(), enabled: z.boolean().default(true) }).safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid market provider" }); const current = db.prepare("SELECT encrypted_key FROM market_providers WHERE name=?").get(req.params.name); const encryptedKey = parsed.data.apiKey ? encrypt(parsed.data.apiKey) : current?.encrypted_key || null; db.prepare(`INSERT INTO market_providers(name,base_url,encrypted_key,enabled,updated_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(name) DO UPDATE SET base_url=excluded.base_url,encrypted_key=excluded.encrypted_key,enabled=excluded.enabled,updated_at=CURRENT_TIMESTAMP`).run(req.params.name, parsed.data.baseUrl, encryptedKey, parsed.data.enabled ? 1 : 0); res.json({ name: req.params.name, configured: Boolean(encryptedKey) }); });
app.get("/api/admin/settings", authenticate, adminOnly, (_req, res) => res.json({ settings: db.prepare("SELECT key,value,updated_at FROM platform_settings ORDER BY key").all() }));
app.put("/api/admin/settings/:key", authenticate, adminOnly, (req, res) => { const value = z.union([z.string(), z.number(), z.boolean(), z.record(z.string(), z.unknown())]).safeParse(req.body.value); if (!value.success || req.params.key.length > 80) return res.status(400).json({ error: "Invalid setting" }); db.prepare(`INSERT INTO platform_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP`).run(req.params.key, typeof value.data === "string" ? value.data : JSON.stringify(value.data)); res.json({ key: req.params.key, value: value.data }); });
app.get("/api/admin/prompts", authenticate, adminOnly, (_req, res) => res.json({ prompts: db.prepare("SELECT id,name,prompt,active,updated_at FROM ai_prompts ORDER BY updated_at DESC").all() }));
app.get("/api/health",  (_req, res) => res.json({ status: "ok", version: "1.0.0", timestamp: new Date().toISOString() }));

if (isProduction && existsSync(path.join(__dirname, "dist", "index.html"))) {
  app.use(express.static(path.join(__dirname, "dist"), { maxAge: "1h" }));
  app.get("/{*splat}", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
}
app.use((error, _req, res, _next) => {
  logger.error({ err: error }, "Unhandled request error");
  if (error instanceof multer.MulterError) return res.status(400).json({ error: error.code === "LIMIT_FILE_SIZE" ? "Image must be 10 MB or smaller" : "Invalid upload" });
  res.status(500).json({ error: "An unexpected server error occurred" });
});

app.listen(port, "0.0.0.0", () => logger.info({ port }, "TradeNova API listening"));
