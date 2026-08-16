import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, BarChart3, Bell, Bot, BrainCircuit,
  BriefcaseBusiness, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Coins, Command,
  CreditCard, Download, Eye, Gauge, History, LayoutDashboard, LineChart, LockKeyhole,
  LogOut, Menu, MessageSquareText, MoreHorizontal, Newspaper, Plus, RefreshCw, Search, Settings,
  ShieldCheck, SlidersHorizontal, Sparkles, Star, Target, TrendingDown, TrendingUp, UploadCloud,
  UserRound, Users, WalletCards, X, Zap
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { assets, candles, modelSignals, portfolioSeries, transactions, type Asset } from "./data";

type Page = "Dashboard" | "Markets" | "Portfolio" | "AI Analysis" | "Watchlist" | "Alerts" | "Transactions" | "Administration";
type Toast = { title: string; body: string } | null;
type AnalysisResult = {
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
  summary: string;
  entryZone: string;
  targets: string[];
  stopLoss: string;
  timeframe: string;
  risks: string[];
  indicators: { name: string; value: string; state: string }[];
};

const iconMap: Record<string, ReactNode> = {
  Dashboard: <LayoutDashboard size={18} />, Markets: <BarChart3 size={18} />, Portfolio: <BriefcaseBusiness size={18} />,
  "AI Analysis": <BrainCircuit size={18} />, Watchlist: <Star size={18} />, Alerts: <Bell size={18} />,
  Transactions: <History size={18} />, Administration: <Settings size={18} />,
};

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><span className="brand-candle" /><LineChart size={19} /></div>
      <div><strong>Trade<span>Nova</span></strong><small>AI MARKET INTELLIGENCE</small></div>
    </div>
  );
}

function AssetIcon({ asset, size = 34 }: { asset: Asset; size?: number }) {
  return <span className="asset-icon" style={{ width: size, height: size, background: `${asset.color}18`, color: asset.color, borderColor: `${asset.color}40` }}>{asset.icon}</span>;
}

function Sidebar({ page, setPage, open, close }: { page: Page; setPage: (p: Page) => void; open: boolean; close: () => void }) {
  const main: Page[] = ["Dashboard", "Markets", "Portfolio", "AI Analysis"];
  const manage: Page[] = ["Watchlist", "Alerts", "Transactions", "Administration"];
  const go = (p: Page) => { setPage(p); close(); };
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={close} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-top"><Brand /><button className="mobile-close" onClick={close}><X size={19} /></button></div>
        <div className="nav-scroll">
          <div className="nav-label">WORKSPACE</div>
          <nav>{main.map((p) => <button key={p} onClick={() => go(p)} className={page === p ? "active" : ""}>{iconMap[p]}<span>{p}</span>{p === "AI Analysis" && <i>AI</i>}</button>)}</nav>
          <div className="nav-label">MANAGE</div>
          <nav>{manage.map((p) => <button key={p} onClick={() => go(p)} className={page === p ? "active" : ""}>{iconMap[p]}<span>{p}</span>{p === "Alerts" && <b>3</b>}</button>)}</nav>
          <div className="nav-label">DISCOVER</div>
          <nav>
            <button><Newspaper size={18} /><span>Market News</span></button>
            <button><Users size={18} /><span>Community</span></button>
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="pro-card">
            <span className="pro-icon"><Sparkles size={16} /></span>
            <div><strong>Unlock AI Pro</strong><p>Multi-model signals & deeper analysis.</p></div>
            <button>Upgrade plan <ArrowRight size={13} /></button>
          </div>
          <button className="support"><CircleHelp size={17} /> Help & support</button>
        </div>
      </aside>
    </>
  );
}

function Ticker() {
  const tickerAssets = assets.slice(0, 5);
  return <div className="ticker"><span className="live"><i /> LIVE</span><div className="ticker-flow">{tickerAssets.map((a) => <div key={a.symbol}><b>{a.symbol}</b><span>${a.price.toLocaleString(undefined, { maximumFractionDigits: a.price < 10 ? 4 : 2 })}</span><em className={a.change >= 0 ? "up" : "down"}>{a.change >= 0 ? "+" : ""}{a.change}%</em></div>)}</div><span className="market-open"><i /> MARKET OPEN</span></div>;
}

function Header({ title, toggleSidebar, onSearch, onSignOut }: { title: string; toggleSidebar: () => void; onSearch: () => void; onSignOut: () => void }) {
  const [profile, setProfile] = useState(false);
  return (
    <>
      <Ticker />
      <header className="topbar">
        <div className="mobile-brand"><button className="icon-button" onClick={toggleSidebar}><Menu size={20} /></button><Brand /></div>
        <div className="desktop-title"><h1>{title}</h1><span>Real-time intelligence for smarter decisions</span></div>
        <button className="search-box" onClick={onSearch}><Search size={16} /><span>Search assets, markets...</span><kbd><Command size={11} />K</kbd></button>
        <div className="header-actions">
          <button className="icon-button notification"><Bell size={19} /><i /></button>
          <button className="profile" onClick={() => setProfile(!profile)}>
            <span className="avatar">AS</span><span className="profile-copy"><b>Alex Stone</b><small>Pro trader</small></span><ChevronDown size={14} />
          </button>
          {profile && <div className="profile-menu"><div><span className="avatar">AS</span><p><b>Alex Stone</b><small>alex@tradenova.app</small></p></div><button><UserRound size={15} /> Profile settings</button><button><CreditCard size={15} /> Billing & plan</button><button><Settings size={15} /> Preferences</button><hr /><button onClick={onSignOut}><LogOut size={15} /> Sign out</button></div>}
        </div>
      </header>
    </>
  );
}

