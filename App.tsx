
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Role, 
  OrderStatus, 
  AppState, 
  User, 
  Order, 
  Product, 
  Ingredient, 
  OrderItem, 
  Expense,
  Invoice,
  PaymentMethod,
  InventoryMovement,
  MovementType,
  Shift
} from './types';
import { 
  INITIAL_USERS, 
  INITIAL_INGREDIENTS, 
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS
} from './constants';
import Login from './modules/auth/Login';
import WaiterDashboard from './modules/orders/WaiterDashboard';
import KitchenDashboard from './modules/kitchen/KitchenDashboard';
import AdminDashboard from './modules/admin/AdminDashboard';
import InventoryDashboard from './modules/admin/InventoryDashboard';
import FinancialDashboard from './modules/admin/FinancialDashboard';
import PersonnelDashboard from './modules/admin/PersonnelDashboard';
import Sidebar from './components/Sidebar';
import { ToastContainer, toast } from './components/Toast';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('pizzapp_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Aseguramos que siempre existan usuarios si el storage está corrupto
        if (!parsed.users || parsed.users.length === 0) parsed.users = INITIAL_USERS;
        return parsed;
      }
    } catch (e) {
      console.error("Error al cargar localStorage", e);
    }
    return {
      currentUser: null,
      users: INITIAL_USERS,
      orders: [],
      products: INITIAL_PRODUCTS,
      ingredients: INITIAL_INGREDIENTS,
      expenses: [],
      invoices: [],
      movements: [],
      suppliers: INITIAL_SUPPLIERS,
      shifts: [],
      auditLogs: []
    };
  });

  const [activeAdminSection, setActiveAdminSection] = useState<string>('admin');

  useEffect(() => {
    localStorage.setItem('pizzapp_state', JSON.stringify(state));
  }, [state]);

  const addAuditLog = useCallback((action: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO') => {
    setState(prev => ({
      ...prev,
      auditLogs: [...prev.auditLogs, {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        userId: prev.currentUser?.id || 'system',
        action,
        details,
        severity
      }]
    }));
  }, [state.currentUser]);

  const handleLogin = (user: User) => {
    setState(prev => {
      const shiftId = Math.random().toString(36).substr(2, 9);
      let newState = { ...prev, currentUser: user };

      if (user.role !== Role.ADMIN) {
        const newShift: Shift = {
          id: shiftId,
          userId: user.id,
          startTime: Date.now(),
          totalHours: 0,
          station: user.role === Role.CHEF ? 'KITCHEN' : 'TABLES'
        };
        newState.shifts = [...prev.shifts, newShift];
        newState.users = prev.users.map(u => u.id === user.id ? { ...u, currentShiftId: shiftId } : u);
        newState.currentUser = { ...user, currentShiftId: shiftId };
      }

      // Log de auditoría manual para evitar doble renderizado
      newState.auditLogs = [...newState.auditLogs, {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        userId: user.id,
        action: 'LOGIN',
        details: `Inicio de sesión exitoso - Rol: ${user.role}`,
        severity: 'INFO'
      }];

      return newState;
    });

    if (user.role === Role.ADMIN) setActiveAdminSection('admin');
    toast.success(`¡Bienvenido, ${user.name}!`);
  };

  const handleLogout = () => {
    setState(prev => {
      const user = prev.currentUser;
      let newState = { ...prev, currentUser: null };

      // Finalizar turno si existe
      if (user && user.currentShiftId) {
        const shift = prev.shifts.find(s => s.id === user.currentShiftId);
        if (shift) {
          const endTime = Date.now();
          const totalHours = (endTime - shift.startTime) / (1000 * 60 * 60);
          newState.shifts = prev.shifts.map(s => s.id === shift.id ? { ...s, endTime, totalHours } : s);
          newState.users = prev.users.map(u => u.id === user.id ? { ...u, currentShiftId: undefined } : u);
        }
      }

      newState.auditLogs = [...newState.auditLogs, {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        userId: user?.id || 'system',
        action: 'LOGOUT',
        details: `Cierre de sesión de ${user?.name || 'Usuario'}`,
        severity: 'INFO'
      }];

      return newState;
    });
    toast.info("Sesión cerrada");
  };

  const handleAddUser = useCallback((userData: Omit<User, 'id' | 'hireDate' | 'isActive'>) => {
    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substr(2, 9),
      hireDate: Date.now(),
      isActive: true
    };
    setState(prev => ({ ...prev, users: [...prev.users, newUser] }));
    addAuditLog('USER_CREATE', `Empleado añadido: ${newUser.name}`, 'INFO');
    toast.success(`Empleado ${newUser.name} registrado.`);
  }, [addAuditLog]);

  const handleUpdateUser = useCallback((userId: string, updates: Partial<User>) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, ...updates } : u)
    }));
    addAuditLog('USER_UPDATE', `Usuario ${userId} actualizado`, 'WARNING');
  }, [addAuditLog]);

  const createOrder = useCallback((table: string, items: OrderItem[]) => {
    const newOrderId = Math.random().toString(36).substr(2, 9).toUpperCase();
    const newOrder: Order = {
      id: newOrderId,
      tableNumber: table,
      items,
      total: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: OrderStatus.PENDING,
      waiterId: state.currentUser?.id || 'unknown',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setState(prev => {
      const updatedIngredients = [...prev.ingredients];
      items.forEach(item => {
        const product = prev.products.find(p => p.id === item.productId);
        if (product) {
          product.recipe.forEach(recipeItem => {
            const ingredient = updatedIngredients.find(i => i.id === recipeItem.ingredientId);
            if (ingredient) ingredient.stock -= (recipeItem.quantity * item.quantity);
          });
        }
      });

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        ingredients: updatedIngredients
      };
    });
    addAuditLog('ORDER_CREATE', `Mesa ${table} - $${newOrder.total}`);
    toast.success(`¡Pedido Mesa ${table} registrado!`);
  }, [state.currentUser, state.products, addAuditLog]);

  const updateOrderStatus = useCallback((orderId: string, newStatus: OrderStatus, reason?: string) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === orderId ? { ...o, status: newStatus, cancelReason: reason || o.cancelReason, updatedAt: Date.now() } : o)
    }));
    if (newStatus === OrderStatus.CANCELLED) addAuditLog('ORDER_CANCEL', `Pedido ${orderId} cancelado: ${reason}`, 'CRITICAL');
  }, [addAuditLog]);

  const addKitchenNote = useCallback((orderId: string, note: string) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === orderId ? { ...o, kitchenNote: note, updatedAt: Date.now() } : o)
    }));
  }, []);

  const finalizePayment = useCallback((orderId: string, paymentData: { method: PaymentMethod, customerName: string, customerTaxId: string }) => {
    setState(prev => {
      const order = prev.orders.find(o => o.id === orderId);
      if (!order) return prev;
      const newInvoice: Invoice = {
        id: `FAC-${Date.now()}`,
        orderId: order.id,
        tableNumber: order.tableNumber,
        customerName: paymentData.customerName || 'Consumidor Final',
        customerTaxId: paymentData.customerTaxId || 'S/N',
        total: order.total,
        paymentMethod: paymentData.method,
        date: Date.now(),
        items: order.items
      };
      return {
        ...prev,
        orders: prev.orders.map(o => o.id === orderId ? { ...o, status: OrderStatus.PAID, updatedAt: Date.now() } : o),
        invoices: [newInvoice, ...prev.invoices]
      };
    });
    addAuditLog('ORDER_PAY', `Venta cobrada: ${orderId}`);
  }, [addAuditLog]);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setState(prev => ({ ...prev, expenses: [{ ...expense, id: Math.random().toString(36).substr(2, 9) }, ...prev.expenses] }));
  }, []);

  const updateIngredientStock = useCallback((id: string, amount: number, type: MovementType, reason: string) => {
    setState(prev => ({
      ...prev,
      ingredients: prev.ingredients.map(i => i.id === id ? { ...i, stock: i.stock + amount } : i),
      movements: [{
        id: Math.random().toString(36).substr(2, 9),
        ingredientId: id,
        type,
        quantity: Math.abs(amount),
        reason,
        date: Date.now(),
        userId: prev.currentUser?.id || 'system'
      }, ...prev.movements]
    }));
    toast.success("Inventario actualizado.");
  }, [state.currentUser]);

  if (!state.currentUser) {
    return <Login onLogin={handleLogin} users={state.users.filter(u => u.isActive)} />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Sidebar 
        user={state.currentUser} 
        onLogout={handleLogout} 
        activeSection={activeAdminSection} 
        onNavigate={setActiveAdminSection} 
      />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto pb-24 md:pb-8 h-screen">
        <header className="mb-6 flex justify-between items-start print:hidden">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800">PizzApp OS</h1>
            <p className="text-sm text-slate-500 font-medium">Empleado: {state.currentUser.name} | {state.currentUser.role}</p>
          </div>
        </header>

        {state.currentUser.role === Role.WAITER && (
          <WaiterDashboard 
            orders={state.orders} products={state.products} 
            onCreateOrder={createOrder} onAddItemsToOrder={()=>{}} 
            onUpdateStatus={updateOrderStatus} onFinalizePayment={finalizePayment} 
          />
        )}
        {state.currentUser.role === Role.CHEF && (
          <KitchenDashboard 
            orders={state.orders} onUpdateStatus={updateOrderStatus} onAddKitchenNote={addKitchenNote} 
          />
        )}
        {state.currentUser.role === Role.ADMIN && (
          <>
            {activeAdminSection === 'admin' && <AdminDashboard state={state} onAddExpense={addExpense} />}
            {activeAdminSection === 'finances' && <FinancialDashboard state={state} />}
            {activeAdminSection === 'inventory' && <InventoryDashboard state={state} onUpdateStock={updateIngredientStock} />}
            {activeAdminSection === 'users' && <PersonnelDashboard state={state} onUpdateUser={handleUpdateUser} onAddUser={handleAddUser} />}
          </>
        )}
      </main>

      <ToastContainer />
    </div>
  );
};

export default App;
