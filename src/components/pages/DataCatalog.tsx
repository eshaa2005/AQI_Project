import React from 'react';
import { 
  Database, 
  FileSpreadsheet, 
  Satellite, 
  Activity, 
  BrainCircuit, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  Calendar,
  Globe,
  Layers
} from 'lucide-react';
import summaryData from '../../data/maharashtra_summary.json';

const DATA_CATALOG_FILES = [
  {
    fileName: 'Maharashtra_HCHO_Monthly_2025.csv',
    type: 'Satellite Remote Sensing Data',
    provider: 'Copernicus Sentinel-5P TROPOMI / Google Earth Engine',
    rowCount: 420,
    colCount: 17,
    coverageGeo: 'All 35 Districts of Maharashtra, India',
    coverageTemporal: 'January 2025 – December 2025 (Monthly)',
    updateFrequency: 'Monthly zonal aggregation from ~13:30 local solar overpasses',
    missingValues: '0 (100% complete across all 35 districts × 12 months)',
    keyVariables: [
      { name: 'mean', unit: 'mol/m²', desc: 'Tropospheric vertical column density of formaldehyde (HCHO)' },
      { name: 'image_count', unit: 'count', desc: 'Number of cloud-screened satellite swaths included in zonal average' },
      { name: 'ADM2_NAME', unit: 'string', desc: 'District administrative name' },
      { name: '.geo', unit: 'GeoJSON', desc: 'District polygon boundary geometry' },
      { name: 'Shape_Area', unit: 'deg²', desc: 'Planar district area representation' },
    ],
    limitations: 'Monthly temporal averaging masks diurnal variation, boundary-layer height fluctuation, and acute transient industrial/pyrogenic bursts.'
  },
  {
    fileName: 'Mumbai_AQI_Weather_HCHO_2025.csv',
    type: 'Ground Monitoring & Meteorological Reanalysis',
    provider: 'CPCB CAAQMS, ECMWF ERA5, Sentinel-5P Fusion',
    rowCount: 364,
    colCount: 13,
    coverageGeo: 'Mumbai Megacity (Lat 19.07°N, Lon 72.87°E)',
    coverageTemporal: 'January 2, 2025 – December 31, 2025 (Daily)',
    updateFrequency: 'Daily 24-hour continuous average',
    missingValues: '0 in harmonized research dataset',
    keyVariables: [
      { name: 'AQI', unit: 'index (0–500)', desc: 'Surface air quality index calculated from prominent ground pollutants' },
      { name: 'Prominent_Pollutants', unit: 'categorical', desc: 'Dominant driver pollutant (e.g. PM10, PM2.5, O3, NO2)' },
      { name: 't2m', unit: '°C', desc: '2-meter atmospheric temperature' },
      { name: 'd2m', unit: '°C', desc: '2-meter dew point temperature' },
      { name: 'wind_speed', unit: 'm/s', desc: 'Scalar wind velocity at 10m height' },
      { name: 'u10, v10', unit: 'm/s', desc: 'Zonal and meridional 10m wind vector components' },
      { name: 'AQI_previous_day', unit: 'index', desc: 'Autoregressive lag-1 surface ground station AQI' },
      { name: 'HCHO', unit: 'mol/m²', desc: 'Matched district-level monthly HCHO value' },
    ],
    limitations: 'Spatial scope is confined strictly to Mumbai. HCHO values are monthly district means repeated across days rather than genuine daily satellite readings.'
  },
  {
    fileName: 'Maharashtra_HCHO_Hotspots_2025.csv',
    type: 'Statewide District Hotspot Rankings',
    provider: 'Computed from Maharashtra_HCHO_Monthly_2025.csv',
    rowCount: 35,
    colCount: 7,
    coverageGeo: 'All 35 Districts of Maharashtra',
    coverageTemporal: 'Full Calendar Year 2025',
    updateFrequency: 'Annual summary aggregation',
    missingValues: '0 (100% complete)',
    keyVariables: [
      { name: 'ADM2_NAME', unit: 'string', desc: 'District administrative name' },
      { name: 'Annual_Mean_HCHO', unit: 'mol/m²', desc: '12-month mean tropospheric column density' },
      { name: 'Min_HCHO / Max_HCHO', unit: 'mol/m²', desc: 'Annual seasonal minimum and peak values' },
      { name: 'Total_Satellite_Images', unit: 'count', desc: 'Cumulative satellite granules analyzed (5,170 per district)' },
      { name: 'HCHO_Rank', unit: 'rank (1–35)', desc: 'Statewide ranking (Rank 1: Mumbai city, Rank 35: Osmanabad)' },
    ],
    limitations: 'Rankings reflect total column density, which includes natural biogenic VOC production from dense forests (e.g. Garhchiroli).'
  },
  {
    fileName: 'mumbai_aqi_hcho_model.joblib & model_results.json',
    type: 'Trained Machine Learning Model & Benchmark Metrics',
    provider: 'Scikit-Learn Ensemble Pipeline',
    rowCount: 'Model Object (100 Trees)',
    colCount: '7 Input Features',
    coverageGeo: 'Trained exclusively on Mumbai microclimate',
    coverageTemporal: 'Evaluated on 2025 Test Split',
    updateFrequency: 'Static model artifact',
    missingValues: 'N/A',
    keyVariables: [
      { name: 'RandomForest_with_HCHO', unit: 'MAE: 14.99, R²: 0.715', desc: 'Trained Random Forest regressor with satellite HCHO' },
      { name: 'RandomForest_without_HCHO', unit: 'MAE: 16.02, R²: 0.702', desc: 'Baseline meteorological model without satellite data' },
      { name: 'Persistence', unit: 'MAE: 15.44, R²: 0.667', desc: 'Lag-1 naive persistence benchmark' },
    ],
    limitations: 'High dependency on AQI_previous_day (74.77% importance). Cannot be directly executed in rural areas lacking a continuous CAAQMS station.'
  }
];

