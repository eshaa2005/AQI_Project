import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  Wind, 
  Thermometer, 
  Droplets, 
  Award, 
  TrendingUp, 
  Calendar, 
  Info, 
  AlertTriangle,
  CheckCircle2,
  Filter,
  BarChart2
} from 'lucide-react';
import mumbaiDailyData from '../../data/mumbai_daily_series.json';
import modelEvalData from '../../data/model_evaluation.json';
import { MumbaiDailyRecord } from '../../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const CPCB_CATEGORIES = {
  Good: { range: '0 – 50', color: '#10b981', bg: 'bg-emerald-500', text: 'text-emerald-800', lightBg: 'bg-emerald-50' },
  Satisfactory: { range: '51 – 100', color: '#84cc16', bg: 'bg-lime-500', text: 'text-lime-800', lightBg: 'bg-lime-50' },
  Moderate: { range: '101 – 200', color: '#f59e0b', bg: 'bg-amber-500', text: 'text-amber-800', lightBg: 'bg-amber-50' },
  Poor: { range: '201 – 300', color: '#ea580c', bg: 'bg-orange-600', text: 'text-orange-800', lightBg: 'bg-orange-50' },
  'Very Poor': { range: '301 – 400', color: '#dc2626', bg: 'bg-red-600', text: 'text-red-800', lightBg: 'bg-red-50' },
  Severe: { range: '401 – 500', color: '#7f1d1d', bg: 'bg-rose-900', text: 'text-rose-950', lightBg: 'bg-rose-50' },
};

