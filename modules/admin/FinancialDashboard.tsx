
import React, { useState, useMemo } from 'react';
import { AppState, OrderStatus, ExpenseType, OrderItem } from '../../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, LineChart, Line, PieChart, Pie, Legend 
} from 'recharts';

interface FinancialDashboardProps {
  state: AppState;
}

const FinancialDashboard: React.FC<FinancialDashboardProps> = ({ state }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // Lógica de cálculo de COGS (Cost of Goods Sold)
  const calculateCOGS = (items: OrderItem[]) => {
    return items.reduce((acc, item) => {
      const product = state.products.find(p => p.id === item.productId);
      const recipeCost = product?.recipe.reduce((rAcc, rItem) => {
        const ing = state.ingredients.find(i => i.id === rItem.ingredientId);
        return rAcc + (ing ? ing.costPerUnit * rItem.quantity : 0);
      }, 0) || 0;
      return acc + (recipeCost * item.quantity);
    }, 0);
  };

  const paidInvoices = state.invoices;
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);
  
  // Costo total de lo vendido basado en recetas
  const totalCOGS = paidInvoices.reduce((sum, inv) => sum + calculateCOGS(inv.items), 0);
  
  const grossProfit = totalRevenue - totalCOGS;
  const fixedExpenses = state.expenses.filter(e => e.type === ExpenseType.FIXED).reduce((sum, e) => sum + e.amount, 0);
  const variableExpenses = state.expenses.filter(e => e.type === ExpenseType.VARIABLE).reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - fixedExpenses - variableExpenses;

  // Datos para gráfico de Flujo de Caja
  const cashFlowData = useMemo(() => {
    const days = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString();
    }).reverse();

    return days.map(day => {
      const daySales = paidInvoices
        .filter(inv => new Date(inv.date).toLocaleDateString() === day)
        .reduce((sum, inv) => sum + inv.total, 0);
      return { name: day.split('/')[0], ingresos: daySales };
    });
  }, [paidInvoices]);

  // Datos para Ventas por Producto
  const productSales = useMemo(() => {
    const map: Record<string, number> = {};
    paidInvoices.forEach(inv => {
      inv.items.forEach(item => {
        map[item.productName] = (map[item.productName] || 0) + item.quantity;
      });
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [paidInvoices]);

  const COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#f43f5e'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Análisis Financiero</h2>
          <p className="text-xs text-slate-500 font-medium italic">"Lo que no se mide, no se puede mejorar"</p>
        </div>
        <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex gap-1">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button 
              key={p}
              onClick={() => setPeriod(p as any)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${period === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      {/* Estado de Resultados Compacto */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Estado de Resultados (P&L)</h3>
          <div className="space-y-4">
            <FinancialRow label="Ingresos Operacionales (Ventas)" value={totalRevenue} bold />
            <FinancialRow label="(-) Costo de Ventas (COGS - Insumos)" value={totalCOGS} negative />
            <div className="h-px bg-slate-100 my-2"></div>
            <FinancialRow label="Utilidad Bruta" value={grossProfit} highlight color="text-green-600" />
            <FinancialRow label="(-) Gastos Operativos Fijos" value={fixedExpenses} negative />
            <FinancialRow label="(-) Gastos Variables / Otros" value={variableExpenses} negative />
            <div className="h-px bg-slate-900 my-4"></div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase">Utilidad Neta Estimada</p>
                <p className={`text-4xl font-black ${netProfit >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
                  ${netProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase">Margen Neto</p>
                <p className="text-xl font-black text-orange-500">
                  {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <MetricBox 
            label="Punto de Equilibrio" 
            value={`$${(fixedExpenses / 0.6).toFixed(0)}`} 
            desc="Ventas mínimas para cubrir costos fijos" 
            icon="fa-balance-scale" 
          />
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">Mix de Ventas (Cantidad)</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={productSales} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {productSales.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos de Tendencia */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Tendencia de Ingresos (7 días)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                <YAxis hide />
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="ingresos" stroke="#f97316" strokeWidth={4} dot={{r: 6, fill: '#f97316', strokeWidth: 0}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Rentabilidad por Producto</h3>
          <div className="space-y-4">
            {state.products.slice(0, 5).map(p => {
              const cost = p.recipe.reduce((acc, r) => {
                const ing = state.ingredients.find(i => i.id === r.ingredientId);
                return acc + (ing ? ing.costPerUnit * r.quantity : 0);
              }, 0);
              const margin = ((p.price - cost) / p.price) * 100;
              return (
                <div key={p.id} className="group">
                  <div className="flex justify-between text-[10px] font-black uppercase mb-1">
                    <span className="text-slate-700">{p.name}</span>
                    <span className={margin > 60 ? 'text-green-600' : 'text-orange-500'}>{margin.toFixed(0)}% Margen</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${margin > 60 ? 'bg-green-500' : 'bg-orange-500'}`} 
                      style={{ width: `${margin}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const FinancialRow: React.FC<{ label: string, value: number, bold?: boolean, negative?: boolean, highlight?: boolean, color?: string }> = ({ label, value, bold, negative, highlight, color }) => (
  <div className={`flex justify-between items-center ${bold ? 'font-black' : 'font-medium'} ${highlight ? 'text-lg' : 'text-sm'}`}>
    <span className="text-slate-500">{label}</span>
    <span className={color || (negative ? 'text-red-500' : 'text-slate-800')}>
      {negative ? '(' : ''}${value.toLocaleString(undefined, {minimumFractionDigits: 2})}{negative ? ')' : ''}
    </span>
  </div>
);

const MetricBox: React.FC<{ label: string, value: string, desc: string, icon: string }> = ({ label, value, desc, icon }) => (
  <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden group">
    <i className={`fas ${icon} absolute -right-4 -bottom-4 text-8xl opacity-10 group-hover:scale-110 transition-transform duration-500`}></i>
    <p className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-1">{label}</p>
    <p className="text-3xl font-black mb-2">{value}</p>
    <p className="text-[9px] font-bold opacity-50 uppercase leading-tight">{desc}</p>
  </div>
);

export default FinancialDashboard;
