
import { Role, Product, Ingredient, User, Supplier } from './types';

// Initial users with all mandatory properties to satisfy the User interface
export const INITIAL_USERS: User[] = [
  { 
    id: '1', 
    name: 'Administrador Maestro', 
    role: Role.ADMIN, 
    hireDate: 1704067200000, 
    isActive: true, 
    hourlyRate: 15 
  },
  { 
    id: '2', 
    name: 'Juan Mesero', 
    role: Role.WAITER, 
    hireDate: 1704067200000, 
    isActive: true, 
    hourlyRate: 8 
  },
  { 
    id: '3', 
    name: 'Chef Mario', 
    role: Role.CHEF, 
    hireDate: 1704067200000, 
    isActive: true, 
    hourlyRate: 12 
  },
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Distribuidora Lácteos Gourmet', contactName: 'Ricardo Sosa', phone: '555-0102', email: 'lacteos@example.com', category: 'Lácteos' },
  { id: 's2', name: 'Harinas del Norte S.A.', contactName: 'Elena Mendez', phone: '555-0304', email: 'ventas@harinas.com', category: 'Granos' },
  { id: 's3', name: 'Frutas y Verduras Frescas', contactName: 'Don Manuel', phone: '555-0506', email: 'manuel@frescos.com', category: 'Perecederos' },
];

export const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: 'i1', name: 'Harina de Pizza', unit: 'kg', stock: 50, minStock: 10, costPerUnit: 2.5, supplierIds: ['s2'] },
  { id: 'i2', name: 'Queso Mozzarella', unit: 'kg', stock: 30, minStock: 5, costPerUnit: 8.0, supplierIds: ['s1'] },
  { id: 'i3', name: 'Salsa de Tomate', unit: 'kg', stock: 40, minStock: 8, costPerUnit: 3.0, supplierIds: ['s1', 's3'] },
  { id: 'i4', name: 'Pepperoni', unit: 'kg', stock: 15, minStock: 3, costPerUnit: 12.0, supplierIds: ['s1'] },
  { id: 'i5', name: 'Coca Cola 350ml', unit: 'unidad', stock: 100, minStock: 20, costPerUnit: 0.8, supplierIds: [] },
  { id: 'i6', name: 'Papas Crudas', unit: 'kg', stock: 20, minStock: 5, costPerUnit: 1.5, supplierIds: ['s3'] },
  { id: 'i7', name: 'Aceite Vegetal', unit: 'L', stock: 10, minStock: 2, costPerUnit: 2.0, supplierIds: ['s2'] },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Pizza Margherita',
    price: 12.50,
    category: 'Pizza',
    recipe: [
      { ingredientId: 'i1', quantity: 0.25 },
      { ingredientId: 'i2', quantity: 0.15 },
      { ingredientId: 'i3', quantity: 0.10 },
    ]
  },
  {
    id: 'p2',
    name: 'Pizza Pepperoni',
    price: 15.00,
    category: 'Pizza',
    recipe: [
      { ingredientId: 'i1', quantity: 0.25 },
      { ingredientId: 'i2', quantity: 0.15 },
      { ingredientId: 'i3', quantity: 0.10 },
      { ingredientId: 'i4', quantity: 0.05 },
    ]
  },
  {
    id: 'p3',
    name: 'Coca Cola',
    price: 2.50,
    category: 'Drink',
    recipe: [
      { ingredientId: 'i5', quantity: 1 }
    ]
  },
  {
    id: 'p4',
    name: 'Papas a la Francesa',
    price: 4.50,
    category: 'Side',
    recipe: [
      { ingredientId: 'i6', quantity: 0.20 },
      { ingredientId: 'i7', quantity: 0.05 },
    ]
  }
];
