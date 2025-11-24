export interface Promotion {
  id?: number;
  nombre: string;
  descripcion?: string;
  tipo: 'descuento_porcentaje' | 'descuento_fijo' | '2x1' | 'regalo';
  valor: number;
  fecha_inicio: Date | string;
  fecha_fin: Date | string;
  codigo?: string;
  estado?: boolean;
  productos_aplicables?: number[];
  created_at?: Date;
  updated_at?: Date;
}

export interface PromotionResponse {
  success: boolean;
  message: string;
  data?: Promotion | Promotion[];
}
