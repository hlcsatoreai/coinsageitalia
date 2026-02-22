import React from 'react';
import { LayoutDashboard, Star, TrendingUp, ShieldAlert, Settings, Radar } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Le Mie Preferite', icon: Star },
    { id: 'market', label: 'Analisi Mercato', icon: TrendingUp },
    { id: 'security', label: 'Sicurezza', icon: ShieldAlert },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 h-screen sticky top-0 flex flex-col bg-slate-950/50 backdrop-blur-xl">
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Radar className="text-slate-950 w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tighter">
            CoinSage <span className="text-emerald-500">Italia</span>
          </h1>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-900 transition-colors">
          <Settings size={20} />
          <span className="font-medium">Impostazioni</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
