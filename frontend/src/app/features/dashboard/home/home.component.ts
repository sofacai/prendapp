import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { OperacionesMockService } from '../../../core/mocks/services/operaciones-mock.service';
import { Operacion } from '../../../core/mocks/data/operaciones.mock';
import { OperacionesListComponent } from '../../../shared/components/operaciones-list/operaciones-list.component';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, OperacionesListComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  currentUser: any = null;
  ultimasOperaciones: Operacion[] = [];
  operacionesFiltradas: Operacion[] = [];
  filtroActual: string = 'todos';

  constructor(
    private authService: AuthService,
    private operacionesService: OperacionesMockService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUltimasOperaciones();
  }

  loadUltimasOperaciones(): void {
    this.operacionesService.getOperaciones().subscribe(
      operaciones => {
        this.ultimasOperaciones = operaciones;
        this.filtrarOperaciones('todos');
      }
    );
  }

  filtrarOperaciones(filtro: string): void {
    this.filtroActual = filtro;

    if (filtro === 'todos') {
      this.operacionesFiltradas = this.ultimasOperaciones.slice(0, 10);
    } else {
      let operacionesFiltradas: Operacion[] = [];

      switch(filtro) {
        case 'aprobadas':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'Aprobada');
          break;
        case 'pendientes':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'En Análisis de Crédito');
          break;
        case 'rechazadas':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'Rechazada');
          break;
        case 'liquidar':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'Para Liquidar');
          break;
        case 'desestimadas':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'Desestimada');
          break;
        case 'pagadas':
          operacionesFiltradas = this.ultimasOperaciones.filter(op => op.nombreEstado === 'Pagada');
          break;
      }

      this.operacionesFiltradas = operacionesFiltradas.slice(0, 10);
    }
  }

  getLastLoginFormatted(): string {
    // Since we don't have last login tracking yet, return current date
    const now = new Date();
    return now.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
