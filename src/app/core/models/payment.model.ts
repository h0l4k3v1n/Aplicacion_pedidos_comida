export interface Payment {
  id?: number;
  pedido_id: number;
  monto: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia' | 'qr';
  estado: 'pendiente' | 'completado' | 'fallido' | 'reembolsado';
  referencia?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface PaymentRequest {
  pedido_id: number;
  monto: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia' | 'qr';
  referencia?: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  data?: Payment | Payment[];
}
