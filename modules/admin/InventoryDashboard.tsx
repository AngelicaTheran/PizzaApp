
import React, { useState } from 'react';
import { AppState, MovementType, Ingredient } from '../../types';

interface InventoryDashboardProps {
  state: AppState;
  onUpdateStock: (id: string, amount: number, type: MovementType, reason: string) => void;
}

const InventoryDashboard: React.FC<InventoryDashboardProps> = ({ state, onUpdateStock }) => {
  const [activeTab, setActiveTab] = useState<'stock' | 'costs' | 'movements' | 'suppliers'>('stock');

  // Cálculo de Costo de Recetas
  const productCosts = state.products.map(p => {
    const cost = p.recipe.reduce((acc, r) => {
      const ing = state.ingredients.find(i => i.id === r.ingredientId);
      return acc + (ing ? ing.costPerUnit * r.quantity : 0);
    }, 0);
    return { name: p.name, price: p.price, cost, margin: p.price - cost };
  });

  const handleStockAdjustment = (ingId: string) => {
    const amount = parseFloat(prompt("Cantidad a ajustar (ej: 10 para entrada, -2 para merma/desperdicio):") || "0");
    if (amount === 0) return;
    const type = amount > 0 ? MovementType.ENTRY : MovementType.EXIT_WASTE;
    const reason = prompt("Motivo del ajuste:") || "Ajuste manual de inventario";
    onUpdateStock(ingId, amount, type, reason);
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Gestión de Inventario</h2>
          <p className="text-xs text-slate-500 font-medium">Control de insumos, costos y trazabilidad</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveTab('stock')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'stock' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400'}`}>Stock</button>
          <button onClick={() => setActiveTab('costs')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'costs' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400'}`}>Costos</button>
          <button onClick={() => setActiveTab('movements')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'movements' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400'}`}>Kardex</button>
          <button onClick={() => setActiveTab('suppliers')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'suppliers' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400'}`}>Proveedores</button>
        </div>
      </header>

      {activeTab === 'stock' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-300">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <tr>
                <th className="px-6 py-4">Insumo</th>
                <th className="px-6 py-4">Existencia</th>
                <th className="px-6 py-4">Costo Unit.</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Ajuste</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.ingredients.map(ing => (
                <tr key={ing.id} className="hover:bg-slate-50/50 group transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">{ing.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{ing.unit}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm font-black text-slate-700">{ing.stock.toFixed(2)}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">${ing.costPerUnit.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    {ing.stock <= ing.minStock ? (
                      <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-lg text-[9px] font-black border border-red-200">PEDIR URGENTE</span>
                    ) : (
                      <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-lg text-[9px] font-black border border-green-200">STOCK OK</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => handleStockAdjustment(ing.id)} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-orange-500 hover:text-white transition-all shadow-sm">
                      <i className="fas fa-edit text-xs"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'costs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in slide-in-from-bottom-2 duration-300">
          {productCosts.map(p => (
            <div key={p.name} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:border-orange-200 transition-all">
              <h4 className="font-black text-slate-800 text-sm mb-4 uppercase tracking-tighter">{p.name}</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold uppercase">Precio Venta</span>
                  <span className="text-slate-800 font-black">${p.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold uppercase">Costo Receta</span>
                  <span className="text-red-500 font-black">${p.cost.toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-green-600 tracking-widest">Utilidad Bruta</span>
                  <span className="text-xl font-black text-slate-900">${p.margin.toFixed(2)}</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-2 text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase">Eficiencia de Margen</p>
                   <p className="text-sm font-black text-orange-600">{((p.margin / p.price) * 100).toFixed(0)}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'movements' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
           <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
              <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest">Kardex de Inventario</h3>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <i className="fas fa-filter"></i>
                <span>Últimos 50 Movimientos</span>
              </div>
           </div>
           <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Insumo</th>
                  <th className="px-6 py-4">Operación</th>
                  <th className="px-6 py-4">Cantidad</th>
                  <th className="px-6 py-4">Concepto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.movements.slice(0, 50).map(mov => {
                  const ing = state.ingredients.find(i => i.id === mov.ingredientId);
                  return (
                    <tr key={mov.id} className="text-xs group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-slate-400 font-mono">
                        {new Date(mov.date).toLocaleDateString()}
                        <span className="block text-[10px] font-bold">{new Date(mov.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">{ing?.name || 'Insumo Eliminado'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-[6px] font-black text-[9px] uppercase border ${
                          mov.type === MovementType.ENTRY ? 'bg-green-50 text-green-700 border-green-100' :
                          mov.type === MovementType.EXIT_SALE ? 'bg-blue-50 text-blue-700 border-blue-100' :
                          'bg-red-50 text-red-700 border-red-100'
                        }`}>
                          {mov.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className={`px-6 py-4 font-black text-sm ${mov.type === MovementType.ENTRY ? 'text-green-600' : 'text-red-600'}`}>
                        {mov.type === MovementType.ENTRY ? '+' : '-'}{mov.quantity.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium italic">{mov.reason}</td>
                    </tr>
                  );
                })}
              </tbody>
           </table>
        </div>
      )}

      {activeTab === 'suppliers' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in zoom-in-95 duration-300">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <tr>
                <th className="px-6 py-4">Proveedor</th>
                <th className="px-6 py-4">Atención</th>
                <th className="px-6 py-4">Giro / Categoría</th>
                <th className="px-6 py-4">Contacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.suppliers.map(sup => (
                <tr key={sup.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-sm text-slate-800">{sup.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{sup.contactName}</td>
                  <td className="px-6 py-4 text-[10px] font-black">
                    <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded-lg uppercase">{sup.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-mono font-bold text-slate-700">{sup.phone}</p>
                    <p className="text-[10px] text-slate-400">{sup.email}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InventoryDashboard;
