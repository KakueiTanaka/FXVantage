export const CURRENCIES = ["USD", "JPY", "CHF", "EUR", "GBP", "CAD", "MXN", "AUD"] as const;
const ORDER = ["EUR", "GBP", "AUD", "USD", "CAD", "CHF", "JPY", "MXN"];

export function pairSymbol(a: string, b: string) {
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  const base = ia <= ib ? a : b;
  const quote = ia <= ib ? b : a;
  return `${base}${quote}`;
}

export function pairLabel(symbol: string) {
  return `${symbol.slice(0, 3)} / ${symbol.slice(3, 6)}`;
}

export function listSupportedPairs() {
  const pairs: { symbol: string; label: string; base: string; quote: string }[] = [];
  for (let i = 0; i < CURRENCIES.length; i++) {
    for (let j = i + 1; j < CURRENCIES.length; j++) {
      const symbol = pairSymbol(CURRENCIES[i], CURRENCIES[j]);
      pairs.push({ symbol, label: pairLabel(symbol), base: symbol.slice(0, 3), quote: symbol.slice(3, 6) });
    }
  }
  const priority = ["USDJPY", "EURUSD", "GBPUSD", "AUDUSD", "EURJPY", "GBPJPY", "USDCHF", "USDCAD", "USDMXN", "AUDJPY", "CHFJPY", "CADJPY", "EURGBP", "EURAUD", "EURCHF", "EURCAD", "GBPAUD", "GBPCHF", "GBPCAD", "AUDCAD", "AUDCHF", "CADCHF", "EURMXN", "GBPMXN", "AUDMXN", "CADMXN", "CHFMXN"];
  pairs.sort((a, b) => {
    const ia = priority.indexOf(a.symbol);
    const ib = priority.indexOf(b.symbol);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
  return pairs;
}
