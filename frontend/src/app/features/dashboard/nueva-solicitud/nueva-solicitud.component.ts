import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VEHICULOS_2025, VehiculoAnio } from '../../../core/mocks/data/vehiculos-anio.mock';

@Component({
  selector: 'app-nueva-solicitud',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './nueva-solicitud.component.html',
  styleUrl: './nueva-solicitud.component.scss'
})
export class NuevaSolicitudComponent implements OnInit {
  currentStep: number = 1;

  // Datos del formulario - Step 1: Datos del Vehículo
  tipoVehiculo: 'auto' | 'camion' | null = null;
  condicion: 'nuevo' | 'usado' | null = null;
  anio: number | null = null;
  vehiculoSeleccionado: VehiculoAnio | null = null;
  searchAnio: string = '';
  searchModelo: string = '';

  // Datos del formulario - Step 2: Condiciones del Préstamo
  canal: number | null = null;
  plan: 'uva' | 'tradicional' | null = null;
  monto: number = 1000000;
  cuotas: number | null = null;
  searchCanal: string = '';
  searchPlan: string = '';

  // Opciones
  anios: number[] = [];
  aniosFiltrados: number[] = [];
  vehiculosDisponibles: VehiculoAnio[] = VEHICULOS_2025;
  vehiculosFiltrados: VehiculoAnio[] = [];
  showAnioDropdown: boolean = false;
  showModeloDropdown: boolean = false;
  showCanalDropdown: boolean = false;
  showPlanDropdown: boolean = false;
  canales: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  canalesFiltrados: number[] = [];
  planes: { value: 'uva' | 'tradicional', label: string }[] = [
    { value: 'uva', label: 'Plan UVA' },
    { value: 'tradicional', label: 'Plan Tradicional' }
  ];
  planesFiltrados: { value: 'uva' | 'tradicional', label: string }[] = [];
  opcionesCuotas: number[] = [12, 24, 36, 48, 60];
  montoMin: number = 1000000;
  montoMax: number = 50000000;

  ngOnInit(): void {
    this.generarAnios();
    this.aniosFiltrados = [...this.anios];
    this.vehiculosFiltrados = [...this.vehiculosDisponibles];
    this.canalesFiltrados = [...this.canales];
    this.planesFiltrados = [...this.planes];
  }

  generarAnios(): void {
    const anioActual = 2025;
    for (let i = anioActual; i >= 2010; i--) {
      this.anios.push(i);
    }
  }

  onSearchAnioChange(): void {
    this.filterAnios();
  }

  filterAnios(): void {
    if (!this.searchAnio) {
      this.aniosFiltrados = [...this.anios];
    } else {
      const search = this.searchAnio;
      this.aniosFiltrados = this.anios.filter(a =>
        a.toString().includes(search)
      );
    }
  }

  seleccionarAnio(year: number): void {
    this.anio = year;
    this.searchAnio = year.toString();
    this.showAnioDropdown = false;
    // Filtrar vehículos por año
    this.vehiculosFiltrados = [...this.vehiculosDisponibles];
    this.filterModelos();
  }

  onAnioFocus(): void {
    this.showAnioDropdown = true;
  }

  onAnioBlur(): void {
    setTimeout(() => {
      this.showAnioDropdown = false;
    }, 200);
  }

  seleccionarTipoVehiculo(tipo: 'auto' | 'camion'): void {
    this.tipoVehiculo = tipo;
  }

  seleccionarCondicion(cond: 'nuevo' | 'usado'): void {
    this.condicion = cond;
  }

  onSearchModeloChange(): void {
    this.filterModelos();
  }

  filterModelos(): void {
    if (!this.searchModelo) {
      this.vehiculosFiltrados = [...this.vehiculosDisponibles];
    } else {
      const search = this.searchModelo.toLowerCase();
      this.vehiculosFiltrados = this.vehiculosDisponibles.filter(v =>
        v.nombre.toLowerCase().includes(search)
      );
    }
  }

  seleccionarModelo(vehiculo: VehiculoAnio): void {
    this.vehiculoSeleccionado = vehiculo;
    this.searchModelo = vehiculo.nombre;
    this.showModeloDropdown = false;
  }