const DataCatalog: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
          <Database className="w-3.5 h-3.5 text-teal-600" />
          Data Provenance & Scientific Transparency
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Source Files, Schema Specifications & Quality Audits
        </h2>
        <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
          Full technical documentation of all uploaded files, row counts, spatial/temporal resolutions, physical measurement units, and known data constraints.
        </p>
      </div>

      {/* SCIENTIFIC DISTINCTION CALLOUT (MANDATORY REQUIREMENT) */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-5 space-y-3 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>Scientific Ground Rule: Satellite HCHO ≠ Surface Formaldehyde Concentration ≠ AQI</span>
        </div>
        <p className="text-[11.5px] leading-relaxed text-amber-900/90">
          <strong>1. Satellite Column Density vs Surface Air:</strong> Sentinel-5P TROPOMI measures the total number of HCHO molecules in an atmospheric column extending from the Earth's surface to the top of the troposphere in units of <strong>mol/m²</strong>. It is not equivalent to breathing-level surface concentrations expressed in parts per billion (ppb) or µg/m³.
        </p>
        <p className="text-[11.5px] leading-relaxed text-amber-900/90">
          <strong>2. HCHO is Not AQI:</strong> The Indian National Air Quality Index (CPCB AQI) is mathematically determined by ground measurements of criteria pollutants ($PM_{10}$, $PM_{2.5}$, $NO_2$, $SO_2$, $CO$, $O_3$, $NH_3$, $Pb$). HCHO is an atmospheric VOC precursor involved in ozone and secondary organic aerosol synthesis. <strong>AQI cannot be calculated from HCHO alone.</strong>
        </p>
      </div>

      {/* Data Files Inventory */}
      <div className="space-y-5">
        {DATA_CATALOG_FILES.map((file, idx) => (
          <div 
            key={file.fileName}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-mono">
                    {file.fileName}
                  </h3>
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  {file.type} • Source: <span className="text-slate-700 font-semibold">{file.provider}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                  {file.rowCount} Rows • {file.colCount}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Verified
                </span>
              </div>
            </div>

            {/* Coverage & Integrity Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Geographic Coverage</span>
                <span className="font-semibold text-slate-800">{file.coverageGeo}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Date Range</span>
                <span className="font-semibold text-slate-800">{file.coverageTemporal}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Missing Values</span>
                <span className="font-semibold text-emerald-700">{file.missingValues}</span>
              </div>
            </div>

            {/* Key Variables Table */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800">
                Key Variables & Physical Units:
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200/80 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100/70 text-slate-700 text-[10px] uppercase font-bold tracking-wider">
                    <tr>
                      <th className="py-2 px-3">Variable Name</th>
                      <th className="py-2 px-3">Unit / Data Type</th>
                      <th className="py-2 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {file.keyVariables.map((v) => (
                      <tr key={v.name} className="hover:bg-slate-50/60">
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-[11px]">
                          {v.name}
                        </td>
                        <td className="py-2 px-3 font-mono text-teal-700 text-[11px] font-semibold">
                          {v.unit}
                        </td>
                        <td className="py-2 px-3 text-slate-600 text-[11px]">
                          {v.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Limitations Notice */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start gap-2 text-slate-600">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-800">Known Data Constraints:</strong> {file.limitations}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DataCatalog;
