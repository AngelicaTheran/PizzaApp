
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, Order, OrderStatus, OrderItem, PaymentMethod, Invoice } from '../../types';
import { toast } from '../../components/Toast';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface WaiterDashboardProps {
  orders: Order[];
  products: Product[];
  onCreateOrder: (table: string, items: OrderItem[]) => void;
  onAddItemsToOrder: (orderId: string, items: OrderItem[]) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus, reason?: string) => void;
  onFinalizePayment: (orderId: string, paymentData: { method: PaymentMethod, customerName: string, customerTaxId: string }) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  'Pizza': 'Pizzas',
  'Drink': 'Bebidas',
  'Dessert': 'Postres',
  'Side': 'Adicionales'
};

const WaiterDashboard: React.FC<WaiterDashboardProps> = ({ 
  orders, 
  products, 
  onCreateOrder,
  onAddItemsToOrder,
  onUpdateStatus,
  onFinalizePayment
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('Pizza');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  // Payment Form States
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [customerName, setCustomerName] = useState('');
  const [customerTaxId, setCustomerTaxId] = useState('');

  const activeOrders = useMemo(() => orders.filter(o => 
    o.status !== OrderStatus.PAID && 
    o.status !== OrderStatus.CANCELLED
  ).sort((a,b) => a.createdAt - b.createdAt), [orders]);

  useEffect(() => {
    if (isModalOpen && tableNumber === '' && !editingOrderId) {
      const activeTableNums = activeOrders
        .map(o => parseInt(o.tableNumber))
        .filter(n => !isNaN(n));
      
      const nextTable = activeTableNums.length > 0 
        ? Math.max(...activeTableNums) + 1 
        : 1;
      
      setTableNumber(nextTable.toString());
    }
  }, [isModalOpen, activeOrders, tableNumber, editingOrderId]);

  const categories = useMemo(() => {
    return Array.from(new Set(products.map(p => p.category)));
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId: product.id, productName: product.name, quantity: 1, price: product.price, notes: '' }];
    });
  };

  const updateItemNote = (productId: string, notes: string) => {
    setCart(prev => prev.map(i => i.productId === productId ? { ...i, notes } : i));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  const submitOrder = () => {
    if (!tableNumber || cart.length === 0) return;
    
    if (editingOrderId) {
      onAddItemsToOrder(editingOrderId, cart);
    } else {
      onCreateOrder(tableNumber, cart);
    }
    
    setCart([]);
    setTableNumber('');
    setEditingOrderId(null);
    setIsModalOpen(false);
  };

  const openAddItemsModal = (order: Order) => {
    setEditingOrderId(order.id);
    setTableNumber(order.tableNumber);
    setCart([]); 
    setIsModalOpen(true);
  };

  const handleOpenPayment = (order: Order) => {
    setSelectedOrder(order);
    setCustomerName('');
    setCustomerTaxId('');
    setIsPaymentModalOpen(true);
  };

  const openCancelModal = (order: Order) => {
    setSelectedOrder(order);
    setCancelReason('');
    setIsCancelModalOpen(true);
  };

  const confirmCancellation = () => {
    if (!selectedOrder) return;
    if (!cancelReason.trim()) {
      toast.error("Por favor ingresa un motivo para cancelar.");
      return;
    }
    
    onUpdateStatus(selectedOrder.id, OrderStatus.CANCELLED, cancelReason.trim());
    setIsCancelModalOpen(false);
    setSelectedOrder(null);
  };

  const handleProcessPayment = () => {
    if (!selectedOrder) return;
    onFinalizePayment(selectedOrder.id, {
      method: paymentMethod,
      customerName,
      customerTaxId
    });
    setIsPaymentModalOpen(false);
    setSelectedOrder(null);
  };

  const printCurrentInvoice = () => {
    window.print();
  };

  const downloadTicketPDF = async () => {
    if (!ticketRef.current || !selectedOrder) return;
    
    setIsGeneratingPdf(true);
    const element = ticketRef.current;
    const opt = {
      margin: 5,
      filename: `Ticket_Mesa_${selectedOrder.tableNumber}_${selectedOrder.id.slice(-4)}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 3, useCORS: true },
      jsPDF: { unit: 'mm', format: [80, 200], orientation: 'portrait' }
    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("Error generating Ticket PDF", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-lg font-bold text-slate-800">Mesas Activas</h2>
        <button 
          onClick={() => { setEditingOrderId(null); setTableNumber(''); setCart([]); setIsModalOpen(true); }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg shadow-orange-100 flex items-center gap-2 transition-transform active:scale-95"
        >
          <i className="fas fa-plus"></i>
          <span className="hidden sm:inline">Nuevo Pedido</span>
          <span className="sm:hidden text-sm">Pedido</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 print:hidden">
        {activeOrders.map(order => (
          <div key={order.id} className={`bg-white rounded-2xl border p-4 shadow-sm transition-all ${order.status === OrderStatus.DELIVERED ? 'border-orange-200 bg-orange-50/20 shadow-orange-50' : 'border-slate-200'} ${order.kitchenNote ? 'border-orange-400 ring-2 ring-orange-100 ring-opacity-50' : ''}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black border transition-colors ${order.status === OrderStatus.DELIVERED ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-50 text-slate-800 border-slate-100'}`}>
                  {order.tableNumber}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">ID Pedido</p>
                  <p className="text-xs font-mono font-bold">#{order.id.slice(-4)}</p>
                </div>
              </div>
              <StatusBadge status={order.status} />
            </div>

            {order.kitchenNote && (
              <div className="mb-4 p-2 bg-orange-600 rounded-xl animate-pulse flex items-center gap-3">
                <i className="fas fa-bullhorn text-white text-sm"></i>
                <div className="flex-1 overflow-hidden">
                  <p className="text-[9px] font-black text-white uppercase tracking-widest leading-none mb-0.5">Mensaje de Cocina</p>
                  <p className="text-xs font-bold text-white leading-tight truncate">{order.kitchenNote}</p>
                </div>
              </div>
            )}
            
            <div className="space-y-2 mb-4 max-h-32 overflow-y-auto pr-1">
              {order.items.map((item, idx) => (
                <div key={idx} className="bg-white/50 p-2 rounded-lg border border-slate-100">
                  <div className="flex justify-between text-xs text-slate-600 mb-0.5">
                    <span><span className="font-bold text-orange-500">{item.quantity}x</span> {item.productName}</span>
                    <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                  {item.notes && (
                    <p className="text-[9px] text-red-600 font-bold italic leading-tight">
                      <i className="fas fa-sticky-note mr-1"></i> {item.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="font-black text-slate-800">${order.total.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 italic">Recibido hace {Math.floor((Date.now() - order.createdAt) / 60000)}m</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => openAddItemsModal(order)}
                  className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <i className="fas fa-plus-circle text-[10px]"></i>
                  Añadir
                </button>

                <button 
                  onClick={() => openCancelModal(order)}
                  className="bg-red-50 text-red-500 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100 active:scale-95 transition-all flex items-center justify-center gap-2"
                  title="Eliminar y Restaurar"
                >
                  <i className="fas fa-trash-alt text-[10px]"></i>
                  Cancelar
                </button>

                {order.status === OrderStatus.READY && (
                  <button 
                    onClick={() => onUpdateStatus(order.id, OrderStatus.DELIVERED)}
                    className="flex-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-blue-100 active:scale-95 transition-transform flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-utensils text-[10px]"></i>
                    Entregar
                  </button>
                )}

                {order.status === OrderStatus.DELIVERED && (
                  <button 
                    onClick={() => handleOpenPayment(order)}
                    className="flex-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-green-100 active:scale-95 transition-transform flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-cash-register text-[10px]"></i>
                    Cobrar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TICKET DE IMPRESIÓN (FORMATO TÉRMICO 80MM) */}
      <div className="hidden print:block">
        <div ref={ticketRef} className="bg-white text-black font-mono text-[11px] w-[80mm] mx-auto receipt-container">
          <div className="text-center mb-4">
            <div className="text-xl font-black uppercase mb-1">PIZZAPP GOURMET</div>
            <p className="text-[9px] font-bold uppercase tracking-widest leading-tight">Comprobante Interno de Venta</p>
            <div className="my-2 border-b-2 border-dashed border-black"></div>
          </div>
          
          {selectedOrder && (
            <>
              <div className="space-y-1 mb-3 uppercase font-bold text-[10px]">
                <p className="flex justify-between"><span>FECHA:</span> <span>{new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></p>
                <p className="flex justify-between"><span>MESA:</span> <span>{selectedOrder.tableNumber}</span></p>
                <p className="flex justify-between"><span>PEDIDO:</span> <span>#{selectedOrder.id.slice(-6)}</span></p>
                <p className="flex justify-between"><span>CLIENTE:</span> <span>{customerName || 'CONSUMIDOR FINAL'}</span></p>
                {customerTaxId && <p className="flex justify-between"><span>NIT:</span> <span>{customerTaxId}</span></p>}
              </div>
              
              <div className="my-2 border-b border-dashed border-black"></div>
              
              <table className="w-full text-left mb-3">
                <thead>
                  <tr className="border-b border-black text-[9px] font-black uppercase">
                    <th className="py-1">CAN</th>
                    <th className="py-1">ARTÍCULO</th>
                    <th className="py-1 text-right">TOT</th>
                  </tr>
                </thead>
                <tbody className="text-[9px]">
                  {selectedOrder.items.map((item, i) => (
                    <tr key={i} className="align-top">
                      <td className="py-1 font-bold">{item.quantity}</td>
                      <td className="py-1">
                        <div className="font-bold uppercase">{item.productName}</div>
                        {item.notes && <div className="text-[8px] italic">* {item.notes}</div>}
                      </td>
                      <td className="py-1 text-right font-bold">${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              <div className="my-2 border-b-2 border-dashed border-black"></div>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center text-lg font-black uppercase border-b border-black pb-1">
                  <span>TOTAL:</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[9px] pt-1 font-bold">
                  <span>PAGO:</span>
                  <span className="uppercase">{paymentMethod === PaymentMethod.CASH ? 'Efectivo' : 'Transferencia'}</span>
                </div>
              </div>

              <div className="mt-6 text-center text-[10px] font-black uppercase border-t border-black pt-4">
                <p>¡MUCHAS GRACIAS POR SU VISITA!</p>
                <p className="text-[8px] mt-1 italic tracking-widest font-normal">Este no es un documento tributario legal.<br/>Solicite su factura electrónica en caja.</p>
              </div>
            </>
          )}
        </div>
      </div>

      {isPaymentModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 print:hidden">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-black text-xl text-slate-800">Liquidación de Mesa {selectedOrder.tableNumber}</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Generación de Comprobante</p>
              </div>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">Total de Consumo</span>
                  <span className="font-bold text-slate-800">${selectedOrder.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200 mt-2">
                  <span className="text-sm font-black text-slate-800 uppercase">Monto a Cobrar</span>
                  <span className="text-2xl font-black text-orange-600">${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Método de Pago</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setPaymentMethod(PaymentMethod.CASH)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${paymentMethod === PaymentMethod.CASH ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    <i className="fas fa-money-bill-wave text-xl"></i>
                    <span className="text-xs font-black uppercase">Efectivo</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod(PaymentMethod.TRANSFER)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${paymentMethod === PaymentMethod.TRANSFER ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    <i className="fas fa-university text-xl"></i>
                    <span className="text-xs font-black uppercase">Transferencia</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Datos del Cliente (Opcional)</label>
                  <input 
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full border-2 border-slate-100 rounded-xl p-3 focus:border-orange-500 outline-none text-sm font-bold"
                    placeholder="Nombre Completo"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">NIT / ID Fiscal</label>
                  <input 
                    type="text"
                    value={customerTaxId}
                    onChange={(e) => setCustomerTaxId(e.target.value)}
                    className="w-full border-2 border-slate-100 rounded-xl p-3 focus:border-orange-500 outline-none text-sm font-bold"
                    placeholder="NIT / DPI"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-3">
              <button 
                onClick={printCurrentInvoice}
                className="flex-[1] min-w-[140px] bg-white border-2 border-slate-200 text-slate-700 h-16 rounded-2xl font-black flex flex-col items-center justify-center hover:bg-slate-50 transition-colors shadow-sm"
                title="Vista Previa e Impresión"
              >
                <i className="fas fa-print text-xl mb-1"></i>
                <span className="text-[9px] uppercase">Imprimir Ticket</span>
              </button>
              <button 
                onClick={handleProcessPayment}
                className="flex-[2] min-w-[200px] bg-orange-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-orange-100 flex items-center justify-center gap-3 uppercase text-sm tracking-widest transition-transform active:scale-95"
              >
                <i className="fas fa-check-double"></i>
                Finalizar Venta
              </button>
            </div>
          </div>
        </div>
      )}

      {isCancelModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200] flex items-center justify-center p-4 print:hidden">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border-2 border-red-50">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center text-xl">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
              <div>
                <h3 className="font-black text-slate-800">¿Cancelar Pedido?</h3>
                <p className="text-xs text-slate-400 font-bold uppercase">Mesa {selectedOrder.tableNumber} - ID #{selectedOrder.id.slice(-4)}</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Esta acción marcará el pedido como <span className="text-red-600 font-black">CANCELADO</span> y restaurará el inventario automáticamente.
              </p>
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Motivo de Cancelación</label>
                <textarea 
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl p-3 focus:border-red-500 outline-none text-sm font-bold min-h-[100px] resize-none"
                  placeholder="Ej: El cliente se retiró, error en la orden..."
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setIsCancelModalOpen(false)}
                className="flex-1 bg-slate-100 text-slate-500 py-3 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-colors"
              >
                Cerrar
              </button>
              <button 
                onClick={confirmCancellation}
                disabled={!cancelReason.trim()}
                className="flex-[2] bg-red-600 disabled:bg-red-200 text-white py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-red-100 transition-transform active:scale-95"
              >
                Confirmar Cancelación
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center sm:p-4 print:hidden">
          <div className="bg-white rounded-none sm:rounded-3xl w-full max-w-6xl h-full sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <h3 className="font-bold text-lg text-slate-800">
                {editingOrderId ? `Añadir a Mesa ${tableNumber}` : 'Nuevo Pedido'}
              </h3>
              <button onClick={() => { setIsModalOpen(false); setTableNumber(''); setEditingOrderId(null); }} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              <div className="flex-1 flex flex-col bg-slate-50 border-r border-slate-100 overflow-hidden">
                <div className="p-3 bg-white border-b border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-5 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all uppercase tracking-wider ${
                        activeCategory === cat 
                          ? 'bg-orange-500 text-white shadow-lg shadow-orange-100' 
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {CATEGORY_LABELS[cat] || cat}
                    </button>
                  ))}
                </div>

                <div className="flex-1 p-3 overflow-y-auto">
                  <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredProducts.map(product => (
                      <button 
                        key={product.id}
                        onClick={() => addToCart(product)}
                        className="bg-white p-4 rounded-2xl border border-slate-200 text-left hover:border-orange-400 active:scale-95 transition-all group flex flex-col justify-between shadow-sm"
                      >
                        <div>
                          <p className="font-bold text-slate-800 text-sm leading-tight mb-1">{product.name}</p>
                          <p className="text-lg font-black text-orange-600">${product.price.toFixed(2)}</p>
                        </div>
                        <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          <i className="fas fa-plus-circle text-orange-500"></i>
                          Añadir
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="w-full md:w-80 p-4 md:p-6 flex flex-col bg-white border-t md:border-t-0 border-slate-100 shadow-[0_-10px_20px_rgba(0,0,0,0.03)] md:shadow-none">
                <div className="grid grid-cols-2 md:grid-cols-1 gap-4 mb-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Mesa #</label>
                    <input 
                      type="number" 
                      value={tableNumber}
                      disabled={!!editingOrderId}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full border-2 border-slate-100 rounded-xl p-2.5 focus:border-orange-500 focus:ring-0 outline-none transition-colors text-lg font-black disabled:bg-slate-50 disabled:text-slate-400"
                      placeholder="Mesa"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto mb-6">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Nuevos Productos</p>
                  <div className="space-y-4">
                    {cart.map((item, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center mb-2">
                          <div className="text-xs font-bold text-slate-700">
                            <span className="text-orange-500">{item.quantity}x</span> {item.productName}
                          </div>
                          <button onClick={() => removeFromCart(item.productId)} className="text-red-400 hover:text-red-600 transition-colors">
                            <i className="fas fa-trash-alt text-xs"></i>
                          </button>
                        </div>
                        <div className="relative">
                          <i className="fas fa-pencil text-[9px] text-slate-300 absolute top-2.5 left-2"></i>
                          <input 
                            type="text"
                            placeholder="Notas (ej: sin cebolla, muy cocida...)"
                            value={item.notes || ''}
                            onChange={(e) => updateItemNote(item.productId, e.target.value)}
                            className="w-full text-[10px] bg-white border border-slate-200 rounded-lg py-1.5 pl-6 pr-2 focus:border-orange-400 outline-none transition-all placeholder:text-slate-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  {cart.length === 0 && <p className="text-xs text-slate-300 italic text-center py-4">Selecciona productos del menú</p>}
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-bold text-slate-400 uppercase text-[10px]">Total Extra</span>
                    <span className="text-2xl font-black text-slate-900">
                      ${cart.reduce((s, i) => s + (i.price * i.quantity), 0).toFixed(2)}
                    </span>
                  </div>
                  <button 
                    disabled={!tableNumber || cart.length === 0}
                    onClick={submitOrder}
                    className="w-full bg-orange-600 disabled:bg-slate-200 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 transition-all active:scale-95"
                  >
                    {editingOrderId ? 'Confirmar Adición' : 'Enviar Pedido'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const styles = {
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-700',
    [OrderStatus.PREPARING]: 'bg-blue-100 text-blue-700',
    [OrderStatus.READY]: 'bg-purple-100 text-purple-700',
    [OrderStatus.DELIVERED]: 'bg-orange-100 text-orange-700',
    [OrderStatus.PAID]: 'bg-green-100 text-green-700',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-700',
  };
  const labels = {
    [OrderStatus.PENDING]: 'PENDIENTE',
    [OrderStatus.PREPARING]: 'PREPARANDO',
    [OrderStatus.READY]: 'LISTO',
    [OrderStatus.DELIVERED]: 'POR COBRAR',
    [OrderStatus.PAID]: 'COBRADO',
    [OrderStatus.CANCELLED]: 'CANCELADO',
  };
  return (
    <span className={`${styles[status]} px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider`}>
      {labels[status]}
    </span>
  );
};

export default WaiterDashboard;
