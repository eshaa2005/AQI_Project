import React from 'react';
import { X, Sparkles, Satellite, ShieldAlert, Award, BookOpen, CheckCircle2 } from 'lucide-react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500 text-navy-900 flex items-center justify-center font-bold">
              <Satellite className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight text-white">
                Project Scope & Technical Architecture Brief
              </h3>
              <p className="text-[11px] text-teal-300">
                Atmospheric Intelligence Research System
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed font-sans">
          {/* Project Title */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              Project Title
            </span>
            <h4 className="text-base font-extrabold text-slate-900">
              “Development of Surface AQI and Identification of HCHO Hotspots over India Using Satellite Data”
            </h4>
            <p className="text-[11.5px] text-slate-600">
              Geographic focus: <strong>Maharashtra, India (2025)</strong>, evaluating remote sensing potential in rural unmonitored zones.
            </p>
          </div>

          {/* Research Objectives */}
          <div className="space-y-2">
            <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
              Primary Research Objectives
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <strong className="text-slate-900 block font-semibold">1. Satellite Hotspot Identification</strong>
                <p className="text-slate-600 text-[11px]">
                  Map Sentinel-5P TROPOMI tropospheric formaldehyde (HCHO) vertical column density ($mol/m^2$) across all 35 districts of Maharashtra to pinpoint biogenic, industrial, and pyrogenic hotspots.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <strong className="text-slate-900 block font-semibold">2. Empirical Urban Machine Learning</strong>
                <p className="text-slate-600 text-[11px]">
                  Fuse daily CPCB ground truth AQI with ERA5 boundary-layer weather and monthly satellite HCHO to train an ensemble Random Forest model, demonstrating measurable improvement ($MAE = 14.99$, $R^2 = 0.715$).
                </p>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <strong className="text-slate-900 block font-semibold">3. Rural Air-Quality Data Void Audit</strong>
                <p className="text-slate-600 text-[11px]">
                  Highlight that 23 out of 35 districts in Maharashtra have 0 continuous CPCB CAAQMS stations, leaving rural and tribal populations without localized pollution monitoring.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <strong className="text-slate-900 block font-semibold">4. Scientific Feasibility & Guardrails</strong>
                <p className="text-slate-600 text-[11px]">
                  Demonstrate why urban models cannot be naively transferred to rural areas without ground sensors (74.8% weight on prior-day ground AQI), proposing a defensible multi-sensor architecture for future expansion.
                </p>
              </div>
            </div>
          </div>

          {/* Technical Inquiries */}
          <div className="space-y-2">
            <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
              Technical & Scientific Architecture FAQs
            </h5>

            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1">
                <div className="font-bold text-teal-950">
                  Q: Why can't we directly calculate surface AQI from satellite HCHO in rural districts?
                </div>
                <div className="text-[11px] text-teal-900">
                  <strong>A:</strong> Satellite HCHO measures total tropospheric column density (molecules/m² from ground to ~10km altitude). It is a chemical precursor, not surface criteria pollutants ($PM_{10}$, $PM_{2.5}$). Furthermore, our Random Forest model relies 74.8% on prior-day ground AQI, which is completely missing in unmonitored rural areas.
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">
                  Q: Why are Garhchiroli (#3) and Chandrapur (#4) such prominent HCHO hotspots?
                </div>
                <div className="text-[11px] text-slate-700">
                  <strong>A:</strong> Garhchiroli contains dense teak and sal forests that release high amounts of natural biogenic isoprene, which photochemically oxidizes into formaldehyde. Chandrapur is an intense coal mining and thermal power corridor with extensive industrial VOC emissions.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-[10.5px] text-slate-500 font-mono">
            Dataset: Sentinel-5P TROPOMI • ERA5 • CPCB (2025)
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs transition-all cursor-pointer"
          >
            Close Overview
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
