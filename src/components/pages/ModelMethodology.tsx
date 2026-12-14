import React from 'react';
import { 
  BrainCircuit, 
  Workflow, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Database,
  ArrowRight,
  GitBranch,
  Cpu
} from 'lucide-react';
import modelEvalData from '../../data/model_evaluation.json';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Cell 
} from 'recharts';

const METHODOLOGY_STEPS = [
  {
    step: 1,
    title: 'Collect Ground-Based AQI Observations',
    desc: 'Extract daily surface AQI measurements and prominent pollutant indicators from CPCB continuous ambient air quality monitoring stations (CAAQMS) across Mumbai.',
    source: 'CPCB / Maharashtra Pollution Control Board (MPCB)',
    tag: 'Ground Truth',
    color: 'bg-emerald-500'
  },
  {
    step: 2,
    title: 'Process Meteorological Data',
    desc: 'Acquire boundary-layer meteorological parameters: 2m temperature (t2m), 2m dew point (d2m), 10m wind vector components (u10, v10), and calculate scalar wind speed.',
    source: 'ECMWF ERA5 Atmospheric Reanalysis',
    tag: 'Covariates',
    color: 'bg-blue-500'
  },
  {
    step: 3,
    title: 'Extract Satellite HCHO Observations',
    desc: 'Extract Level-3 tropospheric formaldehyde (HCHO) total vertical column density (mol/m²) derived from the Sentinel-5P TROPOMI UV-VIS spectrometer.',
    source: 'Copernicus Sentinel-5P TROPOMI / Google Earth Engine',
    tag: 'Remote Sensing',
    color: 'bg-indigo-500'
  },
  {
    step: 4,
    title: 'Align Observations by Location & Time',
    desc: 'Spatiotemporally match daily ground AQI, daily ERA5 meteorology, and monthly zonal satellite HCHO means into a unified, clean tabular dataset (2025).',
    source: 'Spatiotemporal Join Pipeline',
    tag: 'Harmonization',
    color: 'bg-amber-500'
  },
  {
    step: 5,
    title: 'Train & Evaluate Machine-Learning Models',
    desc: 'Train Random Forest ensemble regressor. Benchmark against naive persistence baseline (Lag-1 AQI) and evaluate marginal contribution of satellite HCHO.',
    source: 'Scikit-Learn RandomForestRegressor (100 Trees)',
    tag: 'Machine Learning',
    color: 'bg-rose-500'
  },
  {
    step: 6,
    title: 'Investigate Rural & Unmonitored Transferability',
    desc: 'Conduct feature sensitivity analysis. Determine whether the urban-trained model can be safely generalized to unmonitored rural districts without ground truth.',
    source: 'Covariate Shift & Feature Attribution Analysis',
    tag: 'Research Audit',
    color: 'bg-purple-500'
  },
  {
    step: 7,
    title: 'Formulate Future Ground-Truth Validation Roadmap',
    desc: 'Establish guidelines for deploying temporary low-cost optical particulate monitors in rural talukas (e.g. Aheri, Toranmal) to calibrate future models.',
    source: 'Multi-Sensor Field Validation Protocol',
    tag: 'Future Horizon',
    color: 'bg-teal-500'
  }
];

