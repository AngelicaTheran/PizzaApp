
import React from 'react';
import { User, Role } from '../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  activeSection: string;
  onNavigate: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, activeSection, onNavigate }) => {
  const getRoleLabel = (role: Role) => {
    switch(role) {
      case Role.ADMIN: return 'Administrador';
      case Role.WAITER: return 'Mesero';
      case Role.CHEF: return 'Cocinero';
      default: return role;
    }
  };

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
            <i className="fas fa-pizza-slice text-white text-xl"></i>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">PizzApp</span>
        </div>

        <nav className="space-y-1">
          {user.role === Role.ADMIN && (
            <>
              <SidebarItem icon="fa-chart-pie" label="Panel General" active={activeSection === 'admin'} onClick={() => onNavigate('admin')} />
              <SidebarItem icon="fa-coins" label="Finanzas" active={activeSection === 'finances'} onClick={() => onNavigate('finances')} />
              <SidebarItem icon="fa-boxes-stacked" label="Inventario" active={activeSection === 'inventory'} onClick={() => onNavigate('inventory')} />
              <SidebarItem icon="fa-users" label="Personal" active={activeSection === 'users'} onClick={() => onNavigate('users')} />
            </>
          )}
          {user.role === Role.WAITER && (
            <SidebarItem icon="fa-concierge-bell" label="Mis Órdenes" active={true} onClick={() => {}} />
          )}
          {user.role === Role.CHEF && (
            <SidebarItem icon="fa-fire-burner" label="Cocina" active={true} onClick={() => {}} />
          )}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
            <i className="fas fa-user text-slate-500 text-sm"></i>
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-slate-800 truncate">{user.name}</p>
            <p className="text-xs text-slate-500">{getRoleLabel(user.role)}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors font-medium"
        >
          <i className="fas fa-right-from-bracket"></i>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

const SidebarItem: React.FC<{ icon: string; label: string; active?: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
      active 
        ? 'bg-orange-50 text-orange-600 border border-orange-100' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <i className={`fas ${icon} w-5`}></i>
    {label}
  </button>
);

export default Sidebar;