function StatCard({ icon, label, value, change, detail, accent = "green" }: { icon: ReactNode; label: string; value: string; change?: string; detail: string; accent?: "green" | "blue" | "purple" | "orange" }) {
  return <div className={`stat-card ${accent}`}><div className="stat-head"><span>{icon}</span><small>{label}</small><button><MoreHorizontal size={17} /></button></div><h3>{value}</h3><div className="stat-foot">{change && <em><TrendingUp size={12} />{change}</em>}<span>{detail}</span></div></div>;
}

function PortfolioChart() {
  const [range, setRange] = useState("1W");
  return (
    <section className="panel portfolio-card">
      <div className="panel-head"><div><h2>Portfolio performance</h2><p>Your total portfolio value over time</p></div><div className="range-tabs">{["1D", "1W", "1M", "3M", "1Y", "ALL"].map(r => <button className={range === r ? "active" : ""} key={r} onClick={() => setRange(r)}>{r}</button>)}</div></div>
      <div className="portfolio-summary"><div><strong>$124,682.40</strong><span><TrendingUp size={13} /> $2,842.28 (2.33%)</span></div><button><Eye size={14} /> Hide balance</button></div>
      <div className="area-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={portfolioSeries} margin={{ top: 8, right: 2, bottom: 0, left: 0 }}>
            <defs><linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#23e6a2" stopOpacity={0.3} /><stop offset="100%" stopColor="#23e6a2" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#1b2925" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: "#6f827b", fontSize: 10 }} />
            <YAxis hide domain={[108000, 127000]} />
            <Tooltip contentStyle={{ background: "#101c18", border: "1px solid #294139", borderRadius: 8, color: "#fff", fontSize: 11 }} formatter={(v) => [`$${Number(v).toLocaleString()}`, "Portfolio"]} />
            <Area type="monotone" dataKey="value" stroke="#23e6a2" strokeWidth={2.2} fill="url(#portfolioGradient)" activeDot={{ r: 4, fill: "#23e6a2", stroke: "#07110e", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function MarketOverview({ onSelect }: { onSelect: (a: Asset) => void }) {
  return <section className="panel market-overview"><div className="panel-head"><div><h2>Market overview</h2><p>Top assets by market activity</p></div><button className="text-btn">View market <ArrowRight size={13} /></button></div><div className="asset-list">{assets.slice(0, 4).map((a) => <button className="asset-row" key={a.symbol} onClick={() => onSelect(a)}><AssetIcon asset={a} /><div className="asset-name"><b>{a.name}</b><span>{a.symbol}</span></div><div className="mini-spark"><svg viewBox="0 0 80 25" preserveAspectRatio="none"><path className={a.change > 0 ? "positive" : "negative"} d={a.change > 0 ? "M1 21 C12 17 14 20 23 13 S39 18 47 9 S62 12 79 3" : "M1 4 C10 8 17 5 24 12 S38 8 47 17 S63 14 79 22"} /></svg></div><div className="asset-price"><b>${a.price.toLocaleString(undefined, { maximumFractionDigits: a.price < 10 ? 4 : 2 })}</b><span className={a.change >= 0 ? "up" : "down"}>{a.change >= 0 ? "+" : ""}{a.change}%</span></div></button>)}</div></section>;
}

function CandlestickChart({ compact = false }: { compact?: boolean }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const viewW = 960, viewH = compact ? 250 : 390;
  const top = 15, bottom = compact ? 42 : 58, chartH = viewH - top - bottom, chartW = viewW - 70;
  const max = Math.max(...candles.map(c => c.high)) + 220;
  const min = Math.min(...candles.map(c => c.low)) - 220;
  const xStep = chartW / candles.length;
  const y = (v: number) => top + ((max - v) / (max - min)) * chartH;
  return <div className="candle-chart" onMouseLeave={() => setHovered(null)}>
    <svg viewBox={`0 0 ${viewW} ${viewH}`} preserveAspectRatio="none" role="img" aria-label="BTC USD candlestick price chart">
      {[0, .25, .5, .75, 1].map((p, i) => <g key={i}><line x1="0" x2={chartW} y1={top + p * chartH} y2={top + p * chartH} className="grid-line" /><text x={chartW + 10} y={top + p * chartH + 4} className="axis-text">{Math.round(max - p * (max - min)).toLocaleString()}</text></g>)}
      <line x1="0" x2={chartW} y1={y(67428)} y2={y(67428)} className="price-line" /><rect x={chartW + 4} y={y(67428) - 10} width="62" height="20" rx="4" className="price-label-bg" /><text x={chartW + 10} y={y(67428) + 4} className="price-label">67,428.31</text>
      {candles.map((c, i) => { const up = c.close >= c.open; const x = i * xStep + xStep / 2; const bodyY = Math.min(y(c.open), y(c.close)); const bodyH = Math.max(2, Math.abs(y(c.open) - y(c.close))); return <g key={i} onMouseEnter={() => setHovered(i)}><rect x={i * xStep} y={top} width={xStep} height={chartH} fill="transparent" /><line x1={x} x2={x} y1={y(c.high)} y2={y(c.low)} className={up ? "candle-up" : "candle-down"} /><rect x={x - Math.max(2.2, xStep * .27)} y={bodyY} width={Math.max(4.4, xStep * .54)} height={bodyH} rx="1" className={up ? "candle-up-fill" : "candle-down-fill"} />{!compact && <rect x={x - xStep * .3} y={viewH - bottom + 16} width={xStep * .6} height={(c.volume / 100) * 25} className={up ? "volume-up" : "volume-down"} />}</g>})}
      {["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"].map((t, i) => <text key={t} x={(chartW / 5) * i} y={viewH - 7} className="axis-text">{t}</text>)}
      {hovered !== null && <line x1={hovered * xStep + xStep / 2} x2={hovered * xStep + xStep / 2} y1={top} y2={top + chartH} className="hover-line" />}
    </svg>
    {hovered !== null && <div className="ohlc-tip">O {candles[hovered].open.toFixed(0)} &nbsp; H {candles[hovered].high.toFixed(0)} &nbsp; L {candles[hovered].low.toFixed(0)} &nbsp; C {candles[hovered].close.toFixed(0)}</div>}
  </div>;
}

function TradingChart({ onTrade }: { onTrade: (side: "Buy" | "Sell") => void }) {
  const [timeframe, setTimeframe] = useState("1H");
  const [indicator, setIndicator] = useState(true);
  return <section className="panel chart-panel"><div className="chart-top"><div className="pair"><span className="asset-icon btc">₿</span><div><h2>BTC / USD <small>Bitcoin</small></h2><p><b>$67,428.31</b><em><ArrowUpRight size={12} /> 2.41%</em><span>+$1,589.20 today</span></p></div></div><div className="trade-actions"><button className="sell" onClick={() => onTrade("Sell")}>Sell</button><button className="buy" onClick={() => onTrade("Buy")}>Buy BTC</button></div></div><div className="chart-toolbar"><div className="range-tabs">{["1m", "5m", "15m", "1H", "4H", "1D"].map(t => <button className={timeframe === t ? "active" : ""} onClick={() => setTimeframe(t)} key={t}>{t}</button>)}</div><div><button className={indicator ? "tool-on" : ""} onClick={() => setIndicator(!indicator)}><Activity size={14} /> Indicators</button><button><SlidersHorizontal size={14} /></button><button><Download size={14} /></button></div></div><CandlestickChart /></section>;
}

function AISignalCard({ goAI }: { goAI: () => void }) {
  return <section className="panel ai-card"><div className="ai-orb"><BrainCircuit size={24} /></div><div className="ai-title"><span><Sparkles size={12} /> AI MARKET SIGNAL</span><small>Updated 2 min ago</small></div><div className="signal-core"><div className="signal-ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" /><circle className="progress" cx="40" cy="40" r="34" /></svg><div><b>BUY</b><span>84%</span></div></div><div className="signal-copy"><h3>Strong bullish setup</h3><p>Momentum and market structure suggest a continuation toward the $69.8K resistance zone.</p></div></div><div className="signal-metrics"><div><span>Entry zone</span><b>$66.8K – $67.4K</b></div><div><span>Target</span><b>$69.8K</b></div><div><span>Stop loss</span><b>$65.6K</b></div></div><div className="model-agreement"><span>Model agreement</span><div>{modelSignals.map(m => <i key={m.name} title={`${m.name}: ${m.signal}`} style={{ background: m.color }} />)}</div><b>2 of 3 bullish</b></div><button className="ai-cta" onClick={goAI}><Sparkles size={15} /> Open full AI analysis <ArrowRight size={14} /></button><p className="risk-mini"><ShieldCheck size={12} /> AI-generated analysis, not financial advice. Markets carry risk.</p></section>;
}

function Watchlist({ onSelect, full = false }: { onSelect: (a: Asset) => void; full?: boolean }) {
  const [items, setItems] = useState(assets.slice(0, full ? 6 : 4));
  return <section className={`panel watchlist ${full ? "watchlist-full" : ""}`}><div className="panel-head"><div><h2>Watchlist</h2><p>{items.length} tracked assets</p></div><button className="round-add" onClick={() => { const next = assets.find(a => !items.includes(a)); if (next) setItems([...items, next]); }}><Plus size={16} /></button></div><div className="watch-head"><span>Asset</span><span>Price</span><span>24h</span><span>Market cap</span><span /></div>{items.map(a => <button className="watch-row" key={a.symbol} onClick={() => onSelect(a)}><div><AssetIcon asset={a} size={31} /><p><b>{a.symbol}</b><small>{a.name}</small></p></div><b>${a.price.toLocaleString(undefined, { maximumFractionDigits: a.price < 10 ? 4 : 2 })}</b><em className={a.change >= 0 ? "up" : "down"}>{a.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{a.change >= 0 ? "+" : ""}{a.change}%</em><span>{a.marketCap}</span><MoreHorizontal size={16} /></button>)}</section>;
}

function Transactions({ full = false }: { full?: boolean }) {
  return <section className={`panel transactions ${full ? "transactions-full" : ""}`}><div className="panel-head"><div><h2>Recent transactions</h2><p>Your latest order activity</p></div><button className="text-btn">View all <ArrowRight size={13} /></button></div><div className="table-scroll"><table><thead><tr><th>Asset</th><th>Type</th><th>Amount</th><th>Value</th><th>Date</th><th>Status</th></tr></thead><tbody>{transactions.map((t) => { const a = assets.find(x => x.symbol === t.symbol) ?? assets[0]; return <tr key={t.id}><td><div><AssetIcon asset={a} size={29} /><span><b>{t.asset}</b><small>{t.symbol}</small></span></div></td><td><em className={t.type === "Buy" ? "type-buy" : "type-sell"}>{t.type === "Buy" ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}{t.type}</em></td><td>{t.amount}</td><td><b>{t.value}</b></td><td>{t.date}</td><td><span className="complete"><Check size={11} />{t.status}</span></td></tr>})}</tbody></table></div></section>;
}

function Dashboard({ goAI, notify }: { goAI: () => void; notify: (t: Toast) => void }) {
  const [tradeAsset, setTradeAsset] = useState<Asset | null>(null);
  const [side, setSide] = useState<"Buy" | "Sell">("Buy");
  const openTrade = (s: "Buy" | "Sell", a = assets[0]) => { setSide(s); setTradeAsset(a); };
  return <><div className="welcome"><div><h2>Good morning, Alex <span>👋</span></h2><p>Here’s what’s happening across your markets today.</p></div><div className="welcome-actions"><button className="secondary-btn" onClick={() => notify({ title: "Price alert created", body: "We'll notify you when BTC moves by 3%." })}><Bell size={15} /> Set alert</button><button className="primary-btn" onClick={goAI}><Sparkles size={15} /> Ask AI</button></div></div><div className="stats-grid"><StatCard icon={<WalletCards size={18} />} label="TOTAL BALANCE" value="$124,682.40" change="2.33%" detail="vs. last week" /><StatCard icon={<TrendingUp size={18} />} label="24H PROFIT" value="+$2,842.28" change="3.12%" detail="today" accent="blue" /><StatCard icon={<Coins size={18} />} label="INVESTED" value="$98,420.00" detail="Across 12 assets" accent="purple" /><StatCard icon={<Gauge size={18} />} label="AI WIN RATE" value="76.8%" change="4.2%" detail="Last 30 days" accent="orange" /></div><div className="dashboard-grid top"><PortfolioChart /><MarketOverview onSelect={(a) => openTrade("Buy", a)} /></div><div className="dashboard-grid main"><TradingChart onTrade={(s) => openTrade(s)} /><AISignalCard goAI={goAI} /></div><div className="dashboard-grid bottom"><Watchlist onSelect={(a) => openTrade("Buy", a)} /><Transactions /></div>{tradeAsset && <TradeModal asset={tradeAsset} side={side} setSide={setSide} close={() => setTradeAsset(null)} complete={() => { setTradeAsset(null); notify({ title: `${side} order submitted`, body: `Your ${tradeAsset.symbol} market order is being processed.` }); }} />}</>;
}

function TradeModal({ asset, side, setSide, close, complete }: { asset: Asset; side: "Buy" | "Sell"; setSide: (s: "Buy" | "Sell") => void; close: () => void; complete: () => void }) {
  const [amount, setAmount] = useState("1000");
  return <div className="modal-layer" onMouseDown={close}><div className="trade-modal" onMouseDown={e => e.stopPropagation()}><div className="modal-head"><div><AssetIcon asset={asset} /><span><b>{side} {asset.symbol}</b><small>Market order · ${asset.price.toLocaleString()}</small></span></div><button onClick={close}><X size={18} /></button></div><div className="side-tabs"><button className={side === "Buy" ? "buy-active" : ""} onClick={() => setSide("Buy")}>Buy</button><button className={side === "Sell" ? "sell-active" : ""} onClick={() => setSide("Sell")}>Sell</button></div><label>Amount <span>USD</span><div className="money-input"><b>$</b><input autoFocus value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} /><button>USD <ChevronDown size={13} /></button></div></label><div className="quick-amounts">{[250, 500, 1000, 2500].map(n => <button key={n} onClick={() => setAmount(String(n))}>${n.toLocaleString()}</button>)}</div><div className="order-summary"><p><span>Estimated {asset.symbol}</span><b>{((Number(amount) || 0) / asset.price).toFixed(6)} {asset.symbol}</b></p><p><span>Trading fee</span><b>$0.00</b></p><p><span>Order type</span><b>Market</b></p></div><button className={side === "Buy" ? "confirm-buy" : "confirm-sell"} onClick={complete}>Review {side.toLowerCase()} order</button><p className="secure-note"><LockKeyhole size={12} /> Secured with 256-bit encryption</p></div></div>;
}

const demoAnalysis: AnalysisResult = {
  signal: "BUY", confidence: 84,
  summary: "Demo mode — no live AI provider responded. This illustrative BTC setup shows a constructive bullish structure after reclaiming the short-term trend line. Connect a provider in Administration for live model analysis.",
  entryZone: "$66,800 – $67,400", targets: ["$68,900", "$69,800", "$71,250"], stopLoss: "$65,600", timeframe: "Next 4 hours",
  risks: ["Rejection near $68.9K could trigger a liquidity sweep", "High-impact macro news may increase volatility", "Signal weakens on a 1H close below $65.6K"],
  indicators: [{ name: "Market structure", value: "Higher highs", state: "Bullish" }, { name: "RSI (14)", value: "61.4", state: "Healthy" }, { name: "MACD", value: "+182", state: "Bullish" }, { name: "Volume", value: "+18.2%", state: "Rising" }]
};

function UploadZone({ preview, setPreview, setFile }: { preview: string | null; setPreview: (s: string | null) => void; setFile: (f: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const process = (file?: File) => { if (!file || !file.type.startsWith("image/")) return; if (file.size > 10 * 1024 * 1024) return; setFile(file); setPreview(URL.createObjectURL(file)); };
  const change = (e: ChangeEvent<HTMLInputElement>) => process(e.target.files?.[0]);
  const drop = (e: DragEvent) => { e.preventDefault(); setDragging(false); process(e.dataTransfer.files[0]); };
  if (preview) return <div className="upload-preview"><img src={preview} alt="Uploaded trading chart" /><div className="preview-overlay"><span><Check size={13} /> Chart ready</span><button onClick={() => { setPreview(null); setFile(null); }}><X size={15} /></button></div></div>;
  return <div className={`upload-zone ${dragging ? "dragging" : ""}`} onClick={() => input.current?.click()} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}><input ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={change} hidden /><div className="upload-icon"><UploadCloud size={24} /></div><b>Drop your chart here</b><p>or <span>browse your files</span></p><small>PNG, JPG or WEBP · Max 10 MB</small></div>;
}

function AnalysisResultView({ result, reset }: { result: AnalysisResult; reset: () => void }) {
  return <div className="analysis-result"><div className="result-hero"><div className="result-signal"><span>AGGREGATED AI SIGNAL</span><strong>{result.signal}</strong><p><i style={{ width: `${result.confidence}%` }} />{result.confidence}% confidence</p></div><div className="result-summary"><div><Sparkles size={15} /><b>AI synthesis</b><small>Just now</small></div><p>{result.summary}</p></div></div><div className="model-comparison">{modelSignals.map(m => <div key={m.name}><i style={{ background: m.color }}><Bot size={14} /></i><span><b>{m.name}</b><small>Analysis complete</small></span><strong className={m.signal.toLowerCase()}>{m.signal}</strong><em>{m.confidence}%</em></div>)}</div><div className="result-grid"><div className="result-levels"><h3>Trade setup</h3><div><span><Target size={15} /> Entry zone</span><b>{result.entryZone}</b></div><div><span><TrendingUp size={15} /> Targets</span><b>{result.targets.join(" · ")}</b></div><div><span><ShieldCheck size={15} /> Stop-loss consideration</span><b className="red">{result.stopLoss}</b></div><div><span><Clock3 size={15} /> Timeframe</span><b>{result.timeframe}</b></div></div><div className="indicator-list"><h3>Technical indicators</h3>{result.indicators.map(i => <div key={i.name}><span>{i.name}<small>{i.value}</small></span><em>{i.state}</em></div>)}</div></div><div className="risk-box"><div><ShieldCheck size={17} /><span><b>Important risks</b>{result.risks.map(r => <small key={r}>• {r}</small>)}</span></div></div><div className="analysis-disclaimer"><ShieldCheck size={15} /><p><b>AI-generated analysis — not financial advice.</b> This signal is probabilistic and may be incorrect. Market conditions can change rapidly. Always conduct your own research and only risk capital you can afford to lose.</p></div><div className="result-actions"><button className="secondary-btn" onClick={reset}><RefreshCw size={14} /> New analysis</button><button className="primary-btn"><Bell size={14} /> Create alert from signal</button></div></div>;
}

function AIAnalysisCenter() {
  const [asset, setAsset] = useState("BTC / USD");
  const [timeframe, setTimeframe] = useState("4 hours");
  const [method, setMethod] = useState("Multi-model consensus");
  const [question, setQuestion] = useState("Analyze this BTC chart. Should I buy or sell for the next 4 hours?");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [selectedModels, setSelectedModels] = useState(["Gemini 2.5", "GPT-4.1", "Claude 4"]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const toggleModel = (m: string) => setSelectedModels(v => v.includes(m) ? v.filter(x => x !== m) : [...v, m]);
  const analyze = async () => {
    if (!question.trim() && !file) return;
    setLoading(true); setProgress(12);
    const timer = window.setInterval(() => setProgress(p => Math.min(91, p + Math.floor(Math.random() * 12))), 350);
    try {
      const form = new FormData();
      form.append("asset", asset); form.append("timeframe", timeframe); form.append("question", question); form.append("providers", selectedModels.join(","));
      if (file) form.append("chart", file);
      const response = await fetch("/api/ai/analyze", { method: "POST", body: form });
      if (response.ok) { const data = await response.json() as { analysis?: AnalysisResult }; setResult(data.analysis ?? demoAnalysis); }
      else setResult(demoAnalysis);
    } catch { setResult(demoAnalysis); }
    finally { window.clearInterval(timer); setProgress(100); setTimeout(() => { setLoading(false); setProgress(0); }, 350); }
  };
  if (result && !loading) return <div className="ai-page"><div className="page-heading"><div><span className="eyebrow"><Sparkles size={12} /> AI ANALYSIS CENTER</span><h2>Analysis complete</h2><p>Multi-model intelligence synthesized into one clear market view.</p></div></div><AnalysisResultView result={result} reset={() => setResult(null)} /></div>;
  return <div className="ai-page"><div className="page-heading"><div><span className="eyebrow"><Sparkles size={12} /> AI ANALYSIS CENTER</span><h2>Turn market data into decisions</h2><p>Combine live context, chart screenshots and multiple AI models for deeper analysis.</p></div><span className="secure-badge"><ShieldCheck size={14} /> Private & encrypted</span></div><div className="ai-layout"><section className="panel ai-builder"><div className="builder-head"><div className="builder-number">1</div><div><h3>Configure your analysis</h3><p>Choose a market, timeframe and analysis strategy.</p></div></div><div className="form-grid"><label>Market instrument<div className="select-wrap"><Coins size={15} /><select value={asset} onChange={e => setAsset(e.target.value)}><option>BTC / USD</option><option>ETH / USD</option><option>SOL / USD</option><option>AAPL / NASDAQ</option><option>EUR / USD</option></select><ChevronDown size={14} /></div></label><label>Timeframe<div className="select-wrap"><Clock3 size={15} /><select value={timeframe} onChange={e => setTimeframe(e.target.value)}><option>15 minutes</option><option>1 hour</option><option>4 hours</option><option>24 hours</option><option>1 week</option></select><ChevronDown size={14} /></div></label><label className="form-wide">Analysis method<div className="select-wrap"><BrainCircuit size={15} /><select value={method} onChange={e => setMethod(e.target.value)}><option>Multi-model consensus</option><option>Technical analysis</option><option>Price action & structure</option><option>Risk-first analysis</option></select><ChevronDown size={14} /></div></label></div><div className="section-divider" /><div className="builder-head"><div className="builder-number">2</div><div><h3>Add a chart image <span>Optional</span></h3><p>Upload a screenshot for visual candlestick and pattern analysis.</p></div></div><UploadZone preview={preview} setPreview={setPreview} setFile={setFile} /><div className="section-divider" /><div className="builder-head"><div className="builder-number">3</div><div><h3>Ask your market question</h3><p>Be specific about your goal and intended timeframe.</p></div></div><div className="question-box"><MessageSquareText size={17} /><textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder="e.g. Analyze this BTC chart. Should I buy or sell for the next 4 hours?" /><span>{question.length}/500</span></div><div className="prompt-chips">{["Should I buy or sell?", "Find support & resistance", "Identify chart patterns"].map(p => <button key={p} onClick={() => setQuestion(p)}>{p}</button>)}</div></section><aside className="ai-options"><section className="panel model-card"><div className="option-head"><div><h3>AI model team</h3><p>Select one or more models</p></div><span>{selectedModels.length} active</span></div>{modelSignals.map(m => <button className={`model-option ${selectedModels.includes(m.name) ? "selected" : ""}`} onClick={() => toggleModel(m.name)} key={m.name}><i style={{ color: m.color, background: `${m.color}18` }}><Bot size={18} /></i><span><b>{m.name}</b><small>Vision + market reasoning</small></span><em>{selectedModels.includes(m.name) && <Check size={12} />}</em></button>)}<p className="model-note"><LockKeyhole size={12} /> API keys are encrypted and only used server-side.</p></section><section className="panel consensus-card"><div className="consensus-visual"><div><Bot size={16} /></div><span /><div><Bot size={16} /></div><span /><div><Bot size={16} /></div></div><h3>Consensus strategy</h3><p>Signals are weighted by model priority, confidence, and historical agreement.</p><div><span>Minimum agreement</span><b>2 of 3 models</b></div><div><span>Risk profile</span><b>Balanced</b></div></section><button className="analyze-button" onClick={analyze} disabled={loading || selectedModels.length === 0}>{loading ? <><RefreshCw className="spin" size={17} /> Analyzing chart...</> : <><Sparkles size={17} /> Generate AI analysis <ArrowRight size={16} /></>}</button>{loading && <div className="analysis-progress"><i style={{ width: `${progress}%` }} /><span><b>{progress}%</b> Models are reading market structure...</span></div>}<p className="button-disclaimer">AI outputs can be inaccurate. Never treat a signal as guaranteed.</p></aside></div></div>;
}

function MarketsPage({ notify }: { notify: (t: Toast) => void }) {
  const [query, setQuery] = useState(""); const filtered = assets.filter(a => `${a.name} ${a.symbol}`.toLowerCase().includes(query.toLowerCase()));
  return <div><div className="page-heading"><div><span className="eyebrow"><Activity size={12} /> LIVE MARKETS</span><h2>Explore global markets</h2><p>Real-time prices across crypto, equities and forex.</p></div><div className="market-search"><Search size={15} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filter assets" /></div></div><div className="market-cards">{filtered.map(a => <div className="panel asset-market-card" key={a.symbol}><div><AssetIcon asset={a} /><span><b>{a.name}</b><small>{a.symbol}</small></span><Star size={16} /></div><h3>${a.price.toLocaleString(undefined, { maximumFractionDigits: a.price < 10 ? 4 : 2 })}</h3><em className={a.change >= 0 ? "up" : "down"}>{a.change >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{a.change}% today</em><div className="large-spark"><svg viewBox="0 0 200 50" preserveAspectRatio="none"><path className={a.change > 0 ? "positive" : "negative"} d={a.change > 0 ? "M0 42 C25 31 29 40 52 21 S90 34 116 14 S160 19 200 3" : "M0 3 C25 18 33 8 57 24 S95 14 122 36 S167 28 200 46"} /></svg></div><p><span>Market cap <b>{a.marketCap}</b></span><span>24h volume <b>{a.volume}</b></span></p><button onClick={() => notify({ title: `${a.symbol} added`, body: "Asset added to your watchlist." })}>Add to watchlist <Plus size={13} /></button></div>)}</div></div>;
}

function PortfolioPage() {
  return <div><div className="page-heading"><div><span className="eyebrow"><BriefcaseBusiness size={12} /> YOUR PORTFOLIO</span><h2>Portfolio command center</h2><p>Track allocation, performance and risk in one place.</p></div><button className="primary-btn"><Plus size={15} /> Add transaction</button></div><div className="stats-grid"><StatCard icon={<WalletCards size={18} />} label="NET VALUE" value="$124,682.40" change="2.33%" detail="this week" /><StatCard icon={<Coins size={18} />} label="AVAILABLE CASH" value="$26,262.40" detail="21.1% of portfolio" accent="blue" /><StatCard icon={<TrendingUp size={18} />} label="TOTAL RETURN" value="+$18,491.20" change="17.41%" detail="all time" accent="purple" /><StatCard icon={<Gauge size={18} />} label="RISK SCORE" value="Moderate" detail="62 / 100" accent="orange" /></div><div className="dashboard-grid top"><PortfolioChart /><section className="panel allocation"><div className="panel-head"><div><h2>Asset allocation</h2><p>Current portfolio mix</p></div></div><div className="donut"><div><span>12</span><small>Assets</small></div></div>{[["Crypto", "58%", "#20e39a"], ["Stocks", "27%", "#5a8cff"], ["Forex", "9%", "#a879ff"], ["Cash", "6%", "#f5a742"]].map(x => <p key={x[0]}><i style={{ background: x[2] }} /><span>{x[0]}</span><b>{x[1]}</b></p>)}</section></div><Transactions full /></div>;
}

function AlertsPage({ notify }: { notify: (t: Toast) => void }) {
  const rows = [["BTC", "Price above", "$70,000", "Active"], ["ETH", "Price below", "$3,200", "Active"], ["SOL", "24h change", "+8.0%", "Active"]];
  return <div><div className="page-heading"><div><span className="eyebrow"><Bell size={12} /> SMART ALERTS</span><h2>Never miss a market move</h2><p>Price, volatility and AI signal alerts across your assets.</p></div><button className="primary-btn" onClick={() => notify({ title: "New alert", body: "Alert builder is ready." })}><Plus size={15} /> Create alert</button></div><section className="panel alerts-table"><div className="panel-head"><div><h2>Active alerts</h2><p>3 rules monitoring markets continuously</p></div></div>{rows.map((r, i) => { const a = assets.find(x => x.symbol === r[0]) ?? assets[0]; return <div className="alert-row" key={r[0]}><AssetIcon asset={a} /><span><b>{a.name}</b><small>{r[1]}</small></span><strong>{r[2]}</strong><em><i />{r[3]}</em><small>Created {i + 1}d ago</small><button><MoreHorizontal size={17} /></button></div>; })}</section></div>;
}

function AdministrationPage({ notify }: { notify: (t: Toast) => void }) {
  const [tab, setTab] = useState("AI Models");
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-4.1-mini");
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);
  const saveProvider = async (e: FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) { notify({ title: "API key required", body: "Enter a server-side provider key before saving." }); return; }
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/providers/${provider}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model, apiKey, priority: 80, enabled: true }) });
      if (!response.ok) throw new Error("Admin session required");
      setApiKey(""); notify({ title: "Provider secured", body: "The API key was encrypted and saved on the server." });
    } catch { notify({ title: "Demo configuration updated", body: "Sign in as an admin to persist this provider on the server." }); }
    finally { setSaving(false); }
  };
  const providers = [
    { name: "OpenAI", model: "GPT-4.1 mini", status: "Environment", color: "#20e39a", icon: <Bot size={18} /> },
    { name: "Google Gemini", model: "Gemini 2.5 Flash", status: "Connected", color: "#4e8cff", icon: <Sparkles size={18} /> },
    { name: "Anthropic", model: "Claude Sonnet 4", status: "Connected", color: "#e49158", icon: <BrainCircuit size={18} /> },
  ];
  return <div className="admin-page"><div className="page-heading"><div><span className="eyebrow"><ShieldCheck size={12} /> ADMINISTRATION</span><h2>Platform control center</h2><p>Manage AI infrastructure, users, market feeds and risk policy.</p></div><span className="secure-badge"><LockKeyhole size={14} /> Admin-only area</span></div><div className="admin-tabs">{["AI Models", "Users", "Market Data", "Risk & Prompts", "System"].map(t => <button className={tab === t ? "active" : ""} onClick={() => setTab(t)} key={t}>{t}</button>)}</div>{tab === "AI Models" ? <><div className="stats-grid admin-stats"><StatCard icon={<BrainCircuit size={18} />} label="ACTIVE MODELS" value="3" detail="All systems available" /><StatCard icon={<Zap size={18} />} label="AI REQUESTS" value="18,492" change="12.8%" detail="this month" accent="blue" /><StatCard icon={<Activity size={18} />} label="AVG. LATENCY" value="1.42s" detail="Across providers" accent="purple" /><StatCard icon={<ShieldCheck size={18} />} label="SUCCESS RATE" value="99.86%" detail="Last 30 days" accent="orange" /></div><div className="admin-grid"><section className="panel provider-panel"><div className="panel-head"><div><h2>Model providers</h2><p>Configured vision and reasoning models</p></div><button className="text-btn"><RefreshCw size={13} /> Check health</button></div>{providers.map((p, index) => <div className="provider-row" key={p.name}><i style={{ color: p.color, background: `${p.color}18`, borderColor: `${p.color}35` }}>{p.icon}</i><span><b>{p.name}</b><small>{p.model}</small></span><div><em><i />{p.status}</em><small>Priority {index === 0 ? 80 : index === 1 ? 70 : 60}</small></div><button><Settings size={15} /></button></div>)}</section><section className="panel key-panel"><div className="panel-head"><div><h2>Connect AI provider</h2><p>Keys are encrypted before storage</p></div><LockKeyhole size={16} /></div><form onSubmit={saveProvider}><label>Provider<select value={provider} onChange={e => { setProvider(e.target.value); setModel(e.target.value === "openai" ? "gpt-4.1-mini" : e.target.value === "gemini" ? "gemini-2.5-flash" : "claude-sonnet-4-20250514"); }}><option value="openai">OpenAI</option><option value="gemini">Google Gemini</option><option value="anthropic">Anthropic Claude</option></select></label><label>Model<input value={model} onChange={e => setModel(e.target.value)} /></label><label>Secret API key<input type="password" autoComplete="off" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="••••••••••••••••••••••••" /><small>Never returned to or exposed in the browser.</small></label><button className="primary-btn" disabled={saving}>{saving ? <RefreshCw className="spin" size={14} /> : <ShieldCheck size={14} />} Encrypt & save provider</button></form></section></div><section className="panel aggregation-panel"><div className="panel-head"><div><h2>Aggregation strategy</h2><p>How multi-model analyses become one signal</p></div><button className="secondary-btn"><SlidersHorizontal size={14} /> Edit rules</button></div><div className="rule-grid"><div><span>Strategy</span><b>Confidence-weighted consensus</b><small>Balances signal strength and provider priority</small></div><div><span>Minimum agreement</span><b>2 of 3 models</b><small>Required before BUY or SELL is published</small></div><div><span>Risk profile</span><b>Balanced</b><small>Confidence capped at 96%</small></div><div><span>Fallback behavior</span><b>Return HOLD</b><small>When consensus is below threshold</small></div></div></section></> : <section className="panel admin-empty"><div><Settings size={28} /><h3>{tab}</h3><p>This module is ready for platform configuration, access controls and persistent server settings.</p><button className="primary-btn" onClick={() => notify({ title: `${tab} settings`, body: "Configuration workspace opened." })}>Open configuration</button></div></section>}</div>;
}

