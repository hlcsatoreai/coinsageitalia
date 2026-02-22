import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import MoneyMakerCard from './components/MoneyMakerCard';
import { CoinData, MoneyMakerSignal, GlobalData } from './types';
import { generateMoneyMakerSignals, checkMarketHealth, analyzeMarketTrends } from './services/aiService';
import { Activity, Globe, Gauge, RefreshCw, Zap, ShieldAlert, Radar, TrendingUp, Sparkles, Bitcoin, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

export default function App() {
  // Stati principali
  const [activeTab, setActiveTab] = useState('dashboard');
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [globalData, setGlobalData] = useState<GlobalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  // Stati per funzioni avanzate
  const [signals, setSignals] = useState<MoneyMakerSignal[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [trendSettore, setTrendSettore] = useState('Analisi in corso...');
  const [healthStatus, setHealthStatus] = useState({ isDefensive: false, message: '' });
  const [whatToBuy, setWhatToBuy] = useState<{ name: string; price: number; reason: string } | null>(null);
  const [isAnalyzingBuy, setIsAnalyzingBuy] = useState(false);

  // Funzione Fetch Pulita (come richiesto)
  const fetchMarketData = async (includeAI = false) => {
    try {
      // Usiamo il proxy per evitare errori CORS, ma puntiamo ai dati richiesti (Top 10 in EUR)
      const response = await fetch('/api/proxy/coins?per_page=10&vs_currency=eur');
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      setCoins(data);
      setError(false);

      // Carichiamo anche i dati globali per le statistiche
      const globalRes = await fetch('/api/proxy/global');
      if (globalRes.ok) {
        const gData = await globalRes.json();
        const finalGlobal = gData.data || gData;
        setGlobalData(finalGlobal);
        
        // Analisi salute mercato via AI (solo se richiesto o al primo avvio)
        if (includeAI) {
          const health = await checkMarketHealth(finalGlobal);
          setHealthStatus(health);
        }
      }

      // Analisi trend via AI (solo se richiesto o al primo avvio)
      if (data.length > 0 && includeAI) {
        const trend = await analyzeMarketTrends(data);
        setTrendSettore(trend);
      }

    } catch (err: any) {
      console.error('Errore fetch:', err.message);
      // Se l'errore è 429 (Rate Limit), mostriamo un messaggio specifico ma teniamo i dati vecchi
      if (err.message.includes('429')) {
        console.warn('CoinGecko Rate Limit hit. Usando dati in cache o attendendo...');
        // Non resettiamo i dati se li abbiamo già
        if (coins.length > 0) {
          setError(true); // Mostriamo comunque lo stato di "aggiornamento in corso"
          return;
        }
      }
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // Aggiornamento automatico: Prezzi ogni 30s, AI ogni 5 minuti
  useEffect(() => {
    fetchMarketData(true); // Primo avvio con AI
    
    const priceInterval = setInterval(() => fetchMarketData(false), 30000);
    const aiInterval = setInterval(() => fetchMarketData(true), 300000);
    
    return () => {
      clearInterval(priceInterval);
      clearInterval(aiInterval);
    };
  }, []);

  // Funzione per rilevare inefficienze
  const handleScan = async () => {
    if (coins.length === 0) return;
    setIsScanning(true);
    try {
      const result = await generateMoneyMakerSignals(coins);
      setSignals(result);
    } catch (err) {
      console.error('Errore scansione:', err);
    } finally {
      setIsScanning(false);
    }
  };

  // Funzione "Cosa Compro Ora?"
  const handleWhatToBuy = async () => {
    if (coins.length === 0) return;
    setIsAnalyzingBuy(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Analizza queste 10 monete e dimmi UN SOLO nome da comprare ORA in Euro (€). 
      Spiegalo come a un amico: "Compra questa perché ne parlano tutti e le balene stanno comprando".
      Dati: ${coins.map(c => `${c.name}: €${c.current_price}`).join(', ')}
      Restituisci JSON: { "name": string, "price": number, "reason": string }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });
      
      const result = JSON.parse(response.text || "{}");
      setWhatToBuy(result);
    } catch (err) {
      console.error('Errore analisi acquisto:', err);
    } finally {
      setIsAnalyzingBuy(false);
    }
  };

  const btc = coins.find(c => c.symbol.toLowerCase() === 'btc');

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Barra di Stato Superiore */}
        <div className="mb-8 bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-amber-500/20 rounded-lg">
              <TrendingUp className="text-amber-500 w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-0.5">Sveglia del Trend</span>
              <span className="text-sm font-bold text-white">
                {error ? (
                  <span className="text-coral-500 animate-pulse">Aggiornamento prezzi in corso..</span>
                ) : (
                  <>Oggi i capitali si muovono verso: <span className="text-amber-500 uppercase">[{trendSettore}]</span></>
                )}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-950/50 rounded-xl border border-slate-800">
            <div className={`w-2 h-2 rounded-full ${error ? 'bg-coral-500 animate-ping' : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {error ? 'Connessione Instabile' : 'Radar Real-Time Attivo'}
            </span>
          </div>
        </div>

        {/* Avviso Modalità Difensiva */}
        <AnimatePresence>
          {healthStatus.isDefensive && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8 bg-amber-500/10 border border-amber-500/30 p-5 rounded-2xl flex items-center gap-5"
            >
              <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                <ShieldAlert className="text-slate-950 w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-amber-500 uppercase tracking-widest text-xs mb-1">⚠️ Attenzione: Modalità Difensiva</h3>
                <p className="text-amber-200/70 text-sm font-medium">{healthStatus.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header Principale */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-emerald-500/10 rounded-3xl border border-emerald-500/20 shadow-inner">
              <Radar className="text-emerald-500 w-10 h-10 animate-pulse" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white tracking-tighter">CoinSage <span className="text-emerald-500">Italia</span></h1>
              <p className="text-slate-400 font-medium mt-1">Intelligence Finanziaria in Tempo Reale (€)</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button 
              onClick={() => fetchMarketData(true)}
              className="flex-1 md:flex-none p-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all hover:border-slate-700 flex items-center justify-center gap-3"
            >
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              <span className="text-xs font-black uppercase tracking-widest">Sync</span>
            </button>
            <button
              onClick={handleScan}
              disabled={isScanning || loading}
              className="flex-[2] md:flex-none flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-amber-500/20 active:scale-95 group"
            >
              <Zap size={20} className="group-hover:scale-125 transition-transform" />
              RILEVA OPPORTUNITÀ
            </button>
          </div>
        </header>

        {/* Griglia Statistiche */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard 
            title="Bitcoin (BTC)" 
            value={btc ? `€${btc.current_price.toLocaleString()}` : '---'} 
            change={btc?.price_change_percentage_24h}
            icon={<Bitcoin className="text-orange-500" />}
            isGolden
          />
          <StatCard 
            title="Sentiment Mercato" 
            value="7 / 100" 
            icon={<Gauge className="text-coral-500" />}
            isFearGreed
          />
          <StatCard 
            title="Dominanza BTC" 
            value={globalData ? `${globalData.market_cap_percentage.btc.toFixed(1)}%` : '---'} 
            icon={<Activity className="text-blue-500" />}
          />
          <StatCard 
            title="Volume Globale 24h" 
            value={globalData ? `€${(globalData.total_volume.eur / 1e9).toFixed(1)}B` : '---'} 
            icon={<Globe className="text-emerald-500" />}
          />
        </div>

        {/* Sezione Cosa Compro Ora */}
        <section className="mb-16">
          <div className="glass-card p-8 border-emerald-500/20 relative overflow-hidden bg-emerald-500/5">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Coins size={120} className="text-emerald-500" />
            </div>
            <div className="relative z-10">
              <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                <Zap className="text-emerald-500" />
                Cosa Compro Ora?
              </h3>
              
              <AnimatePresence mode="wait">
                {whatToBuy ? (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                      <div className="text-5xl font-black text-emerald-500 tracking-tighter">{whatToBuy.name}</div>
                      <div className="text-2xl font-black text-white bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
                        €{whatToBuy.price.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-slate-300 italic text-lg leading-relaxed max-w-2xl">"{whatToBuy.reason}"</p>
                    <button 
                      onClick={handleWhatToBuy}
                      className="text-xs font-black text-emerald-500 hover:text-emerald-400 transition-colors uppercase tracking-[0.2em]"
                    >
                      Chiedi un'altra analisi
                    </button>
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    <p className="text-slate-400 font-medium text-lg">L'AI analizzerà il mercato per darti UN SOLO nome su cui puntare ora.</p>
                    <button 
                      onClick={handleWhatToBuy}
                      disabled={isAnalyzingBuy || loading}
                      className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-10 py-4 rounded-2xl font-black transition-all shadow-xl shadow-emerald-500/20 active:scale-95 flex items-center gap-3"
                    >
                      {isAnalyzingBuy ? <RefreshCw className="animate-spin" /> : <Zap />}
                      ANALIZZA MERCATO ORA
                    </button>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Sezione Money Maker */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <Sparkles className="text-amber-500 w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase tracking-widest">Money Maker Signals</h2>
            </div>
            <div className="hidden sm:block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
              Analisi Algoritmica Top 10 Asset
            </div>
          </div>
          
          {isScanning ? (
            <div className="py-24 flex flex-col items-center justify-center glass-card border-dashed border-slate-800 bg-slate-900/20">
              <div className="relative mb-6">
                <RefreshCw className="w-12 h-12 text-amber-500 animate-spin" />
                <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-500 w-4 h-4" />
              </div>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Scansione inefficienze in corso...</p>
            </div>
          ) : signals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {signals.map((signal, index) => (
                <MoneyMakerCard key={`${signal.id}-${index}`} signal={signal} />
              ))}
            </div>
          ) : (
            <div className="py-16 flex flex-col items-center justify-center glass-card border-dashed border-slate-800 text-center bg-slate-900/10">
              <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mb-6 border border-slate-800 shadow-inner">
                <Radar className="text-slate-700 w-10 h-10" />
              </div>
              <h3 className="text-white font-black uppercase tracking-widest text-sm mb-2">Nessun Segnale Attivo</h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto font-medium">
                Premi il tasto dorato per avviare l'analisi delle inefficienze di mercato.
              </p>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-20 pt-10 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-xs font-bold uppercase tracking-widest">
          <p>© 2026 CoinSage Italia - Intelligence Finanziaria in Euro (€)</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-emerald-500 transition-colors">Sicurezza</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">API Status</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Supporto</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
