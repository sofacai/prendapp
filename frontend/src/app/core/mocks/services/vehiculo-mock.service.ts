import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { ApiResponse } from '../../models/api-response.model';
import { Vehiculo, CreateVehiculo, UpdateVehiculo } from '../../models/vehiculo.model';
import { MOCK_VEHICULOS } from '../data/vehiculos.mock';

@Injectable({
  providedIn: 'root'
})
export class VehiculoMockService {
  private vehiculos: Vehiculo[] = [...MOCK_VEHICULOS];
  private nextId = Math.max(...this.vehiculos.map(v => v.id)) + 1;

  private vehiculosSubject = new BehaviorSubject<Vehiculo[]>(this.vehiculos);
  public vehiculos$ = this.vehiculosSubject.asObservable();

  constructor() {}

  getVehiculos(forceRefresh = false): Observable<ApiResponse<Vehiculo[]>> {
    const response: ApiResponse<Vehiculo[]> = {
      success: true,
      message: 'Vehículos obtenidos exitosamente',
      data: [...this.vehiculos],
      errors: []
    };

    this.vehiculosSubject.next([...this.vehiculos]);

    return of(response).pipe(delay(300));
  }

  getVehiculoById(id: number): Observable<ApiResponse<Vehiculo>> {
    const vehiculo = this.vehiculos.find(v => v.id === id);

    const response: ApiResponse<Vehiculo> = vehiculo
      ? {
          success: true,
          message: 'Vehículo encontrado',
          data: vehiculo,
          errors: []
        }
      : {
          success: false,
          message: 'Vehículo no encontrado',
          data: null,
          errors: ['Vehículo no encontrado']
        };

    return of(response).pipe(delay(200));
  }

  createVehiculo(vehiculo: CreateVehiculo): Observable<ApiResponse<Vehiculo>> {
    // Verificar si la patente ya existe
    const existingVehiculo = this.vehiculos.find(
      v => v.patente.toLowerCase() === vehiculo.patente.toLowerCase()
    );

    if (existingVehiculo) {
      const response: ApiResponse<Vehiculo> = {
        success: false,
        message: 'La patente ya está registrada',
        data: null,
        errors: ['La patente ya está registrada']
      };
      return of(response).pipe(delay(300));
    }

    // Crear nuevo vehículo
    const newVehiculo: Vehiculo = {
      id: this.nextId++,
      patente: vehiculo.patente,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      año: vehiculo.año,
      color: vehiculo.color,
      clienteId: vehiculo.clienteId,
      clienteNombre: `Cliente ${vehiculo.clienteId}`, // En un caso real, esto vendría de la BD
      createdAt: new Date(),
      updatedAt: new Date(),
      cantidadOrdenesTrabajo: 0
    };

    this.vehiculos.push(newVehiculo);
    this.vehiculosSubject.next([...this.vehiculos]);

    const response: ApiResponse<Vehiculo> = {
      success: true,
      message: 'Vehículo creado exitosamente',
      data: newVehiculo,
      errors: []
    };

    return of(response).pipe(delay(300));
  }

  updateVehiculo(id: number, vehiculo: UpdateVehiculo): Observable<ApiResponse<Vehiculo>> {
    const index = this.vehiculos.findIndex(v => v.id === id);

    if (index === -1) {
      const response: ApiResponse<Vehiculo> = {
        success: false,
        message: 'Vehículo no encontrado',
        data: null,
        errors: ['Vehículo no encontrado']
      };
      return of(response).pipe(delay(300));
    }

    // Verificar si la nueva patente ya está en uso por otro vehículo
    const existingVehiculo = this.vehiculos.find(
      v => v.id !== id && v.patente.toLowerCase() === vehiculo.patente.toLowerCase()
    );

    if (existingVehiculo) {
      const response: ApiResponse<Vehiculo> = {
        success: false,
        message: 'La patente ya está registrada en otro vehículo',
        data: null,
        errors: ['La patente ya está registrada en otro vehículo']
      };
      return of(response).pipe(delay(300));
    }

    // Actualizar vehículo
    const updatedVehiculo: Vehiculo = {
      ...this.vehiculos[index],
      patente: vehiculo.patente,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      año: vehiculo.año,
      color: vehiculo.color,
      clienteId: vehiculo.clienteId,
      updatedAt: new Date()
    };

    this.vehiculos[index] = updatedVehiculo;
    this.vehiculosSubject.next([...this.vehiculos]);

    const response: ApiResponse<Vehiculo> = {
      success: true,
      message: 'Vehículo actualizado exitosamente',
      data: updatedVehiculo,
      errors: []
    };

    return of(response).pipe(delay(300));
  }

  deleteVehiculo(id: number): Observable<ApiResponse<boolean>> {
    const index = this.vehiculos.findIndex(v => v.id === id);

    if (index === -1) {
      const response: ApiResponse<boolean> = {
        success: false,
        message: 'Vehículo no encontrado',
        data: null,
        errors: ['Vehículo no encontrado']
      };
      return of(response).pipe(delay(300));
    }

    this.vehiculos.splice(index, 1);
    this.vehiculosSubject.next([...this.vehiculos]);

    const response: ApiResponse<boolean> = {
      success: true,
      message: 'Vehículo eliminado exitosamente',
      data: true,
      errors: []
    };

    return of(response).pipe(delay(300));
  }

  refreshVehiculos(): Observable<ApiResponse<Vehiculo[]>> {
    return this.getVehiculos(true);
  }
}