  onModeloFocus(): void {
    this.showModeloDropdown = true;
  }

  onModeloBlur(): void {
    // Delay para permitir click en opciones
    setTimeout(() => {
      this.showModeloDropdown = false;
    }, 200);
  }

  // Métodos para Canal
  onSearchCanalChange(): void {
    this.filterCanales();
  }

  filterCanales(): void {
    if (!this.searchCanal) {
      this.canalesFiltrados = [...this.canales];
    } else {
      const search = this.searchCanal;
      this.canalesFiltrados = this.canales.filter(c =>
        c.toString().includes(search)
      );
    }
  }

  seleccionarCanal(canal: number): void {
    this.canal = canal;
    this.searchCanal = `Canal ${canal}`;
    this.showCanalDropdown = false;
  }

  onCanalFocus(): void {
    this.showCanalDropdown = true;
  }

  onCanalBlur(): void {
    setTimeout(() => {
      this.showCanalDropdown = false;
    }, 200);
  }

  // Métodos para Plan
  onSearchPlanChange(): void {
    this.filterPlanes();
  }

  filterPlanes(): void {
    if (!this.searchPlan) {
      this.planesFiltrados = [...this.planes];
    } else {
      const search = this.searchPlan.toLowerCase();
      this.planesFiltrados = this.planes.filter(p =>
        p.label.toLowerCase().includes(search)
      );
    }
  }

  seleccionarPlan(plan: { value: 'uva' | 'tradicional', label: string }): void {
    this.plan = plan.value;
    this.searchPlan = plan.label;
    this.showPlanDropdown = false;
  }

  onPlanFocus(): void {
    this.showPlanDropdown = true;
  }

  onPlanBlur(): void {
    setTimeout(() => {
      this.showPlanDropdown = false;
    }, 200);
  }

  seleccionarCuotas(cantidad: number): void {
    this.cuotas = cantidad;
  }

  formatearMonto(valor: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(valor);
  }

  calcularPrimerCuota(): number {
    if (!this.cuotas || !this.monto) return 0;
    // Simulación simple: primera cuota es 80% del promedio
    const promedio = this.monto / this.cuotas;
    return promedio * 0.8;
  }

  calcularCuotaPromedio(): number {
    if (!this.cuotas || !this.monto) return 0;
    return this.monto / this.cuotas;
  }

  calcularUltimaCuota(): number {
    if (!this.cuotas || !this.monto) return 0;
    // Simulación simple: última cuota es 120% del promedio
    const promedio = this.monto / this.cuotas;
    return promedio * 1.2;
  }

  calcularProgreso(): number {
    if (this.currentStep === 1) {
      let completados = 0;
      if (this.tipoVehiculo) completados++;
      if (this.condicion) completados++;
      if (this.anio) completados++;
      if (this.vehiculoSeleccionado) completados++;
      return (completados / 4) * 50; // 50% del total
    } else if (this.currentStep === 2) {
      let completados = 0;
      if (this.canal) completados++;
      if (this.plan) completados++;
      if (this.monto >= this.montoMin) completados++;
      if (this.cuotas) completados++;
      return 50 + (completados / 4) * 50; // 50% base + hasta 50% más
    }
    return 0;
  }

  siguiente(): void {
    if (this.puedeAvanzar()) {
      this.currentStep++;
    }
  }

  anterior(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  puedeAvanzar(): boolean {
    switch (this.currentStep) {
      case 1:
        return this.tipoVehiculo !== null &&
               this.condicion !== null &&
               this.anio !== null &&
               this.vehiculoSeleccionado !== null;
      case 2:
        return this.canal !== null &&
               this.plan !== null &&
               this.cuotas !== null;
      default:
        return false;
    }
  }

  getValorReferencia(): string {
    // Mock: valor de referencia basado en el año
    if (!this.anio) return '$0';
    const valorBase = 15000000;
    const depreciacion = (2025 - this.anio) * 500000;
    return this.formatearMonto(valorBase - depreciacion);
  }
}
