export type Role = 'CUSTOMER' | 'WAITER' | 'CHEF' | 'STAFF';
export type GameType = 'tic-tac-toe' | 'memory' | 'trivia' | 'word-scramble';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  points: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  spiceLevel: number;
  allergyInfo: string[];
  isDeal: boolean;
  available: boolean;
}

export interface CartLine {
  menuId: string;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
}

export interface OrderItem {
  id: string;
  menuId: string;
  quantity: number;
  unitPrice: number;
  specialInstructions?: string | null;
}

export interface Order {
  id: string;
  tableId: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items: OrderItem[];
  assignedWaiterId?: string | null;
}

export interface Reward {
  id: string;
  points: number;
  type: string;
  description?: string | null;
  redeemed: boolean;
  createdAt: string;
}

export interface GameMoveAction {
  points?: number;
  won?: boolean;
  wrong?: boolean;
  [key: string]: unknown;
}

export interface Toast {
  id: string;
  tone: 'info' | 'success' | 'error';
  title: string;
  detail?: string;
}
