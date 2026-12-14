import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import geojsonData from '../../data/maharashtra_districts.json';
import hotspotsData from '../../data/district_hotspots.json';

interface MaharashtraMapProps {
  selectedDistrict?: string;
  onSelectDistrict?: (district: string) => void;
  onMapClick?: (coords: [number, number], districtName?: string) => void;
  selectedCoords?: [number, number] | null;
  selectedMonth?: string;
  height?: string;
  showChoropleth?: boolean;
}

// User-friendly color scale for HCHO levels
export function getHchoColor(value: number): string {
  if (value >= 0.00021) return '#dc2626'; // High / Hotspot (Red)
  if (value >= 0.00018) return '#f59e0b'; // Moderate (Amber)
  return '#0284c7'; // Normal / Lower (Blue)
}

export function formatHchoSci(val: number): string {
  if (!val) return '0.000000';
  return (val * 1e4).toFixed(3) + ' × 10⁻⁴';
}

export function getHchoStatusLabel(val: number): { label: string; color: string } {
  if (val >= 0.00021) return { label: 'Elevated Hotspot', color: 'text-red-700 bg-red-50 border-red-200' };
  if (val >= 0.00018) return { label: 'Moderate Level', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  return { label: 'Baseline / Normal', color: 'text-sky-700 bg-sky-50 border-sky-200' };
}

const MaharashtraMap: React.FC<MaharashtraMapProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onMapClick,
  selectedCoords,
  selectedMonth = 'annual',
  height = '480px',
  showChoropleth = true,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const districtMap = useRef(new Map(hotspotsData.map(d => [d.district, d]))).current;

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Centered on Maharashtra
      const map = L.map(mapContainerRef.current, {
        center: [19.4, 76.2],
        zoom: 7,
        minZoom: 6,
        maxZoom: 12,
        zoomControl: true,
      });

      // Standard OpenStreetMap base layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      // Map Click Handler to pick coordinates anywhere
      map.on('click', (e: L.LeafletMouseEvent) => {
        if (onMapClick) {
          onMapClick([+e.latlng.lat.toFixed(4), +e.latlng.lng.toFixed(4)]);
        }
      });

      mapInstanceRef.current = map;

      // Ensure proper size calculation on initial display
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }

    const map = mapInstanceRef.current;

    // Remove old layer
    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
    }

    const getDistrictHcho = (dName: string): number => {
      const d = districtMap.get(dName);
      if (!d) return 0.00017;
      if (selectedMonth === 'annual' || !selectedMonth) {
        return d.annual_mean_hcho;
      }
      const mMatch = d.monthly_series.find(m => m.month === selectedMonth);
      return mMatch ? mMatch.mean_hcho : d.annual_mean_hcho;
    };

    // GeoJSON layer styling
    const styleFeature = (feature: any) => {
      const dName = feature?.properties?.district;
      const hcho = getDistrictHcho(dName);
      const isSelected = selectedDistrict && dName.toLowerCase() === selectedDistrict.toLowerCase();

      return {
        fillColor: showChoropleth ? getHchoColor(hcho) : '#0284c7',
        weight: isSelected ? 3.5 : 1.2,
        opacity: 1,
        color: isSelected ? '#0f172a' : '#ffffff',
        fillOpacity: isSelected ? 0.85 : 0.6,
      };
    };

    const geojsonLayer = L.geoJSON(geojsonData as any, {
      style: styleFeature,
      onEachFeature: (feature, layer) => {
        const dName = feature?.properties?.district;
        const dInfo = districtMap.get(dName);
        const hcho = getDistrictHcho(dName);
        const status = getHchoStatusLabel(hcho);

        const stationLabel = dInfo?.has_cpcb_ground_truth
          ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800">✓ Ground Station: ${dInfo.cpcb_stations} active</span>`
          : `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">Ground Station: Not Available</span>`;

        const tooltipContent = `
          <div class="p-2 space-y-1 font-sans text-xs">
            <div class="flex items-center justify-between border-b border-slate-200 pb-1">
              <span class="font-bold text-slate-900 text-sm">${dName}</span>
              <span class="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-700">Rank #${dInfo?.rank || '-'}</span>
            </div>
            <div class="pt-0.5">
              <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${status.color}">
                ${status.label}
              </span>
            </div>
            <div class="text-slate-600 text-xs pt-1">
              <span class="font-medium text-slate-800">Satellite HCHO:</span> <span class="font-mono text-slate-900 font-bold">${formatHchoSci(hcho)} mol/m²</span>
            </div>
            <div class="pt-1">${stationLabel}</div>
            <div class="text-[10px] text-teal-700 font-semibold pt-1">Click to select this district</div>
          </div>
        `;

        layer.bindTooltip(tooltipContent, {
          sticky: true,
          direction: 'auto',
          className: 'custom-leaflet-tooltip',
        });

        layer.on({
          mouseover: (e) => {
            const target = e.target;
            target.setStyle({
              weight: 3,
              color: '#0f172a',
              fillOpacity: 0.85,
            });
            target.bringToFront();
          },
          mouseout: (e) => {
            geojsonLayer.resetStyle(e.target);
          },
          click: (e) => {
            if (onSelectDistrict) {
              onSelectDistrict(dName);
            }
            if (onMapClick) {
              onMapClick([+e.latlng.lat.toFixed(4), +e.latlng.lng.toFixed(4)], dName);
            }
          },
        });
      },
    }).addTo(map);

    geojsonLayerRef.current = geojsonLayer;

    // Pan to district if selected
    if (selectedDistrict) {
      const dInfo = districtMap.get(selectedDistrict);
      if (dInfo && dInfo.centroid) {
        map.panTo(dInfo.centroid as [number, number], { animate: true });
      }
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 150);
  }, [selectedDistrict, selectedMonth, showChoropleth]);

  // Marker for pinned coordinates
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (markerRef.current) {
      map.removeLayer(markerRef.current);
      markerRef.current = null;
    }

    if (selectedCoords && selectedCoords[0] && selectedCoords[1]) {
      const [lat, lng] = selectedCoords;

      const pinIcon = L.divIcon({
        className: 'custom-pin',
        html: `
          <div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-rose-400 opacity-75"></span>
            <div class="relative w-8 h-8 bg-rose-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center text-white text-xs font-bold">
              📍
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      const marker = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
      marker.bindPopup(`
        <div class="p-2 text-xs font-sans">
          <div class="font-bold text-slate-900 border-b pb-1 mb-1">Pinned Location</div>
          <div class="font-mono text-slate-700">Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)}</div>
          <div class="mt-1 text-teal-700 font-semibold">Location Connected to Dashboard</div>
        </div>
      `).openPopup();

      markerRef.current = marker;
      map.setView([lat, lng], Math.max(map.getZoom(), 8), { animate: true });
    }
  }, [selectedCoords]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white">
      <div ref={mapContainerRef} style={{ height, width: '100%' }} />

      {/* Floating Map Legend (Clear & User-Friendly) */}
      {showChoropleth && (
        <div className="absolute bottom-4 right-4 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-3 rounded-xl border border-slate-200 shadow-lg text-xs font-sans space-y-2 max-w-[210px]">
          <div className="font-bold text-slate-900 flex items-center justify-between">
            <span>Air Quality / HCHO</span>
            <span className="text-[10px] text-slate-500 font-medium">2025</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-sm bg-[#dc2626] shrink-0"></span>
              <span className="text-[11px] text-slate-700">High / Hotspot</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-sm bg-[#f59e0b] shrink-0"></span>
              <span className="text-[11px] text-slate-700">Moderate Level</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-sm bg-[#0284c7] shrink-0"></span>
              <span className="text-[11px] text-slate-700">Normal / Baseline</span>
            </div>
          </div>
          <div className="pt-1 border-t border-slate-100 text-[10px] text-teal-700 font-medium">
            💡 Click any district on the map
          </div>
        </div>
      )}
    </div>
  );
};

export default MaharashtraMap;
