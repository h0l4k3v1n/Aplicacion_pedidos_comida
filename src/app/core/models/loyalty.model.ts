export interface LoyaltyTransaction {
  id?: number;
  usuario_id: number;
  puntos: number;
  tipo: 'ganado' | 'canjeado';
  descripcion: string;
  pedido_id?: number;
  created_at?: Date;
}

export interface LoyaltyBalance {
  usuario_id: number;
  puntos_totales: number;
  puntos_disponibles: number;
  puntos_canjeados: number;
}

export interface LoyaltyResponse {
  success: boolean;
  message: string;
  data?: LoyaltyTransaction | LoyaltyTransaction[] | LoyaltyBalance;
}
