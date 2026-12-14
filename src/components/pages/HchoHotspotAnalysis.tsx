import React, { useState, useMemo } from 'react';
import { 
  Flame, 
  MapPin, 
  Search, 
  SlidersHorizontal, 
  TrendingUp, 
  ArrowUpDown, 
  Download, 
  Info, 
  CheckCircle2, 
  Filter, 
  BarChart2, 
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import MaharashtraMap, { formatHchoSci, getHchoColor } from '../common/MaharashtraMap';
import hotspotsData from '../../data/district_hotspots.json';
import summaryData from '../../data/maharashtra_summary.json';
import { DistrictHotspot } from '../../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend,
  BarChart,
  Bar
} from 'recharts';

interface HchoHotspotAnalysisProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
}

const MONTH_OPTIONS = [
  { value: 'annual', label: 'Annual Mean (Full Year 2025)' },
  { value: '2025-01', label: 'January 2025' },
  { value: '2025-02', label: 'February 2025' },
  { value: '2025-03', label: 'March 2025 (Peak)' },
  { value: '2025-04', label: 'April 2025' },
  { value: '2025-05', label: 'May 2025' },
  { value: '2025-06', label: 'June 2025' },
  { value: '2025-07', label: 'July 2025 (Monsoon)' },
  { value: '2025-08', label: 'August 2025 (Lowest)' },
  { value: '2025-09', label: 'September 2025' },
  { value: '2025-10', label: 'October 2025' },
  { value: '2025-11', label: 'November 2025' },
  { value: '2025-12', label: 'December 2025' },
];

const HchoHotspotAnalysis: React.FC<HchoHotspotAnalysisProps> = ({
  selectedDistrict,
  onSelectDistrict,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('annual');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'rank' | 'district' | 'annual_mean_hcho' | 'cpcb_stations'>('rank');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Multi-district comparison selection
  const [compareDistricts, setCompareDistricts] = useState<string[]>([
    'Mumbai city',
    'Garhchiroli',
    'Pune',
    'Osmanabad'
  ]);

  // Active district info
  const activeDistrictInfo = useMemo(() => {
    return hotspotsData.find(d => d.district.toLowerCase() === selectedDistrict.toLowerCase()) || hotspotsData[0];
  }, [selectedDistrict]);

  // Filtered & Sorted districts list
  const filteredDistricts = useMemo(() => {
    return hotspotsData
      .filter((d) => {
        const matchesSearch = d.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              d.zone.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              d.type.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesZone = zoneFilter === 'all' || d.zone.toLowerCase() === zoneFilter.toLowerCase();
        return matchesSearch && matchesZone;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') {
          return sortAsc 
            ? (valA as string).localeCompare(valB as string) 
            : (valB as string).localeCompare(valA as string);
        }
        return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
      });
  }, [searchQuery, zoneFilter, sortField, sortAsc]);

  // Unique zones
  const zones = useMemo(() => {
    return Array.from(new Set(hotspotsData.map(d => d.zone)));
  }, []);

  // Multi-district comparison line chart data
  const comparisonChartData = useMemo(() => {
    const months = ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06', '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12'];
    const monthNames: Record<string, string> = {
      '2025-01': 'Jan', '2025-02': 'Feb', '2025-03': 'Mar', '2025-04': 'Apr',
      '2025-05': 'May', '2025-06': 'Jun', '2025-07': 'Jul', '2025-08': 'Aug',
      '2025-09': 'Sep', '2025-10': 'Oct', '2025-11': 'Nov', '2025-12': 'Dec',
    };

    return months.map(m => {
      const row: any = { month: monthNames[m] || m };
      compareDistricts.forEach(dName => {
        const dObj = hotspotsData.find(d => d.district === dName);
        if (dObj) {
          const mPoint = dObj.monthly_series.find(ms => ms.month === m);
          if (mPoint) {
            row[dName] = +(mPoint.mean_hcho * 1e4).toFixed(3);
          }
        }
      });
      return row;
    });
  }, [compareDistricts]);

  // Selected district specific monthly data
  const activeMonthlyData = useMemo(() => {
    const monthNames: Record<string, string> = {
      '2025-01': 'Jan', '2025-02': 'Feb', '2025-03': 'Mar', '2025-04': 'Apr',
      '2025-05': 'May', '2025-06': 'Jun', '2025-07': 'Jul', '2025-08': 'Aug',
      '2025-09': 'Sep', '2025-10': 'Oct', '2025-11': 'Nov', '2025-12': 'Dec',
    };
    return activeDistrictInfo.monthly_series.map(m => ({
      month: monthNames[m.month] || m.month,
      hcho: m.mean_hcho,
      hcho_scaled: +(m.mean_hcho * 1e4).toFixed(3),
      images: m.image_count,
    }));
  }, [activeDistrictInfo]);

  // Toggle district in comparison
  const toggleCompareDistrict = (dName: string) => {
    if (compareDistricts.includes(dName)) {
      if (compareDistricts.length > 1) {
        setCompareDistricts(compareDistricts.filter(d => d !== dName));
      }
    } else {
      if (compareDistricts.length < 5) {
        setCompareDistricts([...compareDistricts, dName]);
      }
    }
  };

  const handleExportCSV = () => {
    const headers = ['Rank', 'District', 'Zone', 'Terrain_Type', 'Annual_Mean_HCHO_mol_m2', 'Min_HCHO', 'Max_HCHO', 'Total_Images', 'CPCB_Stations'];
    const rows = filteredDistricts.map(d => [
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
    link.setAttribute('download', `Maharashtra_HCHO_Hotspots_Export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const lineColors = ['#0d9488', '#ea580c', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Top Controls & Explanation Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              Satellite Observation Analysis
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Maharashtra District HCHO Hotspot Rankings (2025)
            </h2>
            <p className="text-xs text-slate-500">
              Zonal atmospheric column densities derived from Sentinel-5P TROPOMI Level-3 observations.
            </p>
          </div>

          {/* Month Filter Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Map Temporal Filter:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium rounded-xl px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SCIENTIFIC UNITS & SATELLITE EXPLANATION BOX (MANDATORY REQUIREMENT) */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Info className="w-4 h-4 text-teal-600" />
            <span>Understanding Satellite HCHO Units: mol/m² (Tropospheric Vertical Column Density)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-slate-600 text-[11px] leading-relaxed pt-1">
            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
              <strong className="text-slate-800 block mb-0.5">What mol/m² Represents:</strong>
              The total moles of formaldehyde (HCHO) molecules in a vertical 1 m² column of air extending from the ground to the tropopause (~10-12 km altitude).
            </div>
            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
              <strong className="text-slate-800 block mb-0.5">Conversion to Molecules/cm²:</strong>
              Multiply by Avogadro's constant (6.022 × 10²³) and divide by 10⁴. For example, 2.16 × 10⁻⁴ mol/m² ≈ 1.30 × 10¹⁶ molecules/cm².
            </div>
            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
              <strong className="text-slate-800 block mb-0.5">Crucial Distinctions:</strong>
              Satellite column density is <span className="text-rose-700 font-semibold">not</span> breathing-level surface concentration (ppb or µg/m³), nor is it surface AQI. HCHO is an atmospheric tracer for VOCs and secondary organic aerosol formation.
            </div>
          </div>
        </div>
      </div>

      {/* Map & District Profile Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Choropleth Map (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Maharashtra Spatial Choropleth ({selectedMonth === 'annual' ? 'Annual Mean 2025' : selectedMonth})
              </h3>
              <p className="text-[11px] text-slate-500">
                Colored by tropospheric column density. Hover to preview; click to inspect district details.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              Active: {selectedDistrict}
            </span>
          </div>

          <MaharashtraMap
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
            selectedMonth={selectedMonth}
            height="440px"
          />
        </div>

        {/* Right: Active District Detail Card & Seasonal Curve (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active District Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                  {activeDistrictInfo.zone} Zone • {activeDistrictInfo.type}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {activeDistrictInfo.district}
                </h3>
                <p className="text-xs text-slate-500">
                  Headquarters: {activeDistrictInfo.hq}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block text-xs font-black bg-navy-900 text-white px-2.5 py-1 rounded-lg">
                  Rank #{activeDistrictInfo.rank}
                </span>
                <div className="text-[10px] text-slate-400 mt-0.5">out of 35</div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 font-medium">Annual Mean HCHO</div>
                <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                  {formatHchoSci(activeDistrictInfo.annual_mean_hcho)}
                </div>
                <div className="text-[9.5px] text-slate-400">mol/m² column</div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 font-medium">CPCB Station Status</div>
                <div className={`font-bold text-xs mt-0.5 ${activeDistrictInfo.has_cpcb_ground_truth ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {activeDistrictInfo.cpcb_stations > 0 ? `${activeDistrictInfo.cpcb_stations} Ground Stations` : '0 Stations (Rural)'}
                </div>
                <div className="text-[9.5px] text-slate-400">Continuous CAAQMS</div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 font-medium">Seasonal Min / Max</div>
                <div className="font-mono text-slate-800 text-[11px] mt-0.5">
                  {formatHchoSci(activeDistrictInfo.min_hcho)} / {formatHchoSci(activeDistrictInfo.max_hcho)}
                </div>
                <div className="text-[9.5px] text-slate-400">Peak in March-April</div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 font-medium">Satellite Valid Images</div>
                <div className="font-mono font-bold text-slate-900 text-xs mt-0.5">
                  {activeDistrictInfo.total_satellite_images.toLocaleString()}
                </div>
                <div className="text-[9.5px] text-slate-400">12 month sum</div>
              </div>
            </div>

            {/* Monthly Trend for this District */}
            <div className="pt-2">
              <div className="text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{activeDistrictInfo.district} Monthly Trend (2025)</span>
                <span className="text-[10px] font-mono text-slate-500">10⁻⁴ mol/m²</span>
              </div>
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeMonthlyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} domain={['dataMin - 0.2', 'dataMax + 0.2']} />
                    <RechartsTooltip 
                      formatter={(val: any) => [`${(Number(val) * 1e-4).toFixed(6)} mol/m² (${val} × 10⁻⁴)`, 'HCHO']}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', fontSize: '10.5px' }}
                    />
                    <Bar dataKey="hcho_scaled" fill="#0d9488" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-District Comparative Time-Series Chart */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" />
              Multi-District Seasonal Comparison (Synchronized 2025 Trend)
            </h3>
            <p className="text-[11px] text-slate-500">
              Compare seasonal cycles across diverse ecologies: urban megacity vs forest belt vs dryland plateau.
            </p>
          </div>

          {/* Quick select comparison chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 font-medium mr-1">Select to compare:</span>
            {['Mumbai city', 'Garhchiroli', 'Chandrapur', 'Pune', 'Nagpur', 'Osmanabad', 'Sindhudurg'].map((dName) => {
              const isSelected = compareDistricts.includes(dName);
              return (
                <button
                  key={dName}
                  onClick={() => toggleCompareDistrict(dName)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 font-bold shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {dName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={comparisonChartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <RechartsTooltip 
                formatter={(val: any, name: any) => [`${(Number(val) * 1e-4).toFixed(6)} mol/m² (${val} × 10⁻⁴)`, name]}
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {compareDistricts.map((dName, idx) => (
                <Line
                  key={dName}
                  type="monotone"
                  dataKey={dName}
                  name={dName}
                  stroke={lineColors[idx % lineColors.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="text-[11px] text-slate-500 italic text-center">
          Notice the striking synchrony: almost all districts show a sharp spring elevation (March-April) driven by regional photochemistry and temperature, collapsing uniformly during July-August monsoon clouding.
        </div>
      </div>

      {/* Full 35 Districts Searchable & Sortable Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              All 35 Maharashtra Districts Dataset
            </h3>
            <p className="text-[11px] text-slate-500">
              Showing {filteredDistricts.length} of 35 districts • 100% complete temporal records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search district or zone..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 w-48"
              />
            </div>

            {/* Zone Filter */}
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="py-1.5 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Zones</option>
              {zones.map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>

            {/* Export CSV */}
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 cursor-pointer" onClick={() => { setSortField('rank'); setSortAsc(!sortAsc); }}>
                  <div className="flex items-center gap-1">
                    <span>Rank</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 cursor-pointer" onClick={() => { setSortField('district'); setSortAsc(!sortAsc); }}>
                  <div className="flex items-center gap-1">
                    <span>District</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3">Zone / Ecology</th>
                <th className="py-2.5 px-3 cursor-pointer" onClick={() => { setSortField('annual_mean_hcho'); setSortAsc(!sortAsc); }}>
                  <div className="flex items-center gap-1">
                    <span>Annual Mean (mol/m²)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3">Seasonal Range</th>
                <th className="py-2.5 px-3 cursor-pointer" onClick={() => { setSortField('cpcb_stations'); setSortAsc(!sortAsc); }}>
                  <div className="flex items-center gap-1">
                    <span>Ground CAAQMS</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDistricts.map((d) => {
                const isSelected = d.district.toLowerCase() === selectedDistrict.toLowerCase();
                return (
                  <tr 
                    key={d.district}
                    className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-teal-50/60 font-medium' : ''}`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                      <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
                        d.rank! <= 3 ? 'bg-rose-100 text-rose-800 font-bold' : d.rank! <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        #{d.rank}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {d.district}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <span className="text-[11px]">{d.zone}</span>
                      <span className="block text-[10px] text-slate-400">{d.type}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full shrink-0" 
                          style={{ backgroundColor: getHchoColor(d.annual_mean_hcho) }} 
                        />
                        <span>{formatHchoSci(d.annual_mean_hcho)}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      {formatHchoSci(d.min_hcho)} – {formatHchoSci(d.max_hcho)}
                    </td>
                    <td className="py-2.5 px-3">
                      {d.cpcb_stations > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {d.cpcb_stations} Stations Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 font-semibold">
                          0 Stations (Rural Unmonitored)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectDistrict(d.district)}
                        className="text-xs font-bold text-teal-700 hover:text-teal-900 underline cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HchoHotspotAnalysis;
