export type Asset = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  icon: string;
  color: string;
  marketCap: string;
  volume: string;
};

export const assets: Asset[] = [
  { symbol: "BTC", name: "Bitcoin", price: 67428.31, change: 2.41, icon: "₿", color: "#f7931a", marketCap: "$1.33T", volume: "$28.4B" },
  { symbol: "ETH", name: "Ethereum", price: 3542.18, change: 1.86, icon: "◆", color: "#8b93ff", marketCap: "$425.7B", volume: "$14.1B" },
  { symbol: "SOL", name: "Solana", price: 148.62, change: -0.74, icon: "S", color: "#9e7bff", marketCap: "$68.5B", volume: "$3.2B" },
  { symbol: "BNB", name: "BNB", price: 603.45, change: 0.92, icon: "B", color: "#f3ba2f", marketCap: "$92.8B", volume: "$1.8B" },
  { symbol: "AAPL", name: "Apple Inc.", price: 229.87, change: 1.12, icon: "A", color: "#a9b2bc", marketCap: "$3.49T", volume: "$6.7B" },
  { symbol: "EUR/USD", name: "Euro / U.S. Dollar", price: 1.0864, change: -0.18, icon: "€", color: "#39c6f4", marketCap: "Forex", volume: "$58.1B" },
];

export const portfolioSeries = [
  { time: "Aug 10", value: 110320 }, { time: "", value: 111480 },
  { time: "Aug 11", value: 110940 }, { time: "", value: 113870 },
  { time: "Aug 12", value: 112620 }, { time: "", value: 116480 },
  { time: "Aug 13", value: 115240 }, { time: "", value: 117920 },
  { time: "Aug 14", value: 117100 }, { time: "", value: 120840 },
  { time: "Aug 15", value: 119360 }, { time: "", value: 122960 },
  { time: "Aug 16", value: 124682 },
];

export type Candle = { open: number; close: number; high: number; low: number; volume: number };

export const candles: Candle[] = Array.from({ length: 58 }, (_, i) => {
  const wave = Math.sin(i * 0.54) * 780 + Math.sin(i * 0.17) * 1200;
  const base = 63500 + i * 72 + wave;
  const open = base + Math.sin(i * 1.7) * 380;
  const close = base + Math.cos(i * 1.23) * 460;
  return {
    open,
    close,
    high: Math.max(open, close) + 180 + (i % 5) * 62,
    low: Math.min(open, close) - 170 - (i % 4) * 58,
    volume: 30 + ((i * 19) % 65),
  };
});

export const transactions = [
  { id: "TX-8392", asset: "Bitcoin", symbol: "BTC", type: "Buy", amount: "0.084 BTC", value: "$5,624.18", date: "Today, 10:42", status: "Completed" },
  { id: "TX-8391", asset: "Ethereum", symbol: "ETH", type: "Sell", amount: "1.40 ETH", value: "$4,912.60", date: "Yesterday, 16:20", status: "Completed" },
  { id: "TX-8390", asset: "Solana", symbol: "SOL", type: "Buy", amount: "22.5 SOL", value: "$3,327.75", date: "Aug 14, 09:15", status: "Completed" },
  { id: "TX-8389", asset: "Apple Inc.", symbol: "AAPL", type: "Buy", amount: "8 shares", value: "$1,822.96", date: "Aug 12, 14:31", status: "Completed" },
];

export const modelSignals = [
  { name: "Gemini 2.5", signal: "BUY", confidence: 86, color: "#4285f4" },
  { name: "GPT-4.1", signal: "HOLD", confidence: 71, color: "#20e39a" },
  { name: "Claude 4", signal: "BUY", confidence: 82, color: "#e89058" },
];
