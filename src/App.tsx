import React, { useState } from 'react';
import { PageView } from './types';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import OverviewDashboard from './components/pages/OverviewDashboard';
import RuralExplorer from './components/pages/RuralExplorer';
import HchoHotspotAnalysis from './components/pages/HchoHotspotAnalysis';
import MumbaiAqiWeather from './components/pages/MumbaiAqiWeather';
import ModelMethodology from './components/pages/ModelMethodology';
import DataCatalog from './components/pages/DataCatalog';
import ProjectModal from './components/common/ProjectModal';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageView>('overview');
  // Default selected district: Garhchiroli (prime rural hotspot showcasing the unmonitored challenge)
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Garhchiroli');
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800">
      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Header
          currentPage={currentPage}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onOpenInfoModal={() => setIsInfoModalOpen(true)}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {currentPage === 'overview' && (
            <OverviewDashboard
              selectedDistrict={selectedDistrict}
              onSelectDistrict={setSelectedDistrict}
              onNavigate={setCurrentPage}
            />
          )}

          {currentPage === 'rural-explorer' && (
            <RuralExplorer
              selectedDistrict={selectedDistrict}
              onSelectDistrict={setSelectedDistrict}
            />
          )}

          {currentPage === 'hotspots' && (
            <HchoHotspotAnalysis
              selectedDistrict={selectedDistrict}
              onSelectDistrict={setSelectedDistrict}
            />
          )}

          {currentPage === 'mumbai-aqi' && (
            <MumbaiAqiWeather />
          )}

          {currentPage === 'model-perf' && (
            <ModelMethodology />
          )}

          {currentPage === 'data-catalog' && (
            <DataCatalog />
          )}
        </main>
      </div>

      {/* Project Scope Modal */}
      <ProjectModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </div>
  );
};

export default App;
