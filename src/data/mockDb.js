export function delay(ms = 150) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const MOCK_USERS = [
  {
    id: 1,
    name: 'Super Administrador',
    email: 'superadmin@aeroeye.pt',
    role: 'super_admin',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 2,
    name: 'Administrador',
    email: 'admin@aeroeye.pt',
    role: 'admin',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 3,
    name: 'Gestor Industrial',
    email: 'gestor@aeroeye.pt',
    role: 'manager',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 4,
    name: 'Operador de Linha',
    email: 'operador@aeroeye.pt',
    role: 'operator',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 5,
    name: 'Técnico de Manutenção',
    email: 'tecnico@aeroeye.pt',
    role: 'technician',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
]

export const MOCK_ENTERPRISES = [
  {
    id: 1,
    name: 'AeroEye Industries',
    code: 'aeroeye-industries',
    logo_path: null,
    description: 'Operações industriais e monitorização autónoma por drone',
    user_id: 2,
    created_at: '2026-10-01T08:00:00Z',
    updated_at: '2026-10-01T08:00:00Z',
    deleted_at: null,
  },
]

export const MOCK_FACTORIES = [
  {
    id: 1,
    enterprise_id: 1,
    name: 'Fábrica Leiria',
    code: 'LEI-01',
    location: 'Leiria · Instalação principal',
    created_at: '2026-10-01T08:30:00Z',
    updated_at: '2026-10-01T08:30:00Z',
    deleted_at: null,
  },
  {
    id: 2,
    enterprise_id: 1,
    name: 'Fábrica Marinha Grande',
    code: 'MG-01',
    location: 'Marinha Grande · Unidade de produção',
    created_at: '2026-10-01T08:30:00Z',
    updated_at: '2026-10-01T08:30:00Z',
    deleted_at: null,
  },
  {
    id: 3,
    enterprise_id: 1,
    name: 'Fábrica Pombal',
    code: 'POM-01',
    location: 'Pombal · Centro logístico',
    created_at: '2026-10-01T08:30:00Z',
    updated_at: '2026-10-01T08:30:00Z',
    deleted_at: null,
  },
]

export const MOCK_MACHINES = [
  // Fábrica Leiria (5 máquinas)
  { id: 1, factory_id: 1, code: 'LEI-M014', location: 'Compressor Atlas C7', max_temperature: 68.0, max_noise: 85.0, deleted_at: null },
  { id: 2, factory_id: 1, code: 'LEI-M008', location: 'Bomba hidráulica H2', max_temperature: 75.0, max_noise: 72.0, deleted_at: null },
  { id: 3, factory_id: 1, code: 'LEI-M003', location: 'Prensa hidráulica P3', max_temperature: 70.0, max_noise: 80.0, deleted_at: null },
  { id: 4, factory_id: 1, code: 'LEI-M005', location: 'Linha de montagem L1', max_temperature: 65.0, max_noise: 78.0, deleted_at: null },
  { id: 5, factory_id: 1, code: 'LEI-M009', location: 'Ventilador industrial V9', max_temperature: 60.0, max_noise: 76.0, deleted_at: null },

  // Fábrica Marinha Grande (4 máquinas)
  { id: 6, factory_id: 2, code: 'MG-M011', location: 'Forno de têmpera T4', max_temperature: 85.0, max_noise: 82.0, deleted_at: null },
  { id: 7, factory_id: 2, code: 'MG-M002', location: 'Extrusora E2', max_temperature: 78.0, max_noise: 80.0, deleted_at: null },
  { id: 8, factory_id: 2, code: 'MG-M006', location: 'Arrefecedor A6', max_temperature: 55.0, max_noise: 74.0, deleted_at: null },
  { id: 9, factory_id: 2, code: 'MG-M010', location: 'Torno CNC C10', max_temperature: 68.0, max_noise: 79.0, deleted_at: null },

  // Fábrica Pombal (3 máquinas)
  { id: 10, factory_id: 3, code: 'POM-M001', location: 'Transportador logístico TL1', max_temperature: 60.0, max_noise: 75.0, deleted_at: null },
  { id: 11, factory_id: 3, code: 'POM-M004', location: 'Elevador de carga EC4', max_temperature: 62.0, max_noise: 77.0, deleted_at: null },
  { id: 12, factory_id: 3, code: 'POM-M007', location: 'Embaladora automática EA7', max_temperature: 64.0, max_noise: 76.0, deleted_at: null },
]

export const MOCK_HISTORY = [
  {
    id: 101,
    machine_id: 1,
    drone_id: 1,
    registered_temperature: 86.4,
    registered_noise: 74.2,
    created_at: '2026-12-03T16:50:00Z',
    updated_at: '2026-12-03T16:50:00Z',
    deleted_at: null,
  },
  {
    id: 102,
    machine_id: 6,
    drone_id: 2,
    registered_temperature: 91.7,
    registered_noise: 76.0,
    created_at: '2026-12-03T16:35:00Z',
    updated_at: '2026-12-03T16:35:00Z',
    deleted_at: null,
  },
  {
    id: 103,
    machine_id: 2,
    drone_id: 1,
    registered_temperature: 63.5,
    registered_noise: 81.0,
    created_at: '2026-12-03T16:15:00Z',
    updated_at: '2026-12-03T16:15:00Z',
    deleted_at: null,
  },
]

export const MOCK_ANOMALIES = [
  {
    id: 1,
    history_id: 101,
    media_path: null,
    technician_id: null,
    solved_at: null,
    type: 'temperature',
    status: 'detected',
    created_at: '2026-12-03T16:50:00Z',
    updated_at: '2026-12-03T16:50:00Z',
    deleted_at: null,
  },
  {
    id: 2,
    history_id: 102,
    media_path: null,
    technician_id: 5,
    solved_at: null,
    type: 'temperature',
    status: 'assigned',
    created_at: '2026-12-03T16:35:00Z',
    updated_at: '2026-12-03T16:35:00Z',
    deleted_at: null,
  },
  {
    id: 3,
    history_id: 103,
    media_path: null,
    technician_id: 5,
    solved_at: null,
    type: 'noise',
    status: 'in_progress',
    created_at: '2026-12-03T16:15:00Z',
    updated_at: '2026-12-03T16:15:00Z',
    deleted_at: null,
  },
]