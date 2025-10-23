import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Operacion } from '../../../core/mocks/data/operaciones.mock';

@Component({
  selector: 'app-operaciones-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './operaciones-list.component.html',
  styleUrl: './operaciones-list.component.scss'
})
export class OperacionesListComponent {
  @Input() operaciones: Operacion[] = [];
  @Input() showAll: boolean = false;

  getEstadoClass(nombreEstado: string): string {
    const estadoMap: { [key: string]: string } = {
      'Aprobada': 'success',
      'En Análisis de Crédito': 'warning',
      'Para Liquidar': 'violet',
      'Rechazada': 'error',
      'Rechazado Definitivamente': 'error',
      'Pagada': 'info',
      'Desestimada': 'neutral'
    };
    return estadoMap[nombreEstado] || 'neutral';
  }

  formatOperacionId(id: number): string {
    return id.toString().padStart(6, '0');
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
}
