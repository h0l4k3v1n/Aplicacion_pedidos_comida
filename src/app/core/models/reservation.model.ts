export interface Reservation {
  id?: number;
  usuario_id: number;
  nombre_cliente: string;
  telefono_cliente: string;
  email_cliente?: string;
  fecha_reserva: Date | string;
  hora_reserva: string;
  numero_personas: number;
  mesa_numero?: string;
  estado?: 'pendiente' | 'confirmada' | 'cancelada' | 'completada';
  observaciones?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface ReservationResponse {
  success: boolean;
  message: string;
  data?: Reservation | Reservation[];
}
