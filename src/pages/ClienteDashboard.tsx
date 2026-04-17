import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../lib/AuthContext';
import { fetchPedidos, createPedido } from '../lib/api';
import { Package, Plus } from 'lucide-react';

export function ClienteDashboard() {
  const { user } = useAuth();
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form
  const [producto, setProducto] = useState('');
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');

  const loadPedidos = async () => {
    setIsLoading(true);
    try {
      const data = await fetchPedidos();
      // Filter only this client's pedidos
      setPedidos(data.filter((p: any) => p.cliente_id === user?.id));
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadPedidos();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createPedido({
        cliente_id: user.id,
        producto,
        origen,
        destino
      });
      setProducto('');
      setOrigen('');
      setDestino('');
      loadPedidos();
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusPillClass = (status: string) => {
    if (status === 'Buscando viajero') return 'bg-amber-100 text-amber-800';
    if (status === 'Producto comprado') return 'bg-sky-100 text-sky-800';
    if (status === 'En tránsito') return 'bg-green-100 text-green-800';
    return 'bg-slate-200 text-slate-700';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-100">
          <h2 className="text-base font-bold text-slate-800 mb-5 flex items-center">
            <Plus className="w-5 h-5 mr-2 text-blue-500" />
            Nueva Solicitud
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-slate-600 mb-1">¿Qué producto necesitas?</label>
              <input required type="text" value={producto} onChange={e => setProducto(e.target.value)} className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors" placeholder="Ej. Alfajores Havanna caja x12" />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-slate-600 mb-1">Ciudad o punto de compra (Origen)</label>
              <input required type="text" value={origen} onChange={e => setOrigen(e.target.value)} className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors" placeholder="Ej. Buenos Aires, Centro" />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-slate-600 mb-1">Dónde te encuentras (Destino)</label>
              <input required type="text" value={destino} onChange={e => setDestino(e.target.value)} className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors" placeholder="Ej. Rosario" />
            </div>
            <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl shadow-sm shadow-blue-500/20 text-sm font-semibold transition-all mt-2">
              Publicar Pedido
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white p-6 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-100 h-full flex flex-col">
          <div className="text-base font-bold text-slate-800 mb-5 flex justify-between items-center">
            <span className="flex items-center"><Package className="w-5 h-5 mr-2 text-blue-500" />Mis Solicitudes Activas</span>
            {pedidos.length > 0 && <span className="bg-blue-100 text-blue-800 font-bold px-2.5 py-0.5 rounded-md text-[11px]">{pedidos.length} pedidos</span>}
          </div>
          
          <div className="flex-1 overflow-y-auto pr-1">
            {isLoading ? (
              <p className="text-slate-500 text-sm text-center py-8">Cargando...</p>
            ) : pedidos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Package className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-slate-500 text-sm font-medium">No has pedido nada aún.</p>
                <p className="text-slate-400 text-xs mt-1">Llena el formulario a la izquierda para empezar.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {pedidos.map(p => (
                  <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-300 transition-colors">
                    <div>
                      <div className="text-sm font-bold text-slate-800">{p.producto}</div>
                      <div className="text-[12px] text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                        <span className="text-slate-700">{p.origen}</span>
                        <span className="text-slate-400">→</span>
                        <span className="text-slate-700">{p.destino}</span>
                      </div>
                      {p.viajero_name && (
                         <div className="text-[11px] text-slate-600 mt-2 bg-white px-2.5 py-1 rounded-md border border-slate-200 inline-flex items-center shadow-sm">
                           🎒 Llevado por: <span className="font-bold text-slate-800 ml-1">{p.viajero_name}</span>
                         </div>
                      )}
                    </div>
                    <div className="shrink-0 self-start sm:self-auto">
                      <span className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide inline-flex ${getStatusPillClass(p.estado)}`}>
                        {p.estado}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
