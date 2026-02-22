export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency: number;
  market_cap: number;
  total_volume: number;
  circulating_supply: number;
  ath: number;
  ath_change_percentage: number;
}

export interface GlobalData {
  active_cryptocurrencies: number;
  total_market_cap: { [key: string]: number };
  total_volume: { [key: string]: number };
  market_cap_percentage: { [key: string]: number };
  market_cap_change_percentage_24h_usd: number;
  updated_at: number;
}

export interface MoneyMakerSignal {
  id: string;
  coinName: string;
  symbol: string;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  potential: number;
  reasoning: string;
  isWhaleAlert: boolean;
  sentiment: number; // 0 to 100
  flowType: 'accumulation' | 'distribution' | 'neutral';
}

export interface CopyStrategy {
  traderName: string;
  action: string;
  coinName: string;
  reason: string;
}
