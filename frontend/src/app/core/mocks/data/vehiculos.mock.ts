import { Vehiculo } from '../../models/vehiculo.model';

export const MOCK_VEHICULOS: Vehiculo[] = [
  {
    id: 1,
    patente: 'ABC123',
    marca: 'Toyota',
    modelo: 'Corolla',
    año: 2020,
    color: 'Blanco',
    clienteId: 1,
    clienteNombre: 'Juan Pérez',
    createdAt: new Date('2024-06-01'),
    updatedAt: new Date('2024-06-01'),
    cantidadOrdenesTrabajo: 3
  },
  {
    id: 2,
    patente: 'DEF456',
    marca: 'Ford',
    modelo: 'Focus',
    año: 2019,
    color: 'Azul',
    clienteId: 2,
    clienteNombre: 'María García',
    createdAt: new Date('2024-06-05'),
    updatedAt: new Date('2024-07-10'),
    cantidadOrdenesTrabajo: 5
  },
  {
    id: 3,
    patente: 'GHI789',
    marca: 'Chevrolet',
    modelo: 'Cruze',
    año: 2021,
    color: 'Negro',
    clienteId: 3,
    clienteNombre: 'Carlos López',
    createdAt: new Date('2024-06-10'),
    updatedAt: new Date('2024-08-15'),
    cantidadOrdenesTrabajo: 2
  },
  {
    id: 4,
    patente: 'JKL012',
    marca: 'Volkswagen',
    modelo: 'Golf',
    año: 2018,
    color: 'Gris',
    clienteId: 4,
    clienteNombre: 'Ana Martínez',
    createdAt: new Date('2024-06-15'),
    updatedAt: new Date('2024-06-15'),
    cantidadOrdenesTrabajo: 1
  },
  {
    id: 5,
    patente: 'MNO345',
    marca: 'Honda',
    modelo: 'Civic',
    año: 2022,
    color: 'Rojo',
    clienteId: 5,
    clienteNombre: 'Roberto Sánchez',
    createdAt: new Date('2024-07-01'),
    updatedAt: new Date('2024-09-20'),
    cantidadOrdenesTrabajo: 4
  },
  {
    id: 6,
    patente: 'PQR678',
    marca: 'Peugeot',
    modelo: '208',
    año: 2020,
    color: 'Blanco',
    clienteId: 6,
    clienteNombre: 'Laura Fernández',
    createdAt: new Date('2024-07-10'),
    updatedAt: new Date('2024-07-10'),
    cantidadOrdenesTrabajo: 0
  },
  {
    id: 7,
    patente: 'STU901',
    marca: 'Renault',
    modelo: 'Sandero',
    año: 2019,
    color: 'Verde',
    clienteId: 7,
    clienteNombre: 'Diego Rodríguez',
    createdAt: new Date('2024-08-01'),
    updatedAt: new Date('2024-10-05'),
    cantidadOrdenesTrabajo: 6
  },
  {
    id: 8,
    patente: 'VWX234',
    marca: 'Fiat',
    modelo: 'Cronos',
    año: 2021,
    color: 'Plateado',
    clienteId: 8,
    clienteNombre: 'Sofía González',
    createdAt: new Date('2024-08-15'),
    updatedAt: new Date('2024-08-15'),
    cantidadOrdenesTrabajo: 2
  }
];
