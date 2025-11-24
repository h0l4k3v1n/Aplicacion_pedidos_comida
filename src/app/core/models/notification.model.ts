export interface Notification {
  id?: number;
  usuario_id: number;
  titulo: string;
  mensaje: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  leido?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface NotificationResponse {
  success: boolean;
  message: string;
  data?: Notification | Notification[];
}
