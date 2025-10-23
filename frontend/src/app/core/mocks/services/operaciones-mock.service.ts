import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { MOCK_OPERACIONES, Operacion } from '../data/operaciones.mock';

@Injectable({
  providedIn: 'root'
})
export class OperacionesMockService {
  private operaciones: Operacion[] = [...MOCK_OPERACIONES];

  constructor() {}

  getUltimasOperaciones(limit: number = 10): Observable<Operacion[]> {
    const ultimas = this.operaciones
      .sort((a, b) => new Date(b.fechaAlta).getTime() - new Date(a.fechaAlta).getTime())
      .slice(0, limit);

    return of(ultimas).pipe(delay(300));
  }

  getOperaciones(): Observable<Operacion[]> {
    return of([...this.operaciones]).pipe(delay(300));
  }

  getOperacionById(id: number): Observable<Operacion | null> {
    const operacion = this.operaciones.find(op => op.idOperacion === id);
    return of(operacion || null).pipe(delay(200));
  }

  getOperacionesByEstado(idEstado: number): Observable<Operacion[]> {
    const filtradas = this.operaciones.filter(op => op.idEstado === idEstado);
    return of(filtradas).pipe(delay(300));
  }
}
