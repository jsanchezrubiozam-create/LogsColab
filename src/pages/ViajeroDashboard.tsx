import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../lib/AuthContext';
import { fetchRutas, createRuta, fetchPedidos, assignRutaToPedido, updatePedidoEstado } from '../lib/api';
import { MapPin, Navigation, PackageCheck, Route, FileWarning, Euro } from 'lucide-react';

export function ViajeroDashboard() {
  const { user } = useAuth();
  const [rutas, setRutas] = useState<any[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [fecha, setFecha] = useState('');
  const [maxDesvio, setMaxDesvio] = useState<number>(10);
  const [precioKm, setPrecioKm] = useState<number>(0.5);
  const [precioGestion, setPrecioGestion] = useState<number>(5);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const rm = await fetchRutas();
      setRutas(rm.filter((r: any) => r.viajero_id === user?.id));
      
      const p = await fetchPedidos();
      setPedidos(p);
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createRuta({
        viajero_id: user.id,
        origen, destino, fecha, max_desvio_km: maxDesvio,
        precio_km: precioKm, precio_gestion: precioGestion
      });
      setOrigen(''); setDestino(''); setFecha(''); setMaxDesvio(10);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleClaimPedido = async (pedidoId: number, rutaId: number) => {
    if(!user) return;
    try {
      await assignRutaToPedido(pedidoId, rutaId, user.id);
      loadData();
    } catch(e) {
      console.error(e);
    }
  };

  const handleUpdateEstado = async (pedidoId: number, estado: string) => {
    try {
      await updatePedidoEstado(pedidoId, estado);
      loadData();
    } catch(e) {
      console.error(e);
    }
  };

  const myActiveRutas = rutas.filter(r => r.status === 'activa');
  const misPedidosAceptados = pedidos.filter(p => rutas.some(r => r.id === p.ruta_id) && p.estado !== 'Entregado');
  const pedidosBuscando = pedidos.filter(p => p.estado === 'Buscando viajero');

  const getStatusPillClass = (status: string) => {
    if (status === 'Buscando viajero') return 'bg-amber-100 text-amber-800';
    if (status === 'Producto comprado') return 'bg-sky-100 text-sky-800';
    if (status === 'En tránsito') return 'bg-green-100 text-green-800';
    return 'bg-slate-200 text-slate-700';
  };

  return (
    <div className="flex flex-col gap-6 w-full h-full">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-6 border border-slate-100">
          <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
            <span className="flex items-center"><Navigation className="w-5 h-5 mr-2 text-blue-500" />Publicar un Viaje</span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="block text-[13px] font-semibold text-slate-600 mb-1">Ciudad o punto de Origen</label>
                  <input required type="text" value={origen} onChange={e => setOrigen(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" placeholder="Ej. Madrid" />
               </div>
               <div>
                  <label className="block text-[13px] font-semibold text-slate-600 mb-1">Destino Final</label>
                  <input required type="text" value={destino} onChange={e => setDestino(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" placeholder="Ej. Valencia" />
               </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="block text-[13px] font-semibold text-slate-600 mb-1">Fecha prevista</label>
                  <input required type="date" value={fecha} onChange={e => setFecha(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
               </div>
               <div>
                  <label className="block text-[13px] font-semibold text-slate-600 mb-1">Desvío tolerable (km)</label>
                  <input required type="number" min="0" value={maxDesvio} onChange={e => setMaxDesvio(parseInt(e.target.value))} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" placeholder="Ej. 15" />
               </div>
            </div>
            
            <div className="border border-indigo-100 bg-indigo-50/50 p-4 rounded-xl mt-4">
              <h4 className="text-[12px] font-bold text-indigo-800 mb-3 flex items-center"><Euro className="w-4 h-4 mr-1" /> Condiciones Económicas</h4>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Precio por km desviado (€)</label>
                    <input required max="5" min="0" step="0.1" type="number" value={precioKm} onChange={e => setPrecioKm(parseFloat(e.target.value))} className="w-full px-3 py-2 border border-indigo-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div>
                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Por gestión (Fijo €)</label>
                    <input required max="50" min="0" step="1" type="number" value={precioGestion} onChange={e => setPrecioGestion(parseFloat(e.target.value))} className="w-full px-3 py-2 border border-indigo-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
              </div>
            </div>

            <p className="text-[11px] font-medium text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200 flex items-start gap-2 shadow-sm leading-tight mt-4">
              <span className="text-amber-500 text-sm">ℹ️</span> Los pagos y reintegros no se manejan en la plataforma. Deberás organizarte con los solicitantes vía Bizum, Transferencia u otro método amateur.
            </p>

            <button type="submit" className="w-full mt-4 py-3.5 bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 text-white font-bold rounded-xl transition-all text-sm">
               Confirmar Viaje
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-6 border border-slate-100 flex flex-col">
          <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
            <span className="flex items-center"><Route className="w-5 h-5 mr-2 text-blue-500" />Tus Próximos Viajes</span>
            {myActiveRutas.length > 0 && <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-md text-[11px]">{myActiveRutas.length}</span>}
          </div>
          <div className="flex-1 overflow-y-auto pr-1">
            {myActiveRutas.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-10 bg-slate-50 border-dashed border border-slate-200 rounded-xl">
                 <Route className="w-8 h-8 text-slate-300 mb-2" />
                 <p className="text-sm text-slate-500 font-medium">Aún no has propuesto ningún viaje.</p>
               </div>
            ) : (
              <div className="flex flex-col gap-3">
                {myActiveRutas.map(r => (
                  <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-start hover:border-slate-300 transition-colors">
                     <div>
                       <div className="text-[14px] font-bold text-slate-800">{r.origen} → {r.destino}</div>
                       <div className="text-[12px] text-slate-500 mt-1 font-medium">{r.fecha} • Desvío: <span className="text-slate-700">{r.max_desvio_km}km</span></div>
                       <div className="text-[11px] text-indigo-600 font-semibold mt-2 bg-indigo-50 px-2 py-1 inline-block rounded-md">
                         Tarifas: {r.precio_km}€/km + {r.precio_gestion}€ gestión
                       </div>
                     </div>
                     <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-green-100 text-green-800 shadow-sm border border-green-200">En pie</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
         {myActiveRutas.length > 0 && (
           <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-6 border border-slate-100 flex flex-col">
             <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
               <span>Pedidos Disponibles (Zonas Cercanas)</span>
             </div>
             {pedidosBuscando.length === 0 ? <p className="text-sm text-slate-500 text-center py-6 bg-slate-50 rounded-xl border border-slate-200 border-dashed">No hay pedidos nuevos a la vista.</p> : (
               <div className="flex flex-col gap-4">
                 {pedidosBuscando.map(p => (
                   <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 shadow-sm flex flex-col gap-3">
                     <div className="flex justify-between items-start">
                       <div>
                         <div className="text-[15px] font-bold text-slate-800">{p.producto}</div>
                         <div className="text-[12px] text-slate-500 mt-1 font-medium text-slate-600">Desde <span className="text-slate-800">{p.origen}</span> hacia <span className="text-slate-800">{p.destino}</span></div>
                       </div>
                       <span className={`px-2.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${getStatusPillClass(p.estado)}`}>
                         Buscando
                       </span>
                     </div>
                     <div className="flex items-center gap-2 mt-2 pt-3 border-t border-slate-200">
                        <select id={`ruta-sel-${p.id}`} className="flex-1 text-[13px] font-medium bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer">
                          {myActiveRutas.map(r => <option key={r.id} value={r.id}>Vincular con viaje a {r.destino}</option>)}
                        </select>
                        <button 
                         onClick={() => {
                           const sel = document.getElementById(`ruta-sel-${p.id}`) as HTMLSelectElement;
                           handleClaimPedido(p.id, parseInt(sel.value));
                         }}
                         className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-slate-700 hover:-translate-y-0.5 transition-all whitespace-nowrap">
                          ¡Yo lo llevo!
                        </button>
                     </div>
                   </div>
                 ))}
               </div>
             )}
           </div>
         )}

         {misPedidosAceptados.length > 0 && (
           <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-6 border border-slate-100 flex flex-col">
             <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
               <span className="flex items-center"><PackageCheck className="w-5 h-5 mr-2 text-indigo-500" />Tus Compromisos Actuales</span>
               <span className="bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold px-2 py-0.5 rounded-md text-[11px]">{misPedidosAceptados.length} activos</span>
             </div>
             <div className="flex flex-col gap-3">
               {misPedidosAceptados.map(p => (
                 <div key={p.id} className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-white/50 border border-indigo-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-[0_2px_10px_rgba(99,102,241,0.05)] hover:shadow-md transition-shadow">
                   <div>
                     <div className="text-[15px] font-bold text-slate-800">{p.producto}</div>
                     <div className="text-[12px] text-slate-500 mt-1.5 font-medium">Llevar a: <span className="text-slate-800 font-semibold">{p.cliente_name}</span></div>
                     <div className="text-[12px] text-slate-500 font-medium">Trayecto: {p.origen} → {p.destino}</div>
                     <div className="mt-2 inline-flex border border-indigo-200 items-center justify-center bg-white px-2.5 py-1 rounded-md text-[11px] font-bold text-indigo-600 shadow-sm">
                       ESTADO: {p.estado.toUpperCase()}
                     </div>
                   </div>
                   <div className="flex sm:flex-row xl:flex-col gap-2 shrink-0">
                     <button onClick={() => handleUpdateEstado(p.id, 'Producto comprado')} className="flex-1 text-center bg-white border border-slate-200 text-slate-700 px-3 py-2 text-xs font-bold rounded-lg shadow-sm hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-slate-300">
                       Comprado
                     </button>
                     <button onClick={() => handleUpdateEstado(p.id, 'En tránsito')} className="flex-1 text-center bg-white border border-slate-200 text-slate-700 px-3 py-2 text-xs font-bold rounded-lg shadow-sm hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-slate-300">
                       En tránsito
                     </button>
                     <button onClick={() => handleUpdateEstado(p.id, 'Entregado')} className="flex-1 xl:mt-1 text-center bg-green-500 text-white border border-transparent shadow-sm shadow-green-500/30 px-3 py-2 text-xs font-bold rounded-lg hover:bg-green-600 transition-all focus:ring-2 focus:ring-green-500 focus:ring-offset-1">
                       Listo ✔
                     </button>
                   </div>
                 </div>
               ))}
             </div>
           </div>
         )}
      </div>
    </div>
  );
}
