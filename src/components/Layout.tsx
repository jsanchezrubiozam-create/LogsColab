import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Map, LogOut, Package, Route } from 'lucide-react';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return <Outlet />;

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      <aside className="w-64 bg-slate-800 text-white flex flex-col p-6 shrink-0 z-10 shadow-xl">
        <div className="text-[22px] font-extrabold tracking-tight mb-8 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Package className="text-white w-5 h-5" />
          </div>
          LogiColab
        </div>
        <nav className="flex flex-col gap-2 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2 mt-2 px-1">Panel Principal</div>
          <Link to="/solicitudes" className={`px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-semibold transition-all ${isActive('/solicitudes') ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
            <Package className="w-5 h-5" />
            Mis Solicitudes
          </Link>
          <Link to="/viajes" className={`px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-semibold transition-all ${isActive('/viajes') ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
            <Route className="w-5 h-5" />
            Mis Rutas de Viaje
          </Link>
          
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2 mt-6 px-1">Global</div>
          <Link to="/map" className={`px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-semibold transition-all ${isActive('/map') ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
            <Map className="w-5 h-5" />
            Explorar Mapa
          </Link>
        </nav>
        <button
          onClick={handleLogout}
          className="mt-auto px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-colors text-left"
        >
          <LogOut className="w-5 h-5" />
          Cerrar sesión
        </button>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-y-auto w-full">
        <header className="px-8 py-8 pb-4 flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
              {isActive('/solicitudes') ? 'Panel de Cliente' : isActive('/viajes') ? 'Panel de Viajero' : 'Mapa Interactivo'}
            </h1>
            <p className="text-[13px] font-medium text-slate-500 mt-1">
              {isActive('/solicitudes') ? 'Solicita y rastrea el avance de tus pedidos.' : isActive('/viajes') ? 'Amortiza tu viaje llevando o comprando pedidos.' : 'Previsualiza la actividad global.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[13px] font-bold text-slate-800 tracking-tight">{user.name}</div>
              <div className="text-[11px] text-slate-500 font-medium">{user.email}</div>
            </div>
            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600 border-2 border-white shadow-sm">
               {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="flex-1 px-8 py-6 max-w-6xl w-full mx-auto flex flex-col gap-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
