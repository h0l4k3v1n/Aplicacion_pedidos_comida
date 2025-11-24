export interface Category {
  id?: number;
  nombre: string;
  descripcion?: string;
  estado?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data?: Category | Category[];
}

export interface CategoryStats {
  categoria_id: number;
  categoria_nombre: string;
  total_productos: number;
  productos_disponibles: number;
  productos_agotados: number;
}
