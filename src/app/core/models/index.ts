export type Role = 'ADMIN' | 'CUSTOMER';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: Role;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  fullName: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: Role;
  active: boolean;
  createdAt?: string;
}

export interface UserRequest {
  username: string;
  email: string;
  fullName: string;
  role: Role;
  active: boolean;
  password?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  active: boolean;
  createdAt?: string;
}

export interface ProductRequest {
  name: string;
  description: string;
  category: string;
  price: number;
  active: boolean;
  initialStock?: number;
}

export interface ProductSearchCriteria {
  name?: string | null;
  category?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  active?: boolean | null;
}

export interface InventoryItem {
  productId: number;
  productName: string;
  quantity: number;
  updatedAt?: string;
}

export type OrderStatus = 'CREATED' | 'CANCELLED';

export type DiscountCode = 'TIME_RANGE_10' | 'RANDOM_ORDER_50' | 'FREQUENT_CUSTOMER_5';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  customerUsername: string;
  status: OrderStatus;
  randomOrder: boolean;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
  appliedDiscounts: DiscountCode[];
}

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface OrderRequest {
  items: OrderItemRequest[];
}

export interface DiscountConfig {
  startDate: string;
  endDate: string;
  active: boolean;
  frequentCustomerMinOrders?: number;
  /** Solo lectura: indica si hoy se está dentro del rango de descuento. */
  currentlyActive?: boolean;
}

export interface TopProduct {
  productId: number;
  productName: string;
  totalQuantity: number;
  totalSales: number;
}

export interface TopCustomer {
  username: string;
  ordersCount: number;
  totalSpent: number;
}

export interface AuditLog {
  id: number;
  entity: string;
  entityId: string | number | null;
  action: string;
  username: string;
  details: string;
  timestamp: string;
}

export interface ApiError {
  status: number;
  message: string;
  timestamp?: string;
  errors?: Record<string, string>;
}
