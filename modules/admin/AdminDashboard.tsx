
import React, { useState, useMemo, useRef } from 'react';
import { AppState, Expense, OrderStatus, PaymentMethod, Invoice } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface AdminDashboardProps {
  state: AppState;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ state, onAddExpense }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'invoices' | 'cancelled'>('stats');
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const paidOrders = state.orders.filter(o => o.status === OrderStatus.PAID);
  const cancelledOrders = state.orders.filter(o => o.status === OrderStatus.CANCELLED);
  
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalLost = cancelledOrders.reduce((sum, o) => sum + o.total, 0);
  const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const profit = totalSales - totalExpenses;

  const totalsByMethod = useMemo(() => {
    return state.invoices.reduce((acc, inv) => {
      if (inv.paymentMethod === PaymentMethod.CASH) acc.cash += inv.total;
      else acc.transfer += inv.total;
      return acc;
    }, { cash: 0, transfer: 0 });
  }, [state.invoices]);

  const salesData = paidOrders.reduce((acc: any[], order) => {
    const date = new Date(order.createdAt).toLocaleDateString();
    const existing = acc.find(d => d.date === date);
    if (existing) {
      existing.ventas += order.total;
    } else {
      acc.push({ date, ventas: order.total });
    }
    return acc;
  }, []);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current || !viewingInvoice) return;
    setIsGeneratingPdf(true);
    const element = invoiceRef.current;
    const opt = {
      margin: 10,
      filename: `Factura_${viewingInvoice.id}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("Error generating PDF", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex bg-white p-1 rounded-2xl w-fit border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
        <button onClick={() => setActiveTab('stats')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'stats' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Estadísticas</button>
        <button onClick={() => setActiveTab('invoices')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'invoices' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Facturación</button>
        <button onClick={() => setActiveTab('cancelled')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'cancelled' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Cancelaciones</button>
      </div>

      {/* Modal Factura */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[150] flex items-center justify-center p-4 print:hidden">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-black text-slate-800 uppercase text-xs">Vista Previa Documento</h3>
                <button onClick={() => setViewingInvoice(null)} className="text-slate-400 hover:text-red-500 transition-colors"><i className="fas fa-times text-xl"></i></button>
             </div>
             <div ref={invoiceRef} className="flex-1 overflow-y-auto p-12 font-mono text-slate-800 bg-white">
                <div className="text-center mb-8 border-b-2 border-slate-900 pb-8">
                  <h1 className="text-3xl font-black">PIZZAPP S.A.</h1>
                  <p className="text-xs font-bold">FOLIO: {viewingInvoice.id}</p>
                </div>
                <div className="grid grid-cols-2 gap-8 mb-8 text-xs font-bold">
                  <div><p className="text-slate-400 uppercase">Cliente:</p><p className="text-sm font-black uppercase">{viewingInvoice.customerName}</p></div>
                  <div><p className="text-slate-400 uppercase">NIT:</p><p className="text-sm font-black">{viewingInvoice.customerTaxId}</p></div>
                </div>
                <table className="w-full text-xs mb-8">
                  <thead className="border-b border-slate-900"><tr><th className="py-2 text-left">CANT</th><th className="py-2 text-left">DESC</th><th className="py-2 text-right">TOTAL</th></tr></thead>
                  <tbody>{viewingInvoice.items.map((it, i) => <tr key={i}><td className="py-2">{it.quantity}</td><td className="py-2">{it.productName}</td><td className="py-2 text-right">${(it.price * it.quantity).toFixed(2)}</td></tr>)}</tbody>
                </table>
                <div className="text-right border-t-2 border-slate-900 pt-4"><p className="text-2xl font-black">TOTAL: ${viewingInvoice.total.toFixed(2)}</p></div>
             </div>
             <div className="p-6 bg-slate-50 flex gap-4">
                <button onClick={handlePrint} className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest"><i className="fas fa-print mr-2"></i>Imprimir</button>
                <button onClick={handleDownloadPDF} disabled={isGeneratingPdf} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest"><i className={`fas ${isGeneratingPdf ? 'fa-spinner fa-spin' : 'fa-file-pdf'} mr-2`}></i>PDF</button>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard label="Ventas Totales" value={`$${totalSales.toFixed(2)}`} icon="fa-dollar-sign" color="text-green-600" />
            <MetricCard label="Pérdidas (Can.)" value={`$${totalLost.toFixed(2)}`} icon="fa-ban" color="text-red-600" />
            <MetricCard label="Utilidad Neta" value={`$${profit.toFixed(2)}`} icon="fa-chart-line" color="text-blue-600" />
            <MetricCard label="Gastos" value={`$${totalExpenses.toFixed(2)}`} icon="fa-receipt" color="text-slate-600" />
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-black text-slate-800 mb-6 text-sm uppercase tracking-widest">Desempeño Diario de Ventas</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none' }} />
                  <Bar dataKey="ventas" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="space-y-6 animate-in fade-in duration-300">
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
                 <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center"><i className="fas fa-money-bill-wave"></i></div>
                 <div><p className="text-[10px] font-black text-slate-400 uppercase">Caja Efectivo</p><p className="text-xl font-black text-slate-800">${totalsByMethod.cash.toFixed(2)}</p></div>
              </div>
              <div className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
                 <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><i className="fas fa-university"></i></div>
                 <div><p className="text-[10px] font-black text-slate-400 uppercase">Caja Transferencias</p><p className="text-xl font-black text-slate-800">${totalsByMethod.transfer.toFixed(2)}</p></div>
              </div>
           </div>

           <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Documento</th>
                    <th className="px-6 py-4">Mesa</th>
                    <th className="px-6 py-4">Receptor</th>
                    <th className="px-6 py-4 text-right">Monto</th>
                    <th className="px-6 py-4 text-center">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50 group transition-colors">
                      <td className="px-6 py-4"><span className="font-mono text-xs font-black text-slate-900">{inv.id}</span></td>
                      <td className="px-6 py-4 font-black text-slate-500">#{inv.tableNumber}</td>
                      <td className="px-6 py-4 text-xs font-bold uppercase">{inv.customerName}</td>
                      <td className="px-6 py-4 text-right font-black text-slate-900">${inv.total.toFixed(2)}</td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => setViewingInvoice(inv)} className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white transition-all"><i className="fas fa-search text-xs"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'cancelled' && (
        <div className="bg-white rounded-3xl border border-red-100 shadow-sm overflow-hidden animate-in fade-in duration-300">
          <div className="p-6 border-b border-red-50 flex justify-between items-center bg-red-50/30">
            <div>
              <h3 className="font-black text-red-800 text-sm uppercase tracking-widest">Auditoría de Cancelaciones</h3>
              <p className="text-xs text-red-500 font-medium">Registro de pedidos anulados y motivos</p>
            </div>
            <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] font-black">{cancelledOrders.length} ANULADOS</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID / Mesa</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Motivo de Cancelación</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Monto Perdido</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {cancelledOrders.map(order => (
                  <tr key={order.id} className="hover:bg-red-50/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs font-bold text-slate-800">#{order.id.slice(-6)}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-black">Mesa {order.tableNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="bg-red-50 border border-red-100 rounded-lg p-2 max-w-xs">
                        <p className="text-xs text-red-700 font-medium leading-tight">
                          {order.cancelReason || "Sin motivo especificado"}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-black text-red-600">-${order.total.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">
                        {new Date(order.updatedAt).toLocaleDateString()}<br/>
                        {new Date(order.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                  </tr>
                ))}
                {cancelledOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic text-sm">No hay registros de cancelaciones</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string | number; icon: string; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center gap-4 shadow-sm">
    <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${color}`}><i className={`fas ${icon} text-lg`}></i></div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">{label}</p>
      <p className="text-xl font-black text-slate-800">{value}</p>
    </div>
  </div>
);

export default AdminDashboard;
