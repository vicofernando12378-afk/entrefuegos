export type OrderStatus = 'Recibido' | 'En preparación' | 'Listo' | 'Completado' | 'Facturado' | 'Modificado' | 'En revisión' | 'Cuenta solicitada' | 'Cancelado';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  cookingPreference?: string; // Termino de cocción (ej. 'Termino Medio')
  notes?: string;             // Notas especiales del cliente
}

export interface Order {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  status: OrderStatus;
  timestamp: any; // Firestore Timestamp
  total: number;
}
