export interface Vehiculo {
  id: number;
  patente: string;
  marca: string;
  modelo: string;
  año?: number;
  color?: string;
  clienteId: number;
  clienteNombre: string;
  createdAt: Date;
  updatedAt: Date;
  cantidadOrdenesTrabajo: number;
}

export interface CreateVehiculo {
  patente: string;
  marca: string;
  modelo: string;
  año?: number;
  color?: string;
  clienteId: number;
}

export interface UpdateVehiculo {
  patente: string;
  marca: string;
  modelo: string;
  año?: number;
  color?: string;
  clienteId: number;
}