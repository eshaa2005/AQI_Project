import React from 'react';
import { PageView } from '../../types';
import { Download, Sparkles, MapPin, Search } from 'lucide-react';
import hotspotsData from '../../data/district_hotspots.json';

interface HeaderProps {
  currentPage: PageView;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onOpenInfoModal: () => void;
}

const pageTitles: Record<PageView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Statewide Atmospheric Intelligence Overview',
    subtitle: 'Comprehensive geospatial assessment of HCHO hotspots, satellite data coverage, and rural air monitoring challenges across Maharashtra.',
  },
  'rural-explorer': {
    title: 'Rural & Unmonitored Area Air-Quality Explorer',
    subtitle: 'Evaluate data availability, satellite column density, and scientific feasibility of AQI estimation for remote locations without CPCB ground stations.',
  },
  hotspots: {
    title: 'Maharashtra District HCHO Hotspot Analysis',
    subtitle: 'District-level tropospheric formaldehyde rankings derived from Sentinel-5P TROPOMI satellite observations (2025).',
  },
  'mumbai-aqi': {
    title: 'Mumbai AQI, Meteorology & Model Evaluation',
    subtitle: 'Analysis of daily ground-truth AQI, ERA5 weather variables, matched satellite HCHO, and Random Forest predictions.',
  },
  'model-perf': {
    title: 'Model Performance, Feature Attribution & Architecture',
    subtitle: 'Scientific benchmarking of Random Forest vs Persistence baseline, feature importance decomposition, and rural transferability limitations.',
  },
  'data-catalog': {
    title: 'Data Sources, Provenance & Transparency',
    subtitle: 'Complete technical documentation of datasets, satellite sensors, temporal/spatial resolutions, column definitions, and integrity checks.',
  },
};

const Header: React.FC<HeaderProps> = ({
  currentPage,
  selectedDistrict,
  onSelectDistrict,
  onOpenInfoModal,
}) => {
  const currentInfo = pageTitles[currentPage];

  const handleExportCSV = () => {
    // Generate and trigger download of hotspots ranking
    const headers = ['Rank', 'District', 'Zone', 'Type', 'Annual_Mean_HCHO_mol_m2', 'Min_HCHO', 'Max_HCHO', 'Total_Images', 'CPCB_Stations'];
    const rows = hotspotsData.map(d => [
      d.rank,
      `"${d.district}"`,
      `"${d.zone}"`,
      `"${d.type}"`,
      d.annual_mean_hcho,
      d.min_hcho,
      d.max_hcho,
      d.total_satellite_images,
      d.cpcb_stations
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Maharashtra_HCHO_Hotspots_2025_Export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <header className="bg-white border-b border-slate-200/80 px-6 py-4 w-full transition-all">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {currentInfo.title}
            </h2>
            {/* <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
              { Observation Year 2025
            </span> }  */}
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
            {currentInfo.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick District Selector */}
          <div className="relative">
            <select
              value={selectedDistrict}
              onChange={(e) => onSelectDistrict(e.target.value)}
              className="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-medium rounded-xl pl-8 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 cursor-pointer shadow-sm transition-all"
            >
              {hotspotsData.map((d) => (
                <option key={d.district} value={d.district}>
                  {d.district} (#{d.rank} • {d.cpcb_stations > 0 ? `${d.cpcb_stations} Stn` : '0 Stn (Rural)'})
                </option>
              ))}
            </select>
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Export Data Button */}
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 shadow-sm transition-all"
            title="Download Maharashtra HCHO Dataset as CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Project Details / Help Modal Trigger */}
          <button
            onClick={onOpenInfoModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-sm shadow-teal-500/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Project Scope</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