function SearchOverlay({ close, navigate }: { close: () => void; navigate: (p: Page) => void }) {
  const [query, setQuery] = useState("");
  useEffect(() => { const esc = (e: KeyboardEvent) => e.key === "Escape" && close(); window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [close]);
  return <div className="modal-layer search-layer" onMouseDown={close}><div className="command-palette" onMouseDown={e => e.stopPropagation()}><div className="command-input"><Search size={19} /><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search assets, markets, or features..." /><kbd>ESC</kbd></div><div className="command-results"><small>QUICK NAVIGATION</small>{(["Markets", "Portfolio", "AI Analysis", "Watchlist"] as Page[]).filter(p => p.toLowerCase().includes(query.toLowerCase())).map(p => <button key={p} onClick={() => { navigate(p); close(); }}>{iconMap[p]}<span>{p}</span><ChevronRight size={14} /></button>)}<small>POPULAR ASSETS</small>{assets.slice(0, 3).filter(a => `${a.name}${a.symbol}`.toLowerCase().includes(query.toLowerCase())).map(a => <button key={a.symbol}><AssetIcon asset={a} size={26} /><span>{a.name} <small>{a.symbol}</small></span><b>${a.price.toLocaleString()}</b></button>)}</div><div className="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span></div></div></div>;
}

function ToastMessage({ toast, close }: { toast: Exclude<Toast, null>; close: () => void }) {
  useEffect(() => { const id = window.setTimeout(close, 3500); return () => clearTimeout(id); }, [close]);
  return <div className="toast"><i><Check size={14} /></i><span><b>{toast.title}</b><small>{toast.body}</small></span><button onClick={close}><X size={14} /></button></div>;
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: mode === "register" ? name : undefined, email, password }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Authentication failed");
      onAuthenticated();
    } catch (err) { setError(err instanceof Error ? err.message : "Authentication failed"); }
    finally { setLoading(false); }
  };
  return <div className="auth-page"><div className="auth-ambient one" /><div className="auth-ambient two" /><section className="auth-brand-side"><Brand /><div><span className="eyebrow"><Sparkles size={12} /> INSTITUTIONAL-GRADE INTELLIGENCE</span><h1>Trade with a clearer<br /><em>point of view.</em></h1><p>Real-time market context, portfolio intelligence, and multi-model AI chart analysis in one secure terminal.</p><div className="auth-proof"><div><BrainCircuit size={18} /><span><b>Multi-model AI</b><small>Compare Gemini, GPT & Claude</small></span></div><div><ShieldCheck size={18} /><span><b>Private by design</b><small>Encrypted keys & secure sessions</small></span></div><div><Activity size={18} /><span><b>Live market context</b><small>Crypto, stocks, forex & more</small></span></div></div></div><small>AI-generated analysis is not financial advice. Trading involves risk.</small></section><section className="auth-form-side"><div className="auth-card"><div className="auth-mobile-brand"><Brand /></div><span className="auth-icon"><LockKeyhole size={20} /></span><h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2><p>{mode === "login" ? "Sign in to access your trading workspace." : "Start building your intelligent market workspace."}</p><div className="auth-tabs"><button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button><button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button></div><form onSubmit={submit}>{mode === "register" && <label>Full name<div><UserRound size={15} /><input value={name} onChange={e => setName(e.target.value)} placeholder="Alex Stone" autoComplete="name" required /></div></label>}<label>Email address<div><MessageSquareText size={15} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required /></div></label><label>Password<div><LockKeyhole size={15} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="10+ characters" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={10} required /></div></label>{error && <div className="auth-error"><CircleHelp size={13} />{error}</div>}<button className="auth-submit" disabled={loading}>{loading ? <RefreshCw className="spin" size={16} /> : <LockKeyhole size={15} />}{loading ? "Securing session..." : mode === "login" ? "Sign in securely" : "Create secure account"}<ArrowRight size={15} /></button></form><div className="auth-security"><ShieldCheck size={13} /> Protected by HTTP-only sessions and rate limiting</div></div></section></div>;
}

