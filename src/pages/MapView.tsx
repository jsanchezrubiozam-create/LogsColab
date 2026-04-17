/// <reference types="vite/client" />
import { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { fetchRutas, fetchPedidos } from '../lib/api';
import { Map as MapIcon } from 'lucide-react';

export function MapView() {
  const [rutas, setRutas] = useState<any[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);

  useEffect(() => {
    fetchRutas().then(setRutas).catch(console.error);
    fetchPedidos().then(setPedidos).catch(console.error);
  }, []);

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-amber-800">
              API Key Requerida
            </p>
            <p className="text-sm text-amber-700 mt-1">
              Para visualizar el mapa interactivo, configura <strong>VITE_GOOGLE_MAPS_API_KEY</strong> en el panel de Secrets de AI Studio.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-5 border border-slate-100 flex flex-col h-full flex-1">
      <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
        <span className="flex items-center"><MapIcon className="w-5 h-5 mr-2 text-blue-500" />Mapa de Rutas Activas (Demostración)</span>
      </div>
      
      <div className="w-full h-[550px] bg-slate-200 rounded-xl overflow-hidden relative border border-slate-200 shadow-inner">
        <APIProvider apiKey={apiKey}>
          <Map defaultCenter={{ lat: -34.6037, lng: -58.3816 }} defaultZoom={6} mapId="DEMO_MAP_ID">
            {rutas.map((ruta, i) => (
              <AdvancedMarker key={i} position={{ lat: -34.6037 + (i * 0.1), lng: -58.3816 + (i * 0.1) }}>
                <Pin background={'#3b82f6'} borderColor={'#ffffff'} glyphColor={'#ffffff'} scale={1.2} />
              </AdvancedMarker>
            ))}
          </Map>
        </APIProvider>
        
        {/* Overlay Demo similar al tema */}
        <div className="absolute top-5 left-5 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-white/50 text-xs">
          <strong className="text-slate-800 font-bold block mb-1">Rutas en cobertura</strong>
          <div className="text-slate-600">Mostrando {rutas.length} conductores</div>
          <div className="text-slate-600">Pedidos buscando: {pedidos.filter(p => p.estado === 'Buscando viajero').length}</div>
        </div>
      </div>
      
      <div className="mt-4 text-[11px] text-slate-500 font-medium">
        * En una integración productiva, las posiciones dinámicas se calculan mediante la API de Geocoding.
      </div>
    </div>
  );
}
