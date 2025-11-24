export interface User {
  id?: number;
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  telefono?: string;
  direccion?: string;
  password?: string;
  role?: 'admin' | 'owner' | 'customer';
  status?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserResponse {
  success: boolean;
  message: string;
  data?: User | User[];
}
