export interface Config {
  id?: number;
  clave: string;
  valor: string;
  descripcion?: string;
  tipo?: 'string' | 'number' | 'boolean' | 'json';
  created_at?: Date;
  updated_at?: Date;
}

export interface ConfigResponse {
  success: boolean;
  message: string;
  data?: Config | Config[];
}
