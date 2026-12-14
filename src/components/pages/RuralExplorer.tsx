import React, { useState, useMemo } from 'react';
import { 
  MapPin, 
  Satellite, 
  CheckCircle2, 
  XCircle, 
  Sparkles,
  BarChart3,
  Calendar,
  Building2,
  Wind,
  Layers
} from 'lucide-react';
import MaharashtraMap, { formatHchoSci, getHchoStatusLabel } from '../common/MaharashtraMap';
import hotspotsData from '../../data/district_hotspots.json';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

interface RuralExplorerProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
}

const RURAL_PRESETS = [
  {
    name: 'Aheri (Garhchiroli)',
    district: 'Garhchiroli',
    lat: 19.4125,
    lng: 80.0911,
    tag: 'Forest Belt • 0 Stations',
  },
  {
    name: 'Melghat (Amravati)',
    district: 'Amravati',
    lat: 21.4012,
    lng: 77.3315,
    tag: 'Mountain Forest • 0 Rural Stations',
  },
  {
    name: 'Toranmal (Nandurbar)',
    district: 'Nandurbar',
    lat: 21.8745,
    lng: 74.4521,
    tag: 'Remote Plateau • 0 Stations',
  },
  {
    name: 'Lonar (Buldana)',
    district: 'Buldana',
    lat: 19.9754,
    lng: 76.5089,
    tag: 'Agrarian Basin • 0 Stations',
  },
  {
    name: 'Dharashiv (Osmanabad)',
    district: 'Osmanabad',
    lat: 18.1822,
    lng: 76.0419,
    tag: 'Dryland • Lowest HCHO',
  },
  {
    name: 'Mumbai City (Control)',
    district: 'Mumbai city',
    lat: 18.9564,
    lng: 72.8279,
    tag: 'Urban Coast • 10 Stations',
  },
];

const RuralExplorer: React.FC<RuralExplorerProps> = ({
  selectedDistrict,
  onSelectDistrict,
}) => {
  const currentDistrictInfo = useMemo(() => {
    return hotspotsData.find(d => d.district.toLowerCase() === selectedDistrict.toLowerCase()) || hotspotsData[0];
  }, [selectedDistrict]);

  const [latInput, setLatInput] = useState<string>(currentDistrictInfo.centroid[0].toString());
  const [lngInput, setLngInput] = useState<string>(currentDistrictInfo.centroid[1].toString());
  const [activePin, setActivePin] = useState<[number, number]>(currentDistrictInfo.centroid as [number, number]);

  const isLatValid = !isNaN(parseFloat(latInput)) && parseFloat(latInput) >= 15.5 && parseFloat(latInput) <= 22.2;
  const isLngValid = !isNaN(parseFloat(lngInput)) && parseFloat(lngInput) >= 72.5 && parseFloat(lngInput) <= 81.0;
  const isValidCoord = isLatValid && isLngValid;

  const handleSelectPreset = (preset: typeof RURAL_PRESETS[0]) => {
    onSelectDistrict(preset.district);
    setLatInput(preset.lat.toFixed(4));
    setLngInput(preset.lng.toFixed(4));
    setActivePin([preset.lat, preset.lng]);
  };

  const handleApplyCoordinates = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidCoord) {
      setActivePin([parseFloat(latInput), parseFloat(lngInput)]);
    }
  };

  const handleMapClick = (coords: [number, number], districtName?: string) => {
    setActivePin(coords);
    setLatInput(coords[0].toFixed(4));
    setLngInput(coords[1].toFixed(4));
    if (districtName) {
      onSelectDistrict(districtName);
    }
  };

  React.useEffect(() => {
    setLatInput(currentDistrictInfo.centroid[0].toString());
    setLngInput(currentDistrictInfo.centroid[1].toString());
    setActivePin(currentDistrictInfo.centroid as [number, number]);
  }, [currentDistrictInfo]);

  // Monthly data formatted for simple bar chart
  const monthlyData = currentDistrictInfo.monthly_series.map((m) => {
    const monthNum = m.month.split('-')[1];
    const monthNames: Record<string, string> = {
      '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
      '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
      '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec',
    };
    return {
      month: monthNames[monthNum] || m.month,
      hcho_scaled: +(m.mean_hcho * 1e4).toFixed(3),
    };
  });

  const hchoStatus = getHchoStatusLabel(currentDistrictInfo.annual_mean_hcho);

  return (
    <div className="space-y-6">
      {/* Intro & Location Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Rural & Unmonitored Area Air Quality Explorer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select or click any location on the map to inspect satellite environmental data and ground monitoring availability.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Current District:</span>
            <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-xl border border-teal-200">
              {currentDistrictInfo.district}
            </span>
          </div>
        </div>

        {/* Quick Location Presets */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-[11px] font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-teal-600" />
            <span>Quick Select Sample Locations:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {RURAL_PRESETS.map((p) => {
              const isSelected = selectedDistrict.toLowerCase() === p.district.toLowerCase();
              return (
                <button
                  key={p.name}
                  onClick={() => handleSelectPreset(p)}
                  className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 font-semibold shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <span>{p.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded ${isSelected ? 'bg-teal-700 text-teal-100' : 'bg-slate-200 text-slate-600'}`}>
                    {p.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Clean Air Quality Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Connected Interactive Map (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600" />
                Interactive Maharashtra Map
              </h3>
              <p className="text-[11px] text-slate-500">
                Click any district on the map to connect and inspect its data.
              </p>
            </div>

            <div className="text-right">
              {currentDistrictInfo.has_cpcb_ground_truth ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {currentDistrictInfo.cpcb_stations} Ground Stations Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  0 Stations (Unmonitored Zone)
                </span>
              )}
            </div>
          </div>

          {/* Coordinate Input Form */}
          <form onSubmit={handleApplyCoordinates} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Latitude (°N)
              </label>
              <input
                type="number"
                step="0.0001"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="19.4125"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Longitude (°E)
              </label>
              <input
                type="number"
                step="0.0001"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="80.0911"
              />
            </div>

            <div className="sm:col-span-4 flex items-end">
              <button
                type="submit"
                disabled={!isValidCoord}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-navy-900 hover:bg-navy-800 text-white shadow-xs transition-all cursor-pointer"
              >
                Set Location Pin
              </button>
            </div>
          </form>

          {/* Connected Leaflet Map */}
          <MaharashtraMap
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
            onMapClick={handleMapClick}
            selectedCoords={activePin}
            height="420px"
          />
        </div>

        {/* Right Column: Clean Environmental Data Status (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Location Summary Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                  {currentDistrictInfo.zone} Zone
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {currentDistrictInfo.district}
                </h3>
                <p className="text-xs text-slate-500">
                  {currentDistrictInfo.type}
                </p>
              </div>

              <div className="text-right">
                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold border ${hchoStatus.color}`}>
                  {hchoStatus.label}
                </span>
                <div className="text-[10px] text-slate-400 mt-1 font-mono">
                  Statewide Rank: #{currentDistrictInfo.rank}
                </div>
              </div>
            </div>

            {/* Environmental Readings Table / Grid */}
            <div className="space-y-2 pt-1 text-xs">
              {/* Satellite HCHO */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Satellite Formaldehyde (HCHO)</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">
                    {formatHchoSci(currentDistrictInfo.annual_mean_hcho)} mol/m²
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  ✓ Measured (Sentinel-5P)
                </span>
              </div>

              {/* Ground CPCB Station AQI */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Ground Monitoring AQI</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {currentDistrictInfo.has_cpcb_ground_truth ? (
                      <span className="text-emerald-700 font-mono">Active (CPCB Station Network)</span>
                    ) : (
                      <span className="text-slate-400 font-mono">— (Not Available)</span>
                    )}
                  </span>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  currentDistrictInfo.has_cpcb_ground_truth 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {currentDistrictInfo.has_cpcb_ground_truth ? `${currentDistrictInfo.cpcb_stations} Stations` : 'No Station'}
                </span>
              </div>

              {/* Model Estimated Surface AQI */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Estimated Surface AQI</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">
                    {currentDistrictInfo.has_cpcb_ground_truth ? 'Calibrated for Mumbai' : '—'}
                  </span>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  currentDistrictInfo.has_cpcb_ground_truth 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {currentDistrictInfo.has_cpcb_ground_truth ? 'Available' : 'Pending Local Station'}
                </span>
              </div>
            </div>

            {/* Note on Data Availability */}
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              {currentDistrictInfo.has_cpcb_ground_truth ? (
                <span>This urban area contains continuous CPCB monitoring stations for empirical validation.</span>
              ) : (
                <span>This rural location does not have an active CPCB ground monitoring station. Unmonitored surface AQI fields are left blank.</span>
              )}
            </div>
          </div>

          {/* 12-Month Satellite Trend Chart for Selected District */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-800">
                {currentDistrictInfo.district} Monthly Satellite HCHO (2025)
              </h4>
              <span className="text-[10px] font-mono text-slate-400">10⁻⁴ mol/m²</span>
            </div>

            <div className="h-36 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <RechartsTooltip 
                    formatter={(val: any) => [`${val} × 10⁻⁴ mol/m²`, 'HCHO Level']}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="hcho_scaled" fill="#0d9488" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="text-[10.5px] text-slate-400 flex items-center justify-between pt-1">
              <span>Total Satellite Images: {currentDistrictInfo.total_satellite_images.toLocaleString()}</span>
              <span>12 Months Complete (100%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RuralExplorer;
