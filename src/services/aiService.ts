import { GoogleGenAI } from "@google/genai";

// Simple in-memory cache for AI results
const aiCache: Record<string, { data: any; timestamp: number }> = {};
const AI_CACHE_TTL = 300000; // 5 minutes

const getCachedOrFetch = async (key: string, fetchFn: () => Promise<any>) => {
  if (aiCache[key] && Date.now() - aiCache[key].timestamp < AI_CACHE_TTL) {
    return aiCache[key].data;
  }
  try {
    const result = await fetchFn();
    aiCache[key] = { data: result, timestamp: Date.now() };
    return result;
  } catch (error: any) {
    if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
      console.warn(`Gemini Rate Limit hit for ${key}. Returning cached data if available.`);
      if (aiCache[key]) return aiCache[key].data;
    }
    throw error;
  }
};

export const analyzeMarketTrends = async (coins: any[]) => {
  const cacheKey = `trends-${coins.map(c => c.id).join(',')}`;
  
  return getCachedOrFetch(cacheKey, async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `
      Analizza brevemente dove stanno andando i capitali nel mercato crypto oggi basandoti su questi dati:
      ${coins.slice(0, 10).map(c => `${c.name}: ${c.price_change_percentage_24h}%`).join(', ')}
      
      Identifica il settore dominante tra [Settore AI / Meme / Oro Digitale / RWA / Layer 1].
      Rispondi solo con il nome del settore.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });
      return response.text.trim();
    } catch {
      return "Settore AI";
    }
  });
};

export const generateMoneyMakerSignals = async (candidates: any[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const candidatesInfo = candidates.map(c => 
    `${c.name} (${c.symbol.toUpperCase()}): Prezzo €${c.current_price}, Var 24h ${c.price_change_percentage_24h}%, Volume €${c.total_volume}`
  ).join('\n');

  const prompt = `
    Sei un analista esperto di "CoinSage Italia". Parla come un fratello maggiore esperto.
    Analizza queste monete che mostrano inefficienze o volumi anomali:
    ${candidatesInfo}
    
    Usa Google Search per trovare news recenti e sentiment social.
    Genera 3 segnali "Money Maker" in EURO (€).
    
    Per ogni segnale restituisci un JSON:
    - id: id moneta
    - coinName: Nome
    - symbol: Simbolo
    - entryPrice: Prezzo ingresso consigliato in Euro
    - targetPrice: Target vendita in Euro
    - stopLoss: Protezione in Euro
    - potential: % guadagno stimato
    - reasoning: Spiegazione amichevole del perché (Volume Shock, News, Balene)
    - isWhaleAlert: boolean (se volume esploso > 300%)
    - sentiment: 0-100 (euforia)
    - flowType: 'accumulation' | 'distribution' | 'neutral' (basato su volumi)
    
    Rispondi SOLO con un array JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { 
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json" 
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error: any) {
    console.error("Errore Money Maker AI:", error.message);
    if (error.message?.includes('429')) {
      return [{
        id: 'rate-limit',
        coinName: 'Quota Esaurita',
        symbol: 'AI',
        entryPrice: 0,
        targetPrice: 0,
        stopLoss: 0,
        potential: 0,
        reasoning: "Il sistema AI ha raggiunto il limite di richieste. Riprova tra qualche minuto.",
        isWhaleAlert: false,
        sentiment: 50,
        flowType: 'neutral'
      }];
    }
    return [];
  }
};

export const getWhatToBuyNow = async (coins: any[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    Analizza il mercato e dimmi UN SOLO nome di moneta da comprare ORA in Euro (€).
    Spiegalo come a un amico: "Compra questa perché ne parlano tutti e le balene stanno comprando".
    
    Dati: ${coins.slice(0, 10).map(c => `${c.name}: €${c.current_price}`).join(', ')}
    
    Restituisci JSON: { "name": string, "price": number, "reason": string }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    if (error.message?.includes('429')) {
      return { name: "Attendi...", price: 0, reason: "Quota AI esaurita. Riprova tra poco." };
    }
    return null;
  }
};

export const getCopyStrategy = async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    Simula l'analisi dei 10 portafogli più profittevoli della settimana.
    Identifica una mossa comune.
    Restituisci JSON: { "traderName": string, "action": string, "coinName": string, "reason": string }
    In ITALIANO semplice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "{}");
  } catch {
    return null;
  }
};

export const checkMarketHealth = async (globalData: any) => {
  const cacheKey = `health-${globalData.updated_at}`;
  
  return getCachedOrFetch(cacheKey, async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `
      Analizza lo stato di salute del mercato crypto:
      - Dominanza BTC: ${globalData.market_cap_percentage.btc}%
      - Var 24h Cap Totale: ${globalData.market_cap_change_percentage_24h_usd}%
      - Sentiment (Fear & Greed): 7/100 (Estremo Terrore)
      
      Determina se siamo in una situazione di crollo imminente o pericolo sistemico.
      Restituisci un JSON: { "isDefensive": boolean, "message": "Messaggio breve in italiano" }
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });
      return JSON.parse(response.text || '{"isDefensive": false}');
    } catch {
      return { isDefensive: false };
    }
  });
};
