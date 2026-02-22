import React from 'react';
import { MoneyMakerSignal } from '../types';
import { Target, ShieldCheck, ArrowUpRight, TrendingUp, Zap, Info, Wallet, Building2, AlertTriangle, Activity } from 'lucide-react';
import { motion } from 'motion/react';

interface MoneyMakerCardProps {
  signal: MoneyMakerSignal;
}

const MoneyMakerCard: React.FC<MoneyMakerCardProps> = ({ signal }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden border-slate-800 hover:border-amber-500/30 transition-all group relative"
    >
      {signal.isWhaleAlert && (
        <div className="absolute top-0 left-0 right-0 bg-amber-500 py-1 text-center">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-950">
            🚨 MOVIMENTO BALENE RILEVATO!
          </span>
        </div>
      )}

      <div className={`p-5 border-b border-slate-800 flex justify-between items-center ${signal.isWhaleAlert ? 'mt-6' : ''} bg-slate-900/30`}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 font-bold border border-amber-500/20">
            {signal.symbol[0].toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-white group-hover:text-amber-400 transition-colors">{signal.coinName}</h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{signal.symbol}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-emerald-500 font-black text-lg">+{signal.potential}%</div>
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Potenziale</div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Compra a</div>
            <div className="text-sm font-black text-white">€{signal.entryPrice.toLocaleString()}</div>
          </div>
          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Vendi a</div>
            <div className="text-sm font-black text-emerald-500">€{signal.targetPrice.toLocaleString()}</div>
          </div>
          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Protezione</div>
            <div className="text-sm font-black text-coral-500">€{signal.stopLoss.toLocaleString()}</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <span>Termometro Social</span>
            <span className={signal.sentiment > 70 ? 'text-emerald-500' : 'text-slate-400'}>
              {signal.sentiment > 70 ? 'Euforia' : 'Neutro'}
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${signal.sentiment > 70 ? 'bg-emerald-500' : 'bg-slate-500'}`}
              style={{ width: `${signal.sentiment}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
          {signal.flowType === 'accumulation' ? (
            <>
              <Wallet className="text-emerald-500 w-5 h-5" />
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">
                🚨 ACCUMULO SILENZIOSO: I grandi stanno mettendo in cassaforte!
              </span>
            </>
          ) : signal.flowType === 'distribution' ? (
            <>
              <Building2 className="text-coral-500 w-5 h-5" />
              <span className="text-[10px] font-bold text-coral-500 uppercase tracking-tighter">
                ⚠️ ATTENZIONE: I grandi si preparano a vendere!
              </span>
            </>
          ) : (
            <>
              <Activity className="text-slate-500 w-5 h-5" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                Flusso di capitali stabile
              </span>
            </>
          )}
        </div>

        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-amber-500 mb-2">
            <Info size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Consiglio del Fratello Maggiore</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed italic">
            "{signal.reasoning}"
          </p>
          <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-coral-500 uppercase">
            <AlertTriangle size={12} />
            Se scende sotto €{signal.stopLoss}, vendi tutto e salva i tuoi soldi.
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MoneyMakerCard;