export default function App() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [page, setPage] = useState<Page>("Dashboard");
  const [sidebar, setSidebar] = useState(false);
  const [search, setSearch] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  useEffect(() => { void fetch("/api/auth/me").then(response => setAuthenticated(response.ok || import.meta.env.DEV)).catch(() => setAuthenticated(import.meta.env.DEV)); }, []);
  useEffect(() => { const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, []);
  const content = useMemo(() => {
    if (page === "Dashboard") return <Dashboard goAI={() => setPage("AI Analysis")} notify={setToast} />;
    if (page === "AI Analysis") return <AIAnalysisCenter />;
    if (page === "Markets") return <MarketsPage notify={setToast} />;
    if (page === "Portfolio") return <PortfolioPage />;
    if (page === "Watchlist") return <div><div className="page-heading"><div><span className="eyebrow"><Star size={12} /> WATCHLIST</span><h2>Your market radar</h2><p>Follow the assets that matter to your strategy.</p></div></div><Watchlist full onSelect={() => setToast({ title: "Asset selected", body: "Opening market details." })} /></div>;
    if (page === "Alerts") return <AlertsPage notify={setToast} />;
    if (page === "Administration") return <AdministrationPage notify={setToast} />;
    return <div><div className="page-heading"><div><span className="eyebrow"><History size={12} /> TRANSACTION HISTORY</span><h2>Every move, accounted for</h2><p>Review and export your complete trading activity.</p></div><button className="secondary-btn"><Download size={14} /> Export CSV</button></div><Transactions full /></div>;
  }, [page]);
  if (authenticated === null) return <div className="auth-loading"><Brand /><RefreshCw className="spin" size={19} /><span>Securing your workspace...</span></div>;
  if (!authenticated) return <AuthScreen onAuthenticated={() => setAuthenticated(true)} />;
  return <div className="app-shell"><Sidebar page={page} setPage={setPage} open={sidebar} close={() => setSidebar(false)} /><div className="app-main"><Header title={page} toggleSidebar={() => setSidebar(true)} onSearch={() => setSearch(true)} onSignOut={() => { void fetch("/api/auth/logout", { method: "POST" }); setAuthenticated(false); }} /><main className="content">{content}<footer className="app-footer"><span>© 2026 TradeNova Intelligence</span><p><ShieldCheck size={12} /> Bank-grade security <i /> Systems operational</p></footer></main></div>{search && <SearchOverlay close={() => setSearch(false)} navigate={setPage} />}{toast && <ToastMessage toast={toast} close={() => setToast(null)} />}</div>;
}
