export interface Product {
  id?: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria_id: number;
  imagen?: string;
  estado?: 'disponible' | 'agotado' | 'descontinuado';
  created_at?: Date;
  updated_at?: Date;
}

export interface ProductResponse {
  success: boolean;
  message: string;
  data?: Product | Product[];
}
