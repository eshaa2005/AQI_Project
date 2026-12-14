import React from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Flame, 
  Activity, 
  BrainCircuit, 
  Database,
  Satellite,
  Info,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { PageView } from '../../types';

interface SidebarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const navItems: { id: PageView; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string; badgeColor?: string }[] = [
  { 
    id: 'overview', 
    label: 'Overview Dashboard', 
    icon: LayoutDashboard 
  },
  { 
    id: 'rural-explorer', 
    label: 'Rural & Unmonitored Explorer', 
    icon: MapPin, 
    badge: 'CORE FOCUS', 
    badgeColor: 'bg-emerald-500 text-white animate-pulse' 
  },
  { 
    id: 'hotspots', 
    label: 'HCHO Hotspot Analysis', 
    icon: Flame 
  },
  { 
    id: 'mumbai-aqi', 
    label: 'Mumbai AQI & Meteorology', 
    icon: Activity 
  },
  { 
    id: 'model-perf', 
    label: 'Model Performance & Pipeline', 
    icon: BrainCircuit 
  },
  { 
    id: 'data-catalog', 
    label: 'Data Sources & Transparency', 
    icon: Database 
  },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  return (
    <aside className="w-72 bg-navy-900 text-white flex flex-col shrink-0 border-r border-slate-800 h-screen sticky top-0 overflow-y-auto">
      {/* Brand Header */}
      <div className="p-5 border-b border-navy-800">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-navy-900 shadow-lg shadow-teal-500/20 font-black text-xl">
            <Satellite className="w-5 h-5 text-navy-900" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white leading-tight">
              Atmospheric AQI & HCHO
            </h1>
            <p className="text-[11px] text-teal-400 font-medium">
              Maharashtra Satellite System
            </p>
          </div>
        </div>

        <div className="mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 border border-navy-700 text-[11px] text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          <span>Regional Environmental Monitor</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1.5 flex-1">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Analytics & Investigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium transition-all text-left ${
                isActive
                  ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/10 text-teal-300 border border-teal-500/40 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-navy-800/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                <span className="font-medium">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide ${item.badgeColor || 'bg-slate-700 text-slate-200'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Scientific Principle Callout */}
      <div className="p-4 m-3 rounded-xl bg-navy-800/90 border border-navy-700/80 text-[11px] text-slate-300 space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-teal-400">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Research Guardrail</span>
        </div>
        <p className="text-slate-400 leading-relaxed text-[10.5px]">
          Satellite HCHO column density (mol/m²) is <strong className="text-slate-200">not</strong> direct surface AQI. Urban models trained with ground persistence cannot be blindly mapped to unmonitored rural zones without proper covariates.
        </p>
      </div>

      {/* Project Metadata Footer */}
      <div className="p-4 border-t border-navy-800 text-[11px] text-slate-400 flex flex-col gap-1">
        <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
          <span>Coverage: 35 Districts</span>
          <span>Year: 2025</span>
        </div>
        <div className="text-[10px] text-slate-500">
          TROPOMI S5P • CPCB • ERA5
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
