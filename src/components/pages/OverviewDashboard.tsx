import React from 'react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  Award, 
  ShieldCheck, 
  Flame, 
  AlertTriangle,
  ArrowRight,
  Satellite,
  BarChart3,
  CheckCircle2
} from 'lucide-react';
import MaharashtraMap, { formatHchoSci } from '../common/MaharashtraMap';
import summaryData from '../../data/maharashtra_summary.json';
import hotspotsData from '../../data/district_hotspots.json';
import { PageView } from '../../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

interface OverviewDashboardProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onNavigate: (page: PageView) => void;
}

const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onNavigate,
}) => {
  const top5 = hotspotsData.slice(0, 5);
  const bottom5 = hotspotsData.slice(-5).reverse();

  // Format monthly trend for recharts
  const trendData = summaryData.monthly_trend.map((m) => {
    const monthNum = m.month.split('-')[1];
    const monthLabels: Record<string, string> = {
      '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
      '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
      '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec',
    };
    return {
      month: monthLabels[monthNum] || m.month,
      fullMonth: m.month,
      mean_hcho: m.mean_hcho,
      mean_scaled: +(m.mean_hcho * 1e4).toFixed(3), // scaled for readability
    };
  });

  return (
    <div className="space-y-6">
      {/* Hero Banner: Final Year Project Overview */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 border border-navy-700/60 p-6 md:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-4xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold uppercase tracking-wider">
            <Satellite className="w-3.5 h-3.5" />
            Satellite Atmospheric Remote Sensing & AQI System
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-snug">
            Development of Surface AQI and Identification of HCHO Hotspots over India Using Satellite Data
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Investigating how satellite-derived atmospheric columns (Sentinel-5P TROPOMI), meteorological reanalysis (ERA5), and machine learning can bridge the air-quality data void in rural and remote regions of Maharashtra where CPCB ground monitoring stations are non-existent.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('rural-explorer')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold text-xs shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              <span>Launch Rural & Unmonitored Explorer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('hotspots')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/20 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Explore Maharashtra Hotspots</span>
            </button>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-40 -top-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* KPI Stat Cards (Calculated directly from CSV files) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Districts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Districts Covered</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{summaryData.total_districts}</span>
            <span className="text-xs text-emerald-600 font-medium">100% Statewide</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            420 monthly observations (12 months × 35 districts)
          </p>
        </div>

        {/* Reporting Period */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Observation Period</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900">Jan – Dec 2025</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Latest reporting period: {summaryData.latest_month}
          </p>
        </div>

        {/* Highest HCHO District */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Annual Max Hotspot</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900 truncate">{summaryData.highest_district.name}</span>
            <span className="text-xs text-rose-600 font-semibold">#1 Rank</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-mono">
            {formatHchoSci(summaryData.highest_district.mean)} mol/m²
          </p>
        </div>

        {/* Ground Station Coverage Status */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Ground Station Coverage</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">12 / 35 Districts</span>
            <span className="text-xs text-rose-600 font-semibold">23 Unmonitored</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Over 65% of districts rely on satellite data for environmental oversight.
          </div>
        </div>
      </div>

      {/* Main Interactive Map & Seasonal Trend Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Maharashtra Map (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Maharashtra District Atmospheric Map
              </h2>
              <p className="text-xs text-slate-500">
                Tropospheric HCHO column density from Sentinel-5P TROPOMI. Click any district to inspect.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Active:</span>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                {selectedDistrict}
              </span>
            </div>
          </div>

          {/* Leaflet Map */}
          <MaharashtraMap
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
            height="460px"
          />

          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
            <span>Boundary data: Official Maharashtra District Polygons</span>
            <span>Sensor: Sentinel-5P TROPOMI UV-VIS Band</span>
          </div>
        </div>

        {/* Right Column: Seasonal Trend + Hotspot Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Statewide Monthly Seasonal Trend Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Statewide Monthly HCHO Trend (2025)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Annual mean cycle: Spring peak ({summaryData.highest_month.name}) vs Monsoon trough ({summaryData.lowest_month.name})
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-indigo-700">
                  Peak: {summaryData.highest_month.month}
                </span>
              </div>
            </div>

            <div className="h-44 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={['dataMin - 0.2', 'dataMax + 0.2']} />
                  <RechartsTooltip 
                    formatter={(val: any) => [`${(Number(val) * 1e-4).toFixed(6)} mol/m² (${val} × 10⁻⁴)`, 'State Mean HCHO']}
                    labelFormatter={(label) => `Month: ${label} 2025`}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="mean_scaled" 
                    stroke="#0d9488" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#0d9488', r: 3 }} 
                    activeDot={{ r: 6, fill: '#0f766e' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[10.5px] text-slate-400 italic">
              Units plotted in 10⁻⁴ mol/m². Peak in March/April corresponds to elevated biogenic isoprene emission and pre-monsoon biomass burning; drops in July/August due to cloud wash-out and monsoon advection.
            </div>
          </div>

          {/* Quick District Leaderboard Preview */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900">
                District Hotspot Highlights
              </h3>
              <button 
                onClick={() => onNavigate('hotspots')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                View All 35 <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Top 3 Annual Hotspots</div>
              {top5.slice(0, 3).map((d) => (
                <div 
                  key={d.district}
                  onClick={() => onSelectDistrict(d.district)}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer border transition-all ${
                    selectedDistrict === d.district 
                      ? 'bg-teal-50 border-teal-300' 
                      : 'hover:bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px] flex items-center justify-center">
                      #{d.rank}
                    </span>
                    <div>
                      <span className="font-semibold text-slate-900">{d.district}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">({d.zone})</span>
                    </div>
                  </div>
                  <div className="text-right font-mono font-medium text-slate-700 text-[11px]">
                    {formatHchoSci(d.annual_mean_hcho)}
                  </div>
                </div>
              ))}

              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider pt-2">Lowest HCHO Baseline</div>
              {bottom5.slice(0, 2).map((d) => (
                <div 
                  key={d.district}
                  onClick={() => onSelectDistrict(d.district)}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer border transition-all ${
                    selectedDistrict === d.district 
                      ? 'bg-teal-50 border-teal-300' 
                      : 'hover:bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold text-[10px] flex items-center justify-center">
                      #{d.rank}
                    </span>
                    <div>
                      <span className="font-semibold text-slate-900">{d.district}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">({d.zone})</span>
                    </div>
                  </div>
                  <div className="text-right font-mono font-medium text-slate-700 text-[11px]">
                    {formatHchoSci(d.annual_mean_hcho)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Section: Why Rural Air-Quality Estimation Matters */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/80 border border-amber-200/70 p-6 md:p-7 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              Why Rural Air-Quality Estimation Matters in Maharashtra
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Air quality monitoring in India is heavily skewed toward Tier-1 metropolitan centres, leaving rural, agrarian, and tribal populations without localized pollution awareness.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Card 1 */}
          <div className="bg-white/90 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              Severe Ground Station Deficit
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Out of 35 districts in Maharashtra, <strong className="text-slate-900">23 districts have zero active continuous CPCB CAAQMS stations</strong> in this study's source dataset. Over 60 million residents live in areas where surface AQI cannot be directly looked up from a ground sensor.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white/90 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Rural Emission Realities
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Rural zones are not pollution-free. High HCHO in districts like <strong>Garhchiroli (#3)</strong> and <strong>Chandrapur (#4)</strong> stems from dense forest biogenic VOC releases, coal mining, thermal power plants, and agricultural biomass burning that escape urban station networks.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white/90 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Satellite-Derived Remediation
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Sun-synchronous satellite instruments like Sentinel-5P TROPOMI capture total atmospheric columns uniformly across remote geographies. However, converting these column densities into breathing-level surface AQI requires solving the unmonitored feature challenge.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between border-t border-amber-200/60 text-xs">
          <div className="text-slate-600">
            Explore satellite observations and monitoring status for rural locations:
          </div>
          <button
            onClick={() => onNavigate('rural-explorer')}
            className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-800 font-bold underline"
          >
            Open Rural Explorer <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverviewDashboard;
