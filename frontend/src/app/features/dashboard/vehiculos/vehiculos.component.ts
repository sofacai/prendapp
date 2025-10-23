import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { VehiculoService } from '../../../core/services/vehiculo.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Vehiculo, CreateVehiculo, UpdateVehiculo } from '../../../core/models/vehiculo.model';
import { Cliente } from '../../../core/models/cliente.model';

@Component({
  selector: 'app-vehiculos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './vehiculos.component.html',
  styleUrls: ['./vehiculos.component.scss']
})
export class VehiculosComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  vehiculos: Vehiculo[] = [];
  clientes: Cliente[] = [];
  filteredClientes: Cliente[] = [];
  
  loading = false;
  showModal = false;
  modalTitle = '';
  isEditMode = false;
  editingVehiculoId: number | null = null;
  
  vehiculoForm: FormGroup;
  searchTerm = '';
  clienteSearchTerm = '';
  showClienteDropdown = false;
  showCreateClienteForm = false;

  constructor(
    private vehiculoService: VehiculoService,
    private clienteService: ClienteService,
    private notificationService: NotificationService,
    private fb: FormBuilder
  ) {
    this.vehiculoForm = this.createForm();
  }

  ngOnInit(): void {
    this.setupSubscriptions();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      patente: ['', [Validators.required, Validators.maxLength(10)]],
      marca: ['', [Validators.required, Validators.maxLength(50)]],
      modelo: ['', [Validators.required, Validators.maxLength(50)]],
      año: [null, [Validators.min(1900), Validators.max(2050)]],
      color: ['', [Validators.maxLength(30)]],
      clienteId: [null, [Validators.required]],
      clienteNombre: [''] // Campo auxiliar para mostrar el nombre
    });
  }

  private setupSubscriptions(): void {
    // Suscribirse a los vehículos
    this.vehiculoService.vehiculos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(vehiculos => {
        this.vehiculos = vehiculos;
      });

    // Suscribirse a los clientes
    this.clienteService.clientes$
      .pipe(takeUntil(this.destroy$))
      .subscribe(clientes => {
        this.clientes = clientes;
        this.filteredClientes = clientes;
      });
  }

  private loadData(): void {
    this.loading = true;
    
    // Cargar vehículos y clientes en paralelo
    this.vehiculoService.getVehiculos().subscribe({
      next: (response) => {
        if (!response.success) {
          this.notificationService.showError(response.message || 'Error al cargar vehículos');
        }
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar vehículos');
        console.error('Error:', error);
      },
      complete: () => this.loading = false
    });

    this.clienteService.getClientes().subscribe({
      next: (response) => {
        if (!response.success) {
          this.notificationService.showError(response.message || 'Error al cargar clientes');
        }
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar clientes');
        console.error('Error:', error);
      }
    });
  }

  get filteredVehiculos(): Vehiculo[] {
    if (!this.searchTerm.trim()) {
      return this.vehiculos;
    }

    const term = this.searchTerm.toLowerCase();
    return this.vehiculos.filter(vehiculo =>
      vehiculo.patente.toLowerCase().includes(term) ||
      vehiculo.marca.toLowerCase().includes(term) ||
      vehiculo.modelo.toLowerCase().includes(term) ||
      vehiculo.clienteNombre.toLowerCase().includes(term)
    );
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.editingVehiculoId = null;
    this.modalTitle = 'Crear Vehículo';
    this.vehiculoForm.reset();
    this.clienteSearchTerm = '';
    this.showClienteDropdown = false;
    this.showCreateClienteForm = false;
    this.showModal = true;
  }

  openEditModal(vehiculo: Vehiculo): void {
    this.isEditMode = true;
    this.editingVehiculoId = vehiculo.id;
    this.modalTitle = 'Editar Vehículo';
    
    // Buscar el cliente seleccionado
    const cliente = this.clientes.find(c => c.id === vehiculo.clienteId);
    
    this.vehiculoForm.patchValue({
      patente: vehiculo.patente,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      año: vehiculo.año,
      color: vehiculo.color,
      clienteId: vehiculo.clienteId,
      clienteNombre: cliente ? cliente.nombreCompleto : ''
    });
    
    this.clienteSearchTerm = cliente ? cliente.nombreCompleto : '';
    this.showClienteDropdown = false;
    this.showCreateClienteForm = false;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.vehiculoForm.reset();
    this.clienteSearchTerm = '';
    this.showClienteDropdown = false;
    this.showCreateClienteForm = false;
  }

  onClienteSearch(): void {
    const term = this.clienteSearchTerm.toLowerCase().trim();
    
    if (term.length === 0) {
      this.filteredClientes = this.clientes;
      this.showClienteDropdown = false;
      this.vehiculoForm.patchValue({ clienteId: null, clienteNombre: '' });
      return;
    }

    this.filteredClientes = this.clientes.filter(cliente =>
      cliente.nombreCompleto.toLowerCase().includes(term) ||
      cliente.email.toLowerCase().includes(term) ||
      cliente.whatsApp.includes(term)
    );
    
    this.showClienteDropdown = this.filteredClientes.length > 0;
  }

  selectCliente(cliente: Cliente): void {
    this.vehiculoForm.patchValue({
      clienteId: cliente.id,
      clienteNombre: cliente.nombreCompleto
    });
    this.clienteSearchTerm = cliente.nombreCompleto;
    this.showClienteDropdown = false;
  }

  toggleCreateClienteForm(): void {
    this.showCreateClienteForm = !this.showCreateClienteForm;
    this.showClienteDropdown = false;
  }

  onSubmit(): void {
    if (this.vehiculoForm.valid) {
      const formValue = this.vehiculoForm.value;
      
      if (this.isEditMode && this.editingVehiculoId !== null) {
        this.updateVehiculo(this.editingVehiculoId, formValue);
      } else {
        this.createVehiculo(formValue);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private createVehiculo(formValue: any): void {
    const vehiculo: CreateVehiculo = {
      patente: formValue.patente.trim(),
      marca: formValue.marca.trim(),
      modelo: formValue.modelo.trim(),
      año: formValue.año || undefined,
      color: formValue.color?.trim() || undefined,
      clienteId: formValue.clienteId
    };

    this.vehiculoService.createVehiculo(vehiculo).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.showSuccess(response.message || 'Vehículo creado exitosamente');
          this.closeModal();
        } else {
          this.notificationService.showError(response.message || 'Error al crear vehículo');
        }
      },
      error: (error) => {
        this.notificationService.showError('Error al crear vehículo');
        console.error('Error:', error);
      }
    });
  }

  private updateVehiculo(id: number, formValue: any): void {
    const vehiculo: UpdateVehiculo = {
      patente: formValue.patente.trim(),
      marca: formValue.marca.trim(),
      modelo: formValue.modelo.trim(),
      año: formValue.año || undefined,
      color: formValue.color?.trim() || undefined,
      clienteId: formValue.clienteId
    };

    this.vehiculoService.updateVehiculo(id, vehiculo).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.showSuccess(response.message || 'Vehículo actualizado exitosamente');
          this.closeModal();
        } else {
          this.notificationService.showError(response.message || 'Error al actualizar vehículo');
        }
      },
      error: (error) => {
        this.notificationService.showError('Error al actualizar vehículo');
        console.error('Error:', error);
      }
    });
  }

  deleteVehiculo(vehiculo: Vehiculo): void {
    if (confirm(`¿Estás seguro de que deseas eliminar el vehículo ${vehiculo.patente}?`)) {
      this.vehiculoService.deleteVehiculo(vehiculo.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.notificationService.showSuccess(response.message || 'Vehículo eliminado exitosamente');
          } else {
            this.notificationService.showError(response.message || 'Error al eliminar vehículo');
          }
        },
        error: (error) => {
          this.notificationService.showError('Error al eliminar vehículo');
          console.error('Error:', error);
        }
      });
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.vehiculoForm.controls).forEach(key => {
      this.vehiculoForm.get(key)?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.vehiculoForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.vehiculoForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} es obligatorio`;
      if (field.errors['maxlength']) return `${fieldName} es demasiado largo`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a ${field.errors['min'].min}`;
      if (field.errors['max']) return `${fieldName} debe ser menor a ${field.errors['max'].max}`;
    }
    return '';
  }
}