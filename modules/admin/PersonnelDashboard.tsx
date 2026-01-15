
import React, { useState, useMemo } from 'react';
import { AppState, Role, User, AuditLog, Shift } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface PersonnelDashboardProps {
  state: AppState;
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onAddUser: (user: Omit<User, 'id' | 'hireDate' | 'isActive'>) => void;
}

const PersonnelDashboard: React.FC<PersonnelDashboardProps> = ({ state, onUpdateUser, onAddUser }) => {
  const [activeTab, setActiveTab] = useState<'employees' | 'performance' | 'shifts' | 'audit'>('employees');
  const [isAdding, setIsAdding] = useState(false);

  // Ranking de Ventas por Mesero
  const waiterRanking = useMemo(() => {
    const stats: Record<string, { name: string, total: number, count: number }> = {};
    
    state.users.filter(u => u.role === Role.WAITER).forEach(u => {
      stats[u.id] = { name: u.name, total: 0, count: 0 };
    });

    state.invoices.forEach(inv => {
      const order = state.orders.find(o => o.id === inv.orderId);
      if (order && stats[order.waiterId]) {
        stats[order.waiterId].total += inv.total;
        stats[order.waiterId].count += 1;
      }
    });

    return Object.entries(stats)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [state.invoices, state.orders, state.users]);

  const handleAddEmployee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onAddUser({
      name: formData.get('name') as string,
      role: formData.get('role') as Role,
      hourlyRate: parseFloat(formData.get('hourlyRate') as string) || 0,
    });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Recursos Humanos</h2>
          <p className="text-xs text-slate-500 font-medium">Gestión de talento y control de operaciones</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
          {['employees', 'performance', 'shifts', 'audit'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${
                activeTab === tab ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400'
              }`}
            >
              {tab === 'employees' ? 'Plantilla' : tab === 'performance' ? 'Ranking' : tab === 'shifts' ? 'Turnos' : 'Auditoría'}
            </button>
          ))}
        </div>

        {activeTab === 'employees' && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all"
          >
            Nuevo Empleado
          </button>
        )}
      </header>

      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.users.map(employee => (
            <div key={employee.id} className={`bg-white p-6 rounded-3xl border shadow-sm transition-all ${employee.isActive ? 'border-slate-100' : 'opacity-60 bg-slate-50 border-dashed'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500">
                  <i className={`fas ${employee.role === Role.ADMIN ? 'fa-user-tie' : employee.role === Role.CHEF ? 'fa-hat-chef' : 'fa-bell-concierge'} text-xl`}></i>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase border ${
                    employee.role === Role.ADMIN ? 'bg-purple-50 text-purple-600 border-purple-100' :
                    employee.role === Role.CHEF ? 'bg-blue-50 text-blue-600 border-blue-100' :
                    'bg-orange-50 text-orange-600 border-orange-100'
                  }`}>
                    {employee.role}
                  </span>
                  <span className={`mt-1 text-[8px] font-black ${employee.isActive ? 'text-green-500' : 'text-red-500'}`}>
                    {employee.isActive ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </div>
              </div>
              
              <h4 className="font-black text-slate-800 text-sm mb-1 uppercase tracking-tighter">{employee.name}</h4>
              <p className="text-[10px] text-slate-400 font-bold mb-4 uppercase">Ingreso: {new Date(employee.hireDate).toLocaleDateString()}</p>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                <div>
                  <p className="text-[9px] font-black text-slate-300 uppercase">Tarifa Hora</p>
                  <p className="text-sm font-black text-slate-700">${employee.hourlyRate.toFixed(2)}</p>
                </div>
                <div className="flex items-center justify-end">
                  <button 
                    onClick={() => onUpdateUser(employee.id, { isActive: !employee.isActive })}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${employee.isActive ? 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-green-50 text-green-500 hover:bg-green-500 hover:text-white'}`}
                    title={employee.isActive ? "Desactivar" : "Activar"}
                  >
                    <i className={`fas ${employee.isActive ? 'fa-user-slash' : 'fa-user-check'} text-xs`}></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Ranking de Ventas Acumuladas</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waiterRanking}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none' }} />
                  <Bar dataKey="total" fill="#f97316" radius={[6, 6, 0, 0]}>
                    {waiterRanking.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#f97316' : '#fed7aa'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <tr>
                  <th className="px-6 py-4">Mesero</th>
                  <th className="px-6 py-4">Órdenes</th>
                  <th className="px-6 py-4 text-right">Total Vendido</th>
                  <th className="px-6 py-4 text-right">Comisión (3%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {waiterRanking.map((w, idx) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-500'}`}>
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-800 uppercase">{w.name}</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-500">{w.count}</td>
                    <td className="px-6 py-4 text-right font-black text-slate-800">${w.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-black text-green-600">${(w.total * 0.03).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'shifts' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
           <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Empleado</th>
                  <th className="px-6 py-4">Entrada</th>
                  <th className="px-6 py-4">Salida</th>
                  <th className="px-6 py-4">Horas</th>
                  <th className="px-6 py-4 text-right">Pago Estimado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.shifts.slice().reverse().map(shift => {
                  const user = state.users.find(u => u.id === shift.userId);
                  return (
                    <tr key={shift.id} className="text-xs group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-black text-slate-700 uppercase">{user?.name || 'Desconocido'}</p>
                        <p className="text-[9px] text-slate-400 font-bold">{user?.role}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(shift.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {shift.endTime ? new Date(shift.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : <span className="text-orange-500 font-black animate-pulse">EN TURNO</span>}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">{shift.totalHours.toFixed(2)}h</td>
                      <td className="px-6 py-4 text-right font-black text-slate-900">
                        ${(shift.totalHours * (user?.hourlyRate || 0)).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
           </table>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
            <i className="fas fa-shield-halved text-slate-400"></i>
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inmutable Activity Log</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-[9px] font-black uppercase text-slate-400 sticky top-0">
                <tr>
                  <th className="px-6 py-3">Timestamp</th>
                  <th className="px-6 py-3">Usuario</th>
                  <th className="px-6 py-3">Acción</th>
                  <th className="px-6 py-3">Detalles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.auditLogs.slice().reverse().map(log => {
                  const user = state.users.find(u => u.id === log.userId);
                  return (
                    <tr key={log.id} className="text-[10px] hover:bg-slate-50/50">
                      <td className="px-6 py-3 font-mono text-slate-400">
                        {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="px-6 py-3 font-black text-slate-700 uppercase">{user?.name || 'Sistema'}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-0.5 rounded-md font-black ${
                          log.severity === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                          log.severity === 'WARNING' ? 'bg-orange-100 text-orange-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-slate-500 italic">{log.details}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Añadir Empleado */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 border border-slate-100">
            <h3 className="text-xl font-black text-slate-800 uppercase mb-6">Nuevo Integrante</h3>
            <form onSubmit={handleAddEmployee} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Nombre Completo</label>
                <input name="name" required className="w-full border-2 border-slate-50 rounded-xl p-3 focus:border-orange-500 outline-none text-sm font-bold bg-slate-50" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Rol</label>
                <select name="role" className="w-full border-2 border-slate-50 rounded-xl p-3 focus:border-orange-500 outline-none text-sm font-bold bg-slate-50">
                  <option value={Role.WAITER}>Mesero</option>
                  <option value={Role.CHEF}>Cocinero</option>
                  <option value={Role.ADMIN}>Administrador</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Tarifa Hora ($)</label>
                <input name="hourlyRate" type="number" step="0.01" required className="w-full border-2 border-slate-50 rounded-xl p-3 focus:border-orange-500 outline-none text-sm font-bold bg-slate-50" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-3 text-xs font-black uppercase text-slate-400 tracking-widest">Cancelar</button>
                <button type="submit" className="flex-1 bg-orange-600 text-white py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-orange-100">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonnelDashboard;
