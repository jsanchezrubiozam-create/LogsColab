export async function fetchPedidos() {
  const res = await fetch('/api/pedidos');
  if (!res.ok) throw new Error('Error fetching pedidos');
  return res.json();
}

export async function createPedido(data: { cliente_id: number; producto: string; origen: string; destino: string; }) {
  const res = await fetch('/api/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Error creating pedido');
  return res.json();
}

export async function updatePedidoEstado(id: number, estado: string) {
  const res = await fetch(`/api/pedidos/${id}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado }),
  });
  if (!res.ok) throw new Error('Error updating estado');
  return res.json();
}

export async function fetchRutas() {
  const res = await fetch('/api/rutas');
  if (!res.ok) throw new Error('Error fetching rutas');
  return res.json();
}

export async function createRuta(data: { viajero_id: number; origen: string; destino: string; fecha: string; max_desvio_km: number; precio_km: number; precio_gestion: number; }) {
  const res = await fetch('/api/rutas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Error creating ruta');
  return res.json();
}

export async function assignRutaToPedido(pedidoId: number, rutaId: number, viajeroId: number) {
  const res = await fetch(`/api/pedidos/${pedidoId}/ruta`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ruta_id: rutaId, viajero_id: viajeroId }),
  });
  if (!res.ok) throw new Error('Error assigning ruta');
  return res.json();
}
