
import React from 'react';
import { User, Role } from '../../types';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  const getRoleLabel = (role: Role) => {
    switch(role) {
      case Role.ADMIN: return 'Administrador';
      case Role.WAITER: return 'Mesero';
      case Role.CHEF: return 'Cocinero';
      default: return role;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-200">
            <i className="fas fa-pizza-slice text-white text-3xl"></i>
          </div>
          <h1 className="text-3xl font-bold text-slate-800">PizzApp</h1>
          <p className="text-slate-500 mt-2">Acceso al Sistema Operativo</p>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Selecciona tu Perfil</p>
          
          {users.length > 0 ? (
            users.map((user) => (
              <button
                key={user.id}
                onClick={() => onLogin(user)}
                className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-orange-50 hover:border-orange-200 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center group-hover:border-orange-200">
                    <i className={`fas ${
                      user.role === Role.ADMIN ? 'fa-user-tie' : 
                      user.role === Role.CHEF ? 'fa-hat-chef' : 'fa-bell-concierge'
                    } text-slate-400 group-hover:text-orange-500`}></i>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-700">{user.name}</p>
                    <p className="text-xs text-slate-500">{getRoleLabel(user.role)}</p>
                  </div>
                </div>
                <i className="fas fa-chevron-right text-slate-300 group-hover:text-orange-400"></i>
              </button>
            ))
          ) : (
            <div className="p-8 text-center bg-red-50 rounded-xl border border-red-100">
              <i className="fas fa-exclamation-circle text-red-400 text-2xl mb-2"></i>
              <p className="text-sm text-red-600 font-bold">No hay usuarios activos registrados.</p>
              <p className="text-xs text-red-400 mt-1">Contacte al soporte o reinicie los datos locales.</p>
              <button 
                onClick={() => { localStorage.clear(); window.location.reload(); }}
                className="mt-4 text-[10px] font-black uppercase tracking-widest text-red-700 underline"
              >
                Reiniciar Sistema
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-400">
            ALNEX Consulting &copy; 2026 | Modo Local
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
