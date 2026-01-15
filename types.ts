
export enum Role {
  ADMIN = 'ADMIN',
  WAITER = 'WAITER',
  CHEF = 'CHEF'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  DELIVERED = 'DELIVERED', 
  PAID = 'PAID',           
  CANCELLED = 'CANCELLED'
}

export enum PaymentMethod {
  CASH = 'CASH',
  TRANSFER = 'TRANSFER'
}

export enum MovementType {
  ENTRY = 'ENTRY',          
  EXIT_SALE = 'EXIT_SALE',   
  EXIT_WASTE = 'EXIT_WASTE', 
  ADJUSTMENT = 'ADJUSTMENT'  
}

export enum ExpenseType {
  FIXED = 'FIXED',      
  VARIABLE = 'VARIABLE' 
}

export interface User {
  id: string;
  name: string;
  role: Role;
  hireDate: number;
  isActive: boolean;
  hourlyRate: number;
  currentShiftId?: string;
}

export interface Shift {
  id: string;
  userId: string;
  startTime: number;
  endTime?: number;
  totalHours: number;
  station: 'TABLES' | 'KITCHEN' | 'ADMIN';
}

export interface AuditLog {
  id: string;
  timestamp: number;
  userId: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
}

export interface InventoryMovement {
  id: string;
  ingredientId: string;
  type: MovementType;
  quantity: number;
  reason: string;
  date: number;
  userId: string;
  orderId?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  costPerUnit: number;
  supplierIds: string[];
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Pizza' | 'Drink' | 'Dessert' | 'Side';
  recipe: RecipeItem[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  notes?: string;
}

export interface Order {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  waiterId: string;
  createdAt: number;
  updatedAt: number;
  paymentMethod?: PaymentMethod;
  cancelReason?: string;
  kitchenNote?: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  tableNumber: string;
  customerName: string;
  customerTaxId: string;
  total: number;
  paymentMethod: PaymentMethod;
  date: number;
  items: OrderItem[];
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: number;
  description: string;
  type: ExpenseType;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  orders: Order[];
  products: Product[];
  ingredients: Ingredient[];
  expenses: Expense[];
  invoices: Invoice[];
  movements: InventoryMovement[];
  suppliers: Supplier[];
  shifts: Shift[];
  auditLogs: AuditLog[];
}