const ModelMethodology: React.FC = () => {
  // Feature importance data for chart
  const importanceChartData = modelEvalData.features.map(f => ({
    name: f.label,
    rawName: f.feature,
    importance: +(f.importance * 100).toFixed(2),
    observed_in_rural: f.observed_in_rural,
    source: f.source
  }));

  // Benchmarks comparison chart
  const benchmarkData = [
    {
      name: 'Persistence (Lag-1)',
      MAE: modelEvalData.benchmarks.Persistence.MAE,
      RMSE: modelEvalData.benchmarks.Persistence.RMSE,
      R2: +(modelEvalData.benchmarks.Persistence.R2 * 100).toFixed(1),
      desc: 'Predicts today = yesterday'
    },
    {
      name: 'RF without HCHO',
      MAE: modelEvalData.benchmarks.RandomForest_without_HCHO.MAE,
      RMSE: modelEvalData.benchmarks.RandomForest_without_HCHO.RMSE,
      R2: +(modelEvalData.benchmarks.RandomForest_without_HCHO.R2 * 100).toFixed(1),
      desc: 'Weather & Lag-1 only'
    },
    {
      name: 'RF with HCHO (Final)',
      MAE: modelEvalData.benchmarks.RandomForest_with_HCHO.MAE,
      RMSE: modelEvalData.benchmarks.RandomForest_with_HCHO.RMSE,
      R2: +(modelEvalData.benchmarks.RandomForest_with_HCHO.R2 * 100).toFixed(1),
      desc: 'Weather + Satellite HCHO'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
          <BrainCircuit className="w-3.5 h-3.5 text-purple-600" />
          Engineering Pipeline & Scientific Attribution
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Machine Learning Methodology, Model Benchmarks & Rural Limitations
        </h2>
        <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
          Comprehensive evaluation of the trained Random Forest algorithm from the project's model artifact (<code className="font-mono text-purple-900 bg-purple-50 px-1 py-0.5 rounded">mumbai_aqi_hcho_model.joblib</code>) and formal benchmarking against persistence from <code className="font-mono text-purple-900 bg-purple-50 px-1 py-0.5 rounded">model_results.json</code>.
        </p>
      </div>

      {/* User-Centric Data Integration Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>1. Satellite Observation</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-semibold">TROPOMI</span>
          </div>
          <div className="text-lg font-bold text-slate-900 pt-1">
            Formaldehyde (HCHO)
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Measures atmospheric column density across all 35 districts uniformly from space every month.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>2. Weather Reanalysis</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">ERA5</span>
          </div>
          <div className="text-lg font-bold text-slate-900 pt-1">
            Temperature & Winds
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tracks temperature, moisture, and wind speed to account for seasonal smog trapping and dispersion.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>3. Ground Stations</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">CPCB Network</span>
          </div>
          <div className="text-lg font-bold text-slate-900 pt-1">
            Surface AQI Validation
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Continuous ground sensors provide surface measurements in urban hubs like Mumbai and Pune.
          </p>
        </div>
      </div>

      {/* Feature Importance Attribution Chart (CRITICAL SCIENTIFIC INSIGHT) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Random Forest Feature Importance Decomposition
              </h3>
              <span className="text-xs font-mono bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded font-semibold">
                Major Research Finding
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Extracted directly from <code className="font-mono text-slate-700">mumbai_aqi_hcho_model.joblib</code> using Gini-impurity reduction.
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="text-slate-500">Trees: </span>
            <strong className="text-slate-800 font-mono">100 Estimators</strong>
          </div>
        </div>

        <div className="h-64 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={importanceChartData}
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" unit="%" stroke="#94a3b8" fontSize={11} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={10.5} 
                tickLine={false} 
                width={130}
              />
              <RechartsTooltip 
                formatter={(val: any, name: any, item: any) => [
                  `${val}% Importance (${item.payload.source})`,
                  'Predictive Weight'
                ]}
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                {importanceChartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.rawName === 'AQI_previous_day' ? '#dc2626' : entry.rawName === 'HCHO' ? '#0d9488' : '#3b82f6'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Importance Analysis Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 text-xs space-y-1.5 text-rose-950">
            <div className="font-bold flex items-center gap-1.5 text-rose-900">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              The Autoregressive Ground-Truth Dependency (74.77%)
            </div>
            <p className="text-[11px] leading-relaxed text-rose-900/90">
              <strong>74.77% of the model's predictive weight relies on prior-day ground AQI.</strong> While this yields high accuracy in a monitored city like Mumbai, it constitutes the central architectural barrier to rural deployment: <em>in unmonitored rural locations, prior-day ground AQI does not exist.</em>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 text-xs space-y-1.5 text-teal-950">
            <div className="font-bold flex items-center gap-1.5 text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              Satellite HCHO's Marginal Contribution (1.08% / -1.03 MAE)
            </div>
            <p className="text-[11px] leading-relaxed text-teal-900/90">
              Although HCHO accounts for 1.08% of total Gini weight, adding it to the meteorological model reduces MAE by <strong>1.03 points</strong> (from 16.02 to 14.99) and increases $R^2$ to <strong>0.715</strong>. Satellite HCHO provides a crucial photochemical chemical signal absent in weather variables alone.
            </p>
          </div>
        </div>
      </div>

      {/* 7-Step Engineering Methodology Workflow */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 mb-2">
            <Workflow className="w-3.5 h-3.5 text-slate-600" />
            Full Research Architecture
          </div>
          <h3 className="text-base font-bold text-slate-900">
            The 7-Step Atmospheric Intelligence Pipeline
          </h3>
          <p className="text-xs text-slate-500">
            End-to-end process flow from satellite telemetry and ground ingestion to machine learning evaluation.
          </p>
        </div>

        <div className="space-y-3">
          {METHODOLOGY_STEPS.map((m) => (
            <div 
              key={m.step}
              className="flex items-start gap-4 p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50 transition-all text-xs"
            >
              <div className={`w-7 h-7 rounded-lg ${m.color} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm`}>
                {m.step}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{m.title}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {m.tag}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  {m.desc}
                </p>
                <div className="text-[10px] text-slate-400 font-mono">
                  Data Provider: {m.source}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rigorous Limitations & Scientific Reality Panel (MANDATORY REQUIREMENT) */}
      <div className="bg-gradient-to-br from-slate-900 via-navy-900 to-slate-950 text-white rounded-2xl border border-slate-800 p-6 md:p-7 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <span>Engineering Project Limitations & Threat to Validity Panel</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          In keeping with rigorous scientific and technical integrity, the following architectural constraints and limitations must be formally recognized:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              1. Single-City Geographic Restriction
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              The model was trained strictly on Mumbai's coastal maritime boundary layer. It cannot be presumed to hold in Vidarbha's semi-arid cotton plains or the Western Ghats mountain topography without localized recalibration.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              2. Temporal Resolution Disparity
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Daily meteorology is coupled with repeated monthly satellite HCHO means. True daily satellite overpass retrieval (Level-2 pixel processing) is required to capture acute localized smoke plumes or industrial bursts.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              3. Column Density vs Breathing-Zone Air
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              TROPOMI measures the integrated total tropospheric vertical column ($mol/m^2$). Upper-tropospheric plumes or boundary layer inversion dynamics can decouple the column measurement from surface air quality experienced by humans.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
              4. Ground Validation Absence in 23 Districts
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Without temporary or permanent low-cost sensor campaigns in unmonitored districts, any rural extrapolation remains a mathematical simulation rather than an empirically validated estimate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelMethodology;