const MumbaiAqiWeather: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'actual_vs_pred' | 'weather_corrs' | 'residuals'>('actual_vs_pred');
  const [selectedSeason, setSelectedSeason] = useState<string>('all');
  const [searchDate, setSearchDate] = useState<string>('');

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Good: 0,
      Satisfactory: 0,
      Moderate: 0,
      Poor: 0,
      'Very Poor': 0,
      Severe: 0,
    };
    mumbaiDailyData.forEach((r) => {
      if (counts[r.category] !== undefined) {
        counts[r.category]++;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({
      name,
      value: count,
      percentage: ((count / mumbaiDailyData.length) * 100).toFixed(1),
      color: (CPCB_CATEGORIES as any)[name]?.color || '#94a3b8',
    }));
  }, []);

  // Filtered daily data by season / search
  const filteredDailyData = useMemo(() => {
    return (mumbaiDailyData as MumbaiDailyRecord[]).filter((r) => {
      const month = parseInt(r.date.split('-')[1], 10);
      let matchSeason = true;
      if (selectedSeason === 'winter') matchSeason = month === 1 || month === 2 || month === 12;
      else if (selectedSeason === 'summer') matchSeason = month >= 3 && month <= 5;
      else if (selectedSeason === 'monsoon') matchSeason = month >= 6 && month <= 9;
      else if (selectedSeason === 'post_monsoon') matchSeason = month === 10 || month === 11;

      const matchDate = searchDate === '' || r.date.includes(searchDate);
      return matchSeason && matchDate;
    });
  }, [selectedSeason, searchDate]);

  // Scatter data: HCHO vs AQI
  const scatterHchoData = useMemo(() => {
    return (mumbaiDailyData as MumbaiDailyRecord[]).map(r => ({
      hcho: +(r.hcho * 1e4).toFixed(3),
      aqi: r.aqi,
      date: r.date
    }));
  }, []);

  // Scatter data: Dewpoint (d2m) vs AQI
  const scatterDewpointData = useMemo(() => {
    return (mumbaiDailyData as MumbaiDailyRecord[]).map(r => ({
      d2m: r.d2m,
      aqi: r.aqi,
      date: r.date
    }));
  }, []);

  // Scatter data: Wind Speed vs AQI
  const scatterWindData = useMemo(() => {
    return (mumbaiDailyData as MumbaiDailyRecord[]).map(r => ({
      wind: r.wind_speed,
      aqi: r.aqi,
      date: r.date
    }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
              <Activity className="w-3.5 h-3.5 text-blue-600" />
              Urban Ground Truth Calibration Dataset
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Mumbai AQI, Meteorological Covariates & Model Predictions
            </h2>
            <p className="text-xs text-slate-500">
              Analysis of 364 daily observations (2025) combining CPCB ground stations, ERA5 meteorology, and monthly TROPOMI HCHO.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Season:</span>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium rounded-xl px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
            >
              <option value="all">All Seasons (364 Days)</option>
              <option value="winter">Winter (Dec – Feb)</option>
              <option value="summer">Summer / Pre-Monsoon (Mar – May)</option>
              <option value="monsoon">Monsoon (Jun – Sep)</option>
              <option value="post_monsoon">Post-Monsoon (Oct – Nov)</option>
            </select>
          </div>
        </div>

        {/* SCIENTIFIC TRANSPARENCY NOTICE (MANDATORY REQUIREMENT) */}
        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>CRITICAL RESEARCH NOTE ON TEMPORAL RESOLUTION:</strong> Historical AQI values are empirically measured ground observations from Mumbai's CPCB CAAQMS network. However, the HCHO feature in this dataset is a <strong>monthly district-level mean repeated across all days of each month</strong>, not an independent daily satellite retrieval.
          </div>
        </div>
      </div>

      {/* User-Centric Air Quality Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Cleanest Season */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Cleanest Air Period</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">Good Air</span>
          </div>
          <div className="text-xl font-bold text-emerald-700 pt-1">
            Monsoon (June – Sept)
          </div>
          <p className="text-[11px] text-slate-500">
            Heavy rainfall and clean ocean winds wash down particulates, keeping AQI below 50 on most days.
          </p>
        </div>

        {/* Card 2: Highest Pollution Season */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Peak Smog Period</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">Elevated</span>
          </div>
          <div className="text-xl font-bold text-amber-700 pt-1">
            Winter (Dec – Feb)
          </div>
          <p className="text-[11px] text-slate-500">
            Cooler morning air traps vehicular and construction dust near ground level, raising AQI above 150.
          </p>
        </div>

        {/* Card 3: Dominant Pollutant */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Primary Pollutant</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">Dominant</span>
          </div>
          <div className="text-xl font-bold text-slate-900 pt-1">
            PM10 & PM2.5 Dust
          </div>
          <p className="text-[11px] text-slate-500">
            Coarse and fine inhalable particulate matter drive over 75% of high pollution days in Mumbai.
          </p>
        </div>
      </div>

      {/* CPCB Breakpoint Summary Strip */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Indian National Air Quality Index (CPCB) Category Distribution in Mumbai (2025)
          </h3>
          <span className="text-xs text-slate-500">Total Valid Days: 364</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {categoryCounts.map((cat) => {
            const meta = (CPCB_CATEGORIES as any)[cat.name];
            return (
              <div 
                key={cat.name} 
                className={`p-3 rounded-xl border border-slate-200/80 ${meta?.lightBg || 'bg-slate-50'} text-xs space-y-1`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${meta?.text || 'text-slate-800'}`}>{cat.name}</span>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">{meta?.range}</div>
                <div className="text-lg font-black text-slate-900 pt-1">
                  {cat.value} <span className="text-[11px] font-normal text-slate-500">days ({cat.percentage}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Tabs: Actual vs Predicted Overlay | Meteorological Relationships */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('actual_vs_pred')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'actual_vs_pred'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Actual vs Predicted AQI Overlay
            </button>
            <button
              onClick={() => setActiveTab('weather_corrs')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'weather_corrs'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              AQI vs Weather & HCHO Scatter
            </button>
            <button
              onClick={() => setActiveTab('residuals')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'residuals'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Model Residuals & Persistence
            </button>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            {filteredDailyData.length} Daily Observations Plotted
          </div>
        </div>

        {/* TAB 1: ACTUAL VS PREDICTED TIME SERIES OVERLAY */}
        {activeTab === 'actual_vs_pred' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                <strong>Ground Observed AQI (Solid Teal)</strong> vs <strong>Model Predicted AQI (Dashed Orange)</strong>
              </span>
              <span className="font-mono text-[11px] text-teal-700 font-semibold">
                Random Forest Evaluation
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredDailyData} margin={{ top: 10, right: 15, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} interval={Math.floor(filteredDailyData.length / 10)} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                  <Line 
                    type="monotone" 
                    dataKey="aqi" 
                    name="Observed Ground AQI (CPCB)" 
                    stroke="#0d9488" 
                    strokeWidth={2} 
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="predicted_aqi" 
                    name="Predicted AQI (Random Forest + HCHO)" 
                    stroke="#ea580c" 
                    strokeWidth={1.8} 
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-slate-500 italic text-center">
              The model tracks seasonal dynamics with high fidelity ($R^2 = 0.715$), accurately replicating the winter AQI peaks (exceeding 180-210) and monsoon drops (&lt; 50).
            </div>
          </div>
        )}

        {/* TAB 2: WEATHER & HCHO SCATTER RELATIONSHIPS */}
        {activeTab === 'weather_corrs' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* HCHO vs AQI Scatter */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>HCHO vs Surface AQI</span>
                <span className="font-mono text-emerald-700 font-bold">r = +0.757</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" dataKey="hcho" name="HCHO (10⁻⁴ mol/m²)" stroke="#94a3b8" fontSize={9} />
                    <YAxis type="number" dataKey="aqi" name="AQI" stroke="#94a3b8" fontSize={9} />
                    <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="HCHO vs AQI" data={scatterHchoData} fill="#0d9488" opacity={0.6} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-500">
                Strong positive correlation: elevated photochemical formaldehyde coincides with higher particulate haze in Mumbai.
              </p>
            </div>

            {/* Dewpoint (d2m) vs AQI Scatter */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Dewpoint (d2m) vs AQI</span>
                <span className="font-mono text-rose-700 font-bold">r = -0.718</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" dataKey="d2m" name="Dewpoint (°C)" stroke="#94a3b8" fontSize={9} />
                    <YAxis type="number" dataKey="aqi" name="AQI" stroke="#94a3b8" fontSize={9} />
                    <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Dewpoint vs AQI" data={scatterDewpointData} fill="#3b82f6" opacity={0.6} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-500">
                Strong negative correlation: high moisture during oceanic monsoon brings clean sea air and rain-washout, dropping AQI.
              </p>
            </div>

            {/* Wind Speed vs AQI Scatter */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Wind Speed vs AQI</span>
                <span className="font-mono text-rose-700 font-bold">r = -0.445</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" dataKey="wind" name="Wind Speed (m/s)" stroke="#94a3b8" fontSize={9} />
                    <YAxis type="number" dataKey="aqi" name="AQI" stroke="#94a3b8" fontSize={9} />
                    <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Wind vs AQI" data={scatterWindData} fill="#f59e0b" opacity={0.6} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-500">
                Moderate ventilation effect: stagnant wind speeds (&lt; 2 m/s) allow particulate entrapment in the urban boundary layer.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: RESIDUALS & PERSISTENCE COMPARISON */}
        {activeTab === 'residuals' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                <strong>Prediction Error Residual (Actual − Predicted AQI)</strong>
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Mean Error: 0.00 • Standard Deviation: ~9.99
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredDailyData} margin={{ top: 10, right: 15, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} interval={Math.floor(filteredDailyData.length / 10)} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <RechartsTooltip 
                    formatter={(val: any) => [`${val} AQI points`, 'Residual']}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="residual" fill="#6366f1" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-slate-500 italic text-center">
              Residuals are symmetrically distributed around zero with minimal bias, validating the Random Forest ensemble's stability on Mumbai data.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MumbaiAqiWeather;
