
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../../types';

interface KitchenDashboardProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus, reason?: string) => void;
  onAddKitchenNote: (orderId: string, note: string) => void;
}

const KitchenDashboard: React.FC<KitchenDashboardProps> = ({ orders, onUpdateStatus, onAddKitchenNote }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Filtramos pedidos activos para cocina y ordenamos estrictamente por fecha de creación (FIFO)
  const pendingOrders = orders
    .filter(o => o.status === OrderStatus.PENDING || o.status === OrderStatus.PREPARING)
    .sort((a, b) => a.createdAt - b.createdAt);

  const handleChefCancel = (orderId: string, table: string) => {
    const reason = window.prompt(`¿Por qué se cancela el pedido de la Mesa ${table} desde cocina?`);
    if (reason && reason.trim()) {
      onUpdateStatus(orderId, OrderStatus.CANCELLED, reason.trim());
    }
  };

  const handleStockWarning = (orderId: string, table: string) => {
    const note = window.prompt(`Mensaje para el mesero (Mesa ${table}) sobre ingrediente agotado:`, "Ingrediente agotado, favor contactar al cliente.");
    if (note && note.trim()) {
      onAddKitchenNote(orderId, note.trim());
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {pendingOrders.map(order => {
        const waitMinutes = Math.floor((now - order.createdAt) / 60000);
        const isVeryLate = waitMinutes > 20;

        return (
          <div key={order.id} className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden flex flex-col transition-all ${
            order.status === OrderStatus.PREPARING ? 'border-blue-500 scale-[1.02]' : 'border-slate-200'
          }`}>
            <div className={`p-4 flex justify-between items-center ${
              order.status === OrderStatus.PREPARING ? 'bg-blue-50 text-blue-800' : 'bg-slate-50 text-slate-800'
            }`}>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Mesa {order.tableNumber}</p>
                <p className="font-black text-xl">#{order.id.slice(-4)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Tiempo</p>
                <p className={`font-mono text-lg font-black ${isVeryLate ? 'text-red-500 animate-pulse' : ''}`}>
                  {waitMinutes}m
                </p>
              </div>
            </div>

            <div className="flex-1 p-4 space-y-4">
              {order.kitchenNote && (
                <div className="p-2 bg-orange-50 border border-orange-200 rounded-xl mb-2">
                  <p className="text-[10px] font-black text-orange-600 uppercase mb-1">Nota del Cocinero:</p>
                  <p className="text-xs font-bold text-orange-800">{order.kitchenNote}</p>
                </div>
              )}

              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start pb-2 border-b border-slate-50 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-700 shrink-0">
                      {item.quantity}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-slate-800 text-sm leading-tight">{item.productName}</p>
                      {item.notes && (
                        <div className="mt-1.5 p-2 bg-red-50 border border-red-200 rounded-lg shadow-sm">
                          <p className="text-[10px] text-red-600 italic font-black uppercase flex items-center gap-1">
                            <i className="fas fa-exclamation-triangle text-[8px]"></i> Nota especial:
                          </p>
                          <p className="text-xs font-black text-red-700 mt-0.5">{item.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button 
                onClick={() => handleChefCancel(order.id, order.tableNumber)}
                className="w-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-100 transition-colors border border-red-100"
                title="Cancelar Pedido"
              >
                <i className="fas fa-ban"></i>
              </button>

              <button 
                onClick={() => handleStockWarning(order.id, order.tableNumber)}
                className="w-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center hover:bg-orange-100 transition-colors border border-orange-100"
                title="Aviso Stock Agotado"
              >
                <i className="fas fa-bullhorn"></i>
              </button>
              
              {order.status === OrderStatus.PENDING ? (
                <button 
                  onClick={() => onUpdateStatus(order.id, OrderStatus.PREPARING)}
                  className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-black text-xs tracking-widest hover:bg-black transition-colors shadow-lg shadow-slate-100 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-fire-burner"></i>
                  COMENZAR
                </button>
              ) : (
                <button 
                  onClick={() => onUpdateStatus(order.id, OrderStatus.READY)}
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl font-black text-xs tracking-widest hover:bg-green-700 transition-colors shadow-lg shadow-green-100 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-check-circle"></i>
                  LISTO
                </button>
              )}
            </div>
          </div>
        );
      })}

      {pendingOrders.length === 0 && (
        <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-4">
            <i className="fas fa-utensils text-4xl text-green-200"></i>
          </div>
          <p className="text-xl font-bold italic">¡Cocina al día!</p>
          <p className="text-xs">No hay pedidos pendientes en este momento.</p>
        </div>
      )}
    </div>
  );
};

export default KitchenDashboard;
