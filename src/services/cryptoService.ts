import { CoinData, GlobalData } from '../types';

// Mock data as fallback if API fails
const MOCK_COINS: CoinData[] = [
  { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png', current_price: 68420, price_change_percentage_24h: -1.2, price_change_percentage_7d_in_currency: -2.5, market_cap: 1300000000000, total_volume: 35000000000, circulating_supply: 19000000, ath: 73000, ath_change_percentage: -6.2 },
  { id: 'ondo', symbol: 'ondo', name: 'Ondo Finance', image: 'https://assets.coingecko.com/coins/images/34611/large/ondo.png', current_price: 0.78, price_change_percentage_24h: 5.4, price_change_percentage_7d_in_currency: 12.1, market_cap: 1100000000, total_volume: 150000000, circulating_supply: 1400000000, ath: 1.05, ath_change_percentage: -25 },
  { id: 'near', symbol: 'near', name: 'Near Protocol', image: 'https://assets.coingecko.com/coins/images/10365/large/near.png', current_price: 4.12, price_change_percentage_24h: -2.1, price_change_percentage_7d_in_currency: -5.4, market_cap: 4500000000, total_volume: 200000000, circulating_supply: 1000000000, ath: 20.4, ath_change_percentage: -80 },
  { id: 'render', symbol: 'render', name: 'Render', image: 'https://assets.coingecko.com/coins/images/11636/large/render.png', current_price: 6.45, price_change_percentage_24h: 3.2, price_change_percentage_7d_in_currency: 8.9, market_cap: 2500000000, total_volume: 120000000, circulating_supply: 380000000, ath: 13.5, ath_change_percentage: -52 },
  { id: 'sui', symbol: 'sui', name: 'Sui', image: 'https://assets.coingecko.com/coins/images/26375/large/sui_logo.png', current_price: 1.85, price_change_percentage_24h: 8.7, price_change_percentage_7d_in_currency: 15.2, market_cap: 2200000000, total_volume: 300000000, circulating_supply: 1200000000, ath: 2.18, ath_change_percentage: -15 },
];

const MOCK_GLOBAL: GlobalData = {
  active_cryptocurrencies: 12000,
  total_market_cap: { usd: 2500000000000 },
  total_volume: { usd: 85000000000 },
  market_cap_percentage: { btc: 52.4 },
  market_cap_change_percentage_24h_usd: -0.5,
  updated_at: Date.now()
};

export const fetchTopCoins = async (count: number = 10): Promise<CoinData[]> => {
  try {
    const response = await fetch(`/api/proxy/coins?per_page=${count}&vs_currency=eur`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Fetch failed:', error);
    throw error;
  }
};

export const fetchGlobalData = async (): Promise<GlobalData | null> => {
  try {
    const response = await fetch('/api/proxy/global');
    if (!response.ok) throw new Error('Global API Error');
    const data = await response.json();
    return data.data || data;
  } catch (error) {
    console.error('Global fetch failed:', error);
    return null;
  }
};
