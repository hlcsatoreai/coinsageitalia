import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ReactNode;
  isFearGreed?: boolean;
  isGolden?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon, isFearGreed, isGolden }) => {
  return (
    <div className={`glass-card p-6 hover:border-slate-700 transition-all duration-300 group ${isGolden ? 'border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.05)]' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl transition-colors ${isGolden ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-800 group-hover:bg-slate-700'}`}>
          {icon}
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${change >= 0 ? 'text-gain' : 'text-loss'}`}>
            {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {Math.abs(change).toFixed(2)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">{title}</p>
        <h3 className={`text-2xl font-black ${isGolden ? 'text-amber-500' : 'text-white'}`}>{value}</h3>
      </div>
      
      {isFearGreed && (
        <div className="mt-4">
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-coral-500 transition-all duration-1000" 
              style={{ width: '7%' }}
            />
          </div>
          <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-tighter text-slate-500">
            <span>Estremo Terrore</span>
            <span>Estrema Avidità</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatCard;
