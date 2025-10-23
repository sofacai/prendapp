import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Vehiculo, CreateVehiculo, UpdateVehiculo } from '../models/vehiculo.model';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class VehiculoService {
  private readonly apiUrl = `${environment.apiUrl}/vehiculo`;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos

  // Cache y estado
  private vehiculosCache = new Map<string, CacheEntry<ApiResponse<Vehiculo[]>>>();
  private vehiculosSubject = new BehaviorSubject<Vehiculo[]>([]);
  public vehiculos$ = this.vehiculosSubject.asObservable();

  constructor(private http: HttpClient) {}

  private isCacheValid<T>(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp < this.CACHE_TTL;
  }

  private invalidateCache(): void {
    this.vehiculosCache.clear();
  }

  getVehiculos(forceRefresh = false): Observable<ApiResponse<Vehiculo[]>> {
    const cacheKey = 'vehiculos';
    const cachedEntry = this.vehiculosCache.get(cacheKey);

    if (!forceRefresh && cachedEntry && this.isCacheValid(cachedEntry)) {
      // Emitir datos desde el cache
      if (cachedEntry.data.success && cachedEntry.data.data) {
        this.vehiculosSubject.next(cachedEntry.data.data);
      }
      return of(cachedEntry.data);
    }

    return this.http.get<ApiResponse<Vehiculo[]>>(this.apiUrl).pipe(
      tap(response => {
        // Guardar en cache
        this.vehiculosCache.set(cacheKey, {
          data: response,
          timestamp: Date.now()
        });

        // Actualizar BehaviorSubject si la respuesta es exitosa
        if (response.success && response.data) {
          this.vehiculosSubject.next(response.data);
        }
      })
    );
  }

  getVehiculoById(id: number): Observable<ApiResponse<Vehiculo>> {
    return this.http.get<ApiResponse<Vehiculo>>(`${this.apiUrl}/${id}`);
  }

  createVehiculo(vehiculo: CreateVehiculo): Observable<ApiResponse<Vehiculo>> {
    return this.http.post<ApiResponse<Vehiculo>>(this.apiUrl, vehiculo).pipe(
      tap(response => {
        if (response.success) {
          this.invalidateCache();
          // Refrescar la lista
          this.getVehiculos(true).subscribe();
        }
      })
    );
  }

  updateVehiculo(id: number, vehiculo: UpdateVehiculo): Observable<ApiResponse<Vehiculo>> {
    return this.http.put<ApiResponse<Vehiculo>>(`${this.apiUrl}/${id}`, vehiculo).pipe(
      tap(response => {
        if (response.success) {
          this.invalidateCache();
          // Refrescar la lista
          this.getVehiculos(true).subscribe();
        }
      })
    );
  }

  deleteVehiculo(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.apiUrl}/${id}`).pipe(
      tap(response => {
        if (response.success) {
          this.invalidateCache();
          // Refrescar la lista
          this.getVehiculos(true).subscribe();
        }
      })
    );
  }

  // Método para forzar actualización del cache
  refreshVehiculos(): Observable<ApiResponse<Vehiculo[]>> {
    return this.getVehiculos(true);
  }
}