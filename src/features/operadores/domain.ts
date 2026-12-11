export type EntityStatus = 'activo' | 'inactivo' | 'eliminado'
export type SortDirection = 'asc' | 'desc'

export interface RelatedUser {
  id: string
  nombre: string
  correo: string
  telefono: string
  rol: string
  razonSocialIds: string[]
}

export interface LegalRepCandidate {
  id: string
  nombre: string
  correo: string
  telefono: string
  rol: string
}

export interface PersonProfile {
  id: string
  nombre: string
  correo: string
  telefono: string
  rol: string
  estado: 'activo'
  vinculos: {
    operadorId: string
    rsId: string
    rsNombre: string
    nit: string
    ciudad: string
    operadorNombre: string
    relacion: string
  }[]
}

export interface AffiliatedProgram {
  id: string
  nombre: string
  categoria: string
  url: string
}

export interface Operador {
  id: string
  nombre: string
  estado: EntityStatus
  fechaCreacion: string
  vistaUnificada: boolean
  representanteLegal?: string
  dealers?: string[]
}

export interface RazonSocial {
  id: string
  operadorId: string
  nombre: string
  nit: string
  estado: EntityStatus
  inactivoPorHerencia?: boolean
  departamento: string
  ciudad: string
  delegados: string[]
}

export interface Eds {
  id: string
  razonSocialId: string
  operadorId: string
  nombre: string
  pbl: string
  correo: string
  telefono: string
  direccion: string
  ciudad: string
  coordenadas: { lat: number; lng: number }
  area: string
  areaTm: string
  areaComercial: string
  gestorCampana: string
  tmLider: string
  cantidadVendedores: number
  cantidadCanopies: number
  estado: EntityStatus
  inactivoPorHerencia?: boolean
  campanasActivas: number
  programasAfiliados: AffiliatedProgram[]
}

export interface OperadoresStore {
  operadores: Operador[]
  razonesSociales: RazonSocial[]
  estaciones: Eds[]
  usuarios: RelatedUser[]
}

export const DEPARTAMENTOS_COLOMBIA: Record<string, string[]> = {
  Antioquia: ['Medellín', 'Envigado', 'Rionegro', 'La Ceja', 'Bello'],
  'Bogotá D.C.': ['Bogotá'],
  Cundinamarca: ['Chía', 'Cota', 'Mosquera', 'Zipaquirá'],
  'Valle del Cauca': ['Cali', 'Palmira', 'Yumbo'],
  Atlántico: ['Barranquilla', 'Soledad', 'Puerto Colombia'],
  Santander: ['Bucaramanga', 'Floridablanca', 'Girón'],
}

export const AREAS_CATALOG = ['Zona Centro', 'Zona Norte', 'Zona Antioquia', 'Zona Occidente']
export const AREAS_TM_CATALOG = ['TM Retail Urbano', 'TM Corredor Vial', 'TM Flotas Pesadas']
export const AREAS_COMERCIALES_CATALOG = ['B2C Combustibles', 'B2B Corporativo', 'Tiendas Listo!']
export const GESTORES_TM_CATALOG = ['Camila Restrepo', 'Andrés Villamizar', 'Laura Mejía', 'Felipe Lozano']
export const TM_LIDERES_CATALOG = ['Natalia Gómez', 'Carlos Eduardo Pérez', 'Diana Patricia Ríos']
export const PROGRAMAS_DISPONIBLES: AffiliatedProgram[] = [
  { id: 'prog-1', nombre: 'Puntos Colombia', categoria: 'Fidelización', url: 'https://zonad.primax.com.co/programas/colombia-puntos' },
  { id: 'prog-2', nombre: 'Primax Go / Flotas', categoria: 'Corporativo B2B', url: 'https://zonad.primax.com.co/programas/primax-go' },
  { id: 'prog-3', nombre: 'Club Listo! VIP', categoria: 'Conveniencia', url: 'https://zonad.primax.com.co/programas/club-listo' },
]

export const UI_TOKENS = {
  canvasBg: '#FAFAFA',
  cardBg: '#FFFFFF',
  cardShadow: '0 1px 3px rgba(24, 24, 27, 0.03)',
  navShadow: '0 1px 4px rgba(24, 24, 27, 0.04)',
  subCardBg: '#FAFAFA',
  mutedBg: '#F4F4F5',
  border: '#E4E4E7',
  rowBorder: '#F4F4F5',
  brandOrange: '#FF6900',
  brandOrangeHover: '#E96000',
  brandOrangeSoft: '#FFF3EB',
  brandOrangeGradient: 'linear-gradient(115deg, #FF6900 0%, #FF8E3F 55%, #FFA76A 100%)',
  brandBlue: '#1E22AA',
  brandBlueSoft: '#EEEEFC',
  darkPill: '#27272A',
  darkPillHover: '#18181B',
  headingColor: '#3F3F46',
  textPrimary: '#27272A',
  textMuted: '#71717A',
  textSubtle: '#A1A1AA',
  successBg: '#DCFCE7',
  successText: '#16A34A',
  errorBg: '#FEE2E2',
  errorText: '#DC2626',
  warningBg: '#FFF3EB',
  warningText: '#BE4E00',
} as const

export const AVATAR_TINTS = [
  { bg: '#C9CBF6', color: '#1E22AA' },
  { bg: '#FAE8FF', color: '#A21CAF' },
  { bg: '#FFDAC0', color: '#BE4E00' },
] as const

const MESES_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export function formatSpanishDate(iso: string): string {
  const parts = iso.split('-')
  if (parts.length !== 3) return iso
  const year = parts[0]
  const monthIdx = Number(parts[1]) - 1
  const day = Number(parts[2])
  const monthName = MESES_ES[monthIdx] ?? parts[1]
  return `${monthName} ${day}, ${year}`
}

export function compareByType(
  a: string | number,
  b: string | number,
  dir: SortDirection,
  kind: 'text' | 'number',
): number {
  const factor = dir === 'asc' ? 1 : -1
  if (kind === 'number') {
    const numA = typeof a === 'number' ? a : Number(String(a).replace(/[^0-9.-]+/g, '')) || 0
    const numB = typeof b === 'number' ? b : Number(String(b).replace(/[^0-9.-]+/g, '')) || 0
    return (numA - numB) * factor
  }
  return String(a).localeCompare(String(b), 'es', { sensitivity: 'base', numeric: true }) * factor
}

export function nextSortState<K extends string>(
  current: { key: K; dir: SortDirection } | null,
  clickedKey: K,
  kind: 'text' | 'number',
): { key: K; dir: SortDirection } {
  if (current && current.key === clickedKey) {
    return { key: clickedKey, dir: current.dir === 'asc' ? 'desc' : 'asc' }
  }
  return { key: clickedKey, dir: kind === 'number' ? 'desc' : 'asc' }
}

export const INITIAL_STORE: OperadoresStore = {
  operadores: [
    {
      id: 'op-1',
      nombre: 'Grupo Automotriz del Oriente',
      estado: 'activo',
      fechaCreacion: '2026-03-15',
      vistaUnificada: false,
      representanteLegal: 'Juan Torres',
      dealers: ['Juan Torres'],
    },
    {
      id: 'op-2',
      nombre: 'Districar LM',
      estado: 'activo',
      fechaCreacion: '2026-03-10',
      vistaUnificada: true,
      representanteLegal: 'Luis Mario Gómez',
      dealers: ['Luis Mario Gómez'],
    },
    {
      id: 'op-3',
      nombre: 'Inversiones Energéticas del Sur',
      estado: 'inactivo',
      fechaCreacion: '2026-01-22',
      vistaUnificada: false,
      representanteLegal: 'Hernán Darío Lozano',
      dealers: ['Hernán Darío Lozano'],
    },
    {
      id: 'op-4',
      nombre: 'Combustibles Andinos Holding',
      estado: 'inactivo',
      fechaCreacion: '2026-02-05',
      vistaUnificada: false,
      representanteLegal: 'Adriana Morales',
      dealers: ['Adriana Morales'],
    },
    {
      id: 'op-5',
      nombre: 'Estación Sabana Norte',
      estado: 'activo',
      fechaCreacion: '2026-04-02',
      vistaUnificada: true,
      representanteLegal: 'Marcela Prieto',
      dealers: ['Marcela Prieto'],
    },
    {
      id: 'op-6',
      nombre: 'Operadora Caribe Combustibles',
      estado: 'activo',
      fechaCreacion: '2026-03-28',
      vistaUnificada: false,
      representanteLegal: 'Roberto Carlos Meza',
      dealers: ['Roberto Carlos Meza'],
    },
    {
      id: 'op-7',
      nombre: 'Red Antioqueña de Servicios',
      estado: 'activo',
      fechaCreacion: '2026-02-20',
      vistaUnificada: false,
      representanteLegal: 'Catalina Arango',
      dealers: ['Catalina Arango'],
    },
    {
      id: 'op-8',
      nombre: 'Distribuidora Llanos Orientales',
      estado: 'activo',
      fechaCreacion: '2026-03-15',
      vistaUnificada: false,
      representanteLegal: 'Juan Torres',
      dealers: ['Juan Torres'],
    },
  ],
  razonesSociales: [
    {
      id: 'rs-1',
      operadorId: 'op-1',
      nombre: 'Districar SAS',
      nit: '900.412.889-1',
      estado: 'activo',
      departamento: 'Bogotá D.C.',
      ciudad: 'Bogotá',
      delegados: ['Mariana Ramirez Peña', 'Camilo Vélez Faria'],
    },
    {
      id: 'rs-2',
      operadorId: 'op-1',
      nombre: 'RAMIRO HERNANDEZ SAS',
      nit: '900.815.221-4',
      estado: 'activo',
      departamento: 'Cundinamarca',
      ciudad: 'Chía',
      delegados: ['Ramiro Hernández', 'Paula Andrea Soto'],
    },
    {
      id: 'rs-3',
      operadorId: 'op-1',
      nombre: 'MOTORLUZ SAS',
      nit: '901.204.553-7',
      estado: 'activo',
      departamento: 'Antioquia',
      ciudad: 'Medellín',
      delegados: ['Jorge Iván Vélez'],
    },
    {
      id: 'rs-4',
      operadorId: 'op-1',
      nombre: 'PETROORIENTE LTDA',
      nit: '890.102.994-2',
      estado: 'inactivo',
      inactivoPorHerencia: false,
      departamento: 'Santander',
      ciudad: 'Bucaramanga',
      delegados: ['Camilo Vélez Faria'],
    },
    {
      id: 'rs-5',
      operadorId: 'op-2',
      nombre: 'Districar LM',
      nit: '900.778.120-4',
      estado: 'activo',
      departamento: 'Antioquia',
      ciudad: 'La Ceja',
      delegados: ['Luis Mario Gómez'],
    },
    {
      id: 'rs-6',
      operadorId: 'op-3',
      nombre: 'COMBUSTIBLES DEL VALLE SAS',
      nit: '890.311.402-9',
      estado: 'inactivo',
      inactivoPorHerencia: true,
      departamento: 'Valle del Cauca',
      ciudad: 'Cali',
      delegados: ['Hernán Darío Lozano'],
    },
    {
      id: 'rs-7',
      operadorId: 'op-4',
      nombre: 'ENERGÍA ANDINA SAS',
      nit: '901.008.771-5',
      estado: 'inactivo',
      inactivoPorHerencia: true,
      departamento: 'Cundinamarca',
      ciudad: 'Mosquera',
      delegados: ['Adriana Morales'],
    },
    {
      id: 'rs-8',
      operadorId: 'op-5',
      nombre: 'Estación Sabana Norte',
      nit: '901.550.319-2',
      estado: 'activo',
      departamento: 'Cundinamarca',
      ciudad: 'Chía',
      delegados: ['Marcela Prieto'],
    },
    {
      id: 'rs-9',
      operadorId: 'op-6',
      nombre: 'CARIBE FUEL SAS',
      nit: '900.665.118-0',
      estado: 'activo',
      departamento: 'Atlántico',
      ciudad: 'Barranquilla',
      delegados: ['Roberto Carlos Meza'],
    },
    {
      id: 'rs-10',
      operadorId: 'op-7',
      nombre: 'SERVICIOS DEL ORIENTE SAS',
      nit: '901.998.312-8',
      estado: 'activo',
      departamento: 'Antioquia',
      ciudad: 'Rionegro',
      delegados: ['Catalina Arango'],
    },
    {
      id: 'rs-11',
      operadorId: 'op-8',
      nombre: 'LLANOS COMBUSTIBLES SAS',
      nit: '901.334.812-6',
      estado: 'activo',
      departamento: 'Cundinamarca',
      ciudad: 'Cota',
      delegados: ['Juan Torres'],
    },
  ],
  estaciones: [
    {
      id: 'eds-1',
      razonSocialId: 'rs-1',
      operadorId: 'op-1',
      nombre: 'Primax Envigado',
      pbl: 'PBL-10201',
      correo: 'envigado@primax.com',
      telefono: '3104558890',
      direccion: 'Av. Calle 13 # 68D-15',
      ciudad: 'Bogotá',
      coordenadas: { lat: 4.6486, lng: -74.1175 },
      area: 'Zona Centro',
      areaTm: 'TM Flotas Pesadas',
      areaComercial: 'B2B Corporativo',
      gestorCampana: 'Andrés Villamizar',
      tmLider: 'Natalia Gómez',
      cantidadVendedores: 18,
      cantidadCanopies: 3,
      estado: 'activo',
      campanasActivas: 2,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0], PROGRAMAS_DISPONIBLES[1]],
    },
    {
      id: 'eds-2',
      razonSocialId: 'rs-1',
      operadorId: 'op-1',
      nombre: 'PRIMAX EXPO SAS',
      pbl: 'PBL-10202',
      correo: 'expo@districar.co',
      telefono: '3104558891',
      direccion: 'Cra. 37 # 24-67 Corferias',
      ciudad: 'Bogotá',
      coordenadas: { lat: 4.6309, lng: -74.0912 },
      area: 'Zona Centro',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'B2C Combustibles',
      gestorCampana: 'Laura Mejía',
      tmLider: 'Natalia Gómez',
      cantidadVendedores: 12,
      cantidadCanopies: 2,
      estado: 'inactivo',
      inactivoPorHerencia: false,
      campanasActivas: 0,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0]],
    },
    {
      id: 'eds-3',
      razonSocialId: 'rs-1',
      operadorId: 'op-1',
      nombre: 'PRIMAX CALLE 80',
      pbl: 'PBL-10205',
      correo: 'calle80@districar.co',
      telefono: '3104558899',
      direccion: 'Autopista Medellín Km 2.5',
      ciudad: 'Bogotá',
      coordenadas: { lat: 4.7125, lng: -74.1281 },
      area: 'Zona Centro',
      areaTm: 'TM Corredor Vial',
      areaComercial: 'Tiendas Listo!',
      gestorCampana: 'Andrés Villamizar',
      tmLider: 'Natalia Gómez',
      cantidadVendedores: 15,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 1,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[2]],
    },
    {
      id: 'eds-4',
      razonSocialId: 'rs-2',
      operadorId: 'op-1',
      nombre: 'PRIMAX CHÍA VARIANTE',
      pbl: 'PBL-10311',
      correo: 'chia@ramirohernandez.co',
      telefono: '3126610912',
      direccion: 'Variante Chía Km 1',
      ciudad: 'Chía',
      coordenadas: { lat: 4.8615, lng: -74.0512 },
      area: 'Zona Centro',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'B2C Combustibles',
      gestorCampana: 'Laura Mejía',
      tmLider: 'Natalia Gómez',
      cantidadVendedores: 14,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 0,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0]],
    },
    {
      id: 'eds-5',
      razonSocialId: 'rs-3',
      operadorId: 'op-1',
      nombre: 'EDS ENEBA',
      pbl: 'PBL-20410',
      correo: 'eneba@motorluz.co',
      telefono: '3147721900',
      direccion: 'Av. El Poblado Cra. 43A # 11-40',
      ciudad: 'Medellín',
      coordenadas: { lat: 6.2111, lng: -75.5702 },
      area: 'Zona Antioquia',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'Tiendas Listo!',
      gestorCampana: 'Camila Restrepo',
      tmLider: 'Carlos Eduardo Pérez',
      cantidadVendedores: 16,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 1,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0], PROGRAMAS_DISPONIBLES[2]],
    },
    {
      id: 'eds-6',
      razonSocialId: 'rs-3',
      operadorId: 'op-1',
      nombre: 'EDS PLAYCRAZY',
      pbl: 'PBL-20411',
      correo: 'playcrazy@motorluz.co',
      telefono: '3147721905',
      direccion: 'Autopista Norte Km 4',
      ciudad: 'Bello',
      coordenadas: { lat: 6.3321, lng: -75.5541 },
      area: 'Zona Antioquia',
      areaTm: 'TM Corredor Vial',
      areaComercial: 'B2C Combustibles',
      gestorCampana: 'Camila Restrepo',
      tmLider: 'Carlos Eduardo Pérez',
      cantidadVendedores: 10,
      cantidadCanopies: 1,
      estado: 'activo',
      campanasActivas: 0,
      programasAfiliados: [],
    },
    {
      id: 'eds-7',
      razonSocialId: 'rs-5',
      operadorId: 'op-2',
      nombre: 'Districar LM',
      pbl: 'PBL-10452',
      correo: 'gerencia@districarlm.co',
      telefono: '3116094412',
      direccion: 'Vía La Ceja - Rionegro Km 1.5',
      ciudad: 'La Ceja',
      coordenadas: { lat: 6.0319, lng: -75.4283 },
      area: 'Zona Antioquia',
      areaTm: 'TM Corredor Vial',
      areaComercial: 'B2C Combustibles',
      gestorCampana: 'Camila Restrepo',
      tmLider: 'Carlos Eduardo Pérez',
      cantidadVendedores: 14,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 3,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0], PROGRAMAS_DISPONIBLES[1], PROGRAMAS_DISPONIBLES[2]],
    },
    {
      id: 'eds-8',
      razonSocialId: 'rs-6',
      operadorId: 'op-3',
      nombre: 'EDS PASOANCHA SUR',
      pbl: 'PBL-40118',
      correo: 'pasoancha@combustiblesvalle.co',
      telefono: '3159923011',
      direccion: 'Calle 13 # 80-42',
      ciudad: 'Cali',
      coordenadas: { lat: 3.3951, lng: -76.5389 },
      area: 'Zona Occidente',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'B2C Combustibles',
      gestorCampana: 'Felipe Lozano',
      tmLider: 'Diana Patricia Ríos',
      cantidadVendedores: 9,
      cantidadCanopies: 1,
      estado: 'inactivo',
      inactivoPorHerencia: true,
      campanasActivas: 0,
      programasAfiliados: [],
    },
    {
      id: 'eds-9',
      razonSocialId: 'rs-8',
      operadorId: 'op-5',
      nombre: 'Estación Sabana Norte',
      pbl: 'PBL-30990',
      correo: 'operaciones@sabananorte.co',
      telefono: '3208841123',
      direccion: 'Variante Chía - Cajicá Km 3',
      ciudad: 'Chía',
      coordenadas: { lat: 4.8722, lng: -74.0421 },
      area: 'Zona Centro',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'Tiendas Listo!',
      gestorCampana: 'Felipe Lozano',
      tmLider: 'Diana Patricia Ríos',
      cantidadVendedores: 11,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 0,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[2]],
    },
    {
      id: 'eds-10',
      razonSocialId: 'rs-9',
      operadorId: 'op-6',
      nombre: 'PRIMAX VÍA 40',
      pbl: 'PBL-50210',
      correo: 'via40@caribefuel.co',
      telefono: '3004418821',
      direccion: 'Vía 40 # 73-120',
      ciudad: 'Barranquilla',
      coordenadas: { lat: 11.0085, lng: -74.7915 },
      area: 'Zona Norte',
      areaTm: 'TM Flotas Pesadas',
      areaComercial: 'B2B Corporativo',
      gestorCampana: 'Andrés Villamizar',
      tmLider: 'Natalia Gómez',
      cantidadVendedores: 13,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 1,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[1]],
    },
    {
      id: 'eds-11',
      razonSocialId: 'rs-10',
      operadorId: 'op-7',
      nombre: 'PRIMAX LLANOGRANDE',
      pbl: 'PBL-20890',
      correo: 'llanogrande@serviciosoriente.co',
      telefono: '3117803344',
      direccion: 'Km 5 Vía Don Diego - Rionegro',
      ciudad: 'Rionegro',
      coordenadas: { lat: 6.1322, lng: -75.4112 },
      area: 'Zona Antioquia',
      areaTm: 'TM Retail Urbano',
      areaComercial: 'Tiendas Listo!',
      gestorCampana: 'Camila Restrepo',
      tmLider: 'Carlos Eduardo Pérez',
      cantidadVendedores: 17,
      cantidadCanopies: 3,
      estado: 'activo',
      campanasActivas: 0,
      programasAfiliados: [PROGRAMAS_DISPONIBLES[0], PROGRAMAS_DISPONIBLES[2]],
    },
  ],
  usuarios: [
    { id: 'u-1', nombre: 'Mariana Ramirez Peña', correo: 'm.ramirez@grupoao.co', telefono: '+57 310 412 8890', rol: 'Representante Legal', razonSocialIds: ['rs-1', 'rs-2'] },
    { id: 'u-2', nombre: 'Camilo Vélez Faria', correo: 'c.velez@grupoao.co', telefono: '+57 311 509 3341', rol: 'Director Financiero', razonSocialIds: ['rs-1', 'rs-4', 'rs-5'] },
    { id: 'u-3', nombre: 'Jorge Iván Vélez', correo: 'j.velez@motorluz.co', telefono: '+57 314 772 1900', rol: 'Jefe de Operaciones', razonSocialIds: ['rs-3'] },
    { id: 'u-4', nombre: 'Luis Mario Gómez', correo: 'lm.gomez@districarlm.co', telefono: '+57 311 609 4412', rol: 'Representante Legal', razonSocialIds: ['rs-5'] },
    { id: 'u-5', nombre: 'Hernán Darío Lozano', correo: 'h.lozano@combustiblesvalle.co', telefono: '+57 315 992 3011', rol: 'Representante Legal', razonSocialIds: ['rs-6'] },
    { id: 'u-6', nombre: 'Marcela Prieto', correo: 'm.prieto@sabananorte.co', telefono: '+57 320 884 1123', rol: 'Representante Legal', razonSocialIds: ['rs-8'] },
    { id: 'u-7', nombre: 'Roberto Carlos Meza', correo: 'r.meza@caribefuel.co', telefono: '+57 300 441 8821', rol: 'Representante Legal', razonSocialIds: ['rs-9'] },
    { id: 'u-8', nombre: 'Ramiro Hernández', correo: 'r.hernandez@ramirohernandez.co', telefono: '+57 312 661 0912', rol: 'Socio Delegado', razonSocialIds: ['rs-2'] },
    { id: 'u-9', nombre: 'Paula Andrea Soto', correo: 'p.soto@ramirohernandez.co', telefono: '+57 312 661 0955', rol: 'Analista Contable', razonSocialIds: ['rs-2'] },
    { id: 'u-10', nombre: 'Catalina Arango', correo: 'c.arango@serviciosoriente.co', telefono: '+57 311 780 3344', rol: 'Representante Legal', razonSocialIds: ['rs-10'] },
    { id: 'u-11', nombre: 'Adriana Morales', correo: 'a.morales@energiaandina.co', telefono: '+57 316 402 8810', rol: 'Representante Legal', razonSocialIds: ['rs-7'] },
    { id: 'u-12', nombre: 'Juan Torres', correo: 'j.torres@grupoao.co', telefono: '+57 310 882 1400', rol: 'Representante Legal', razonSocialIds: ['rs-1', 'rs-11'] },
  ],
}

export const normalizeSearchToken = (val: string): string =>
  val
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.\-\s()+]/g, '')
    .toLowerCase()

export function getVisibleOperadores(store: OperadoresStore): Operador[] {
  return store.operadores.filter((o) => o.estado !== 'eliminado')
}

export function getVisibleRsByOperador(store: OperadoresStore, operadorId: string): RazonSocial[] {
  return store.razonesSociales.filter((r) => r.operadorId === operadorId && r.estado !== 'eliminado')
}

export function getAllVisibleRs(store: OperadoresStore): RazonSocial[] {
  return store.razonesSociales.filter((r) => r.estado !== 'eliminado')
}

export function getAllVisibleEds(store: OperadoresStore): Eds[] {
  return store.estaciones.filter((e) => e.estado !== 'eliminado')
}

export function getDealersForOperador(op: Operador): string[] {
  if (op.dealers !== undefined) return op.dealers
  return op.representanteLegal ? [op.representanteLegal] : []
}

export function getVisibleEdsByRs(store: OperadoresStore, razonSocialId: string): Eds[] {
  return store.estaciones.filter((e) => e.razonSocialId === razonSocialId && e.estado !== 'eliminado')
}

export function getVisibleEdsByOperador(store: OperadoresStore, operadorId: string): Eds[] {
  return store.estaciones.filter((e) => e.operadorId === operadorId && e.estado !== 'eliminado')
}

export function getUniqueUsersForOperador(store: OperadoresStore, operadorId: string): RelatedUser[] {
  const rsIds = new Set(getVisibleRsByOperador(store, operadorId).map((r) => r.id))
  return store.usuarios.filter((u) => u.razonSocialIds.some((id) => rsIds.has(id)))
}

export function getUsersForRs(store: OperadoresStore, rsId: string): RelatedUser[] {
  return store.usuarios.filter((u) => u.razonSocialIds.includes(rsId))
}

export function getUniqueDelegadosForOperador(store: OperadoresStore, operadorId: string): string[] {
  const set = new Set<string>()
  const op = store.operadores.find((o) => o.id === operadorId)
  if (op) {
    for (const d of getDealersForOperador(op)) {
      if (d.trim()) set.add(d.trim())
    }
  }
  for (const rs of getVisibleRsByOperador(store, operadorId)) {
    for (const del of rs.delegados) {
      if (del.trim()) set.add(del.trim())
    }
  }
  return Array.from(set)
}

export function getLegalRepCandidates(store: OperadoresStore): LegalRepCandidate[] {
  const byNorm = new Map<string, LegalRepCandidate>()
  for (const u of store.usuarios) {
    byNorm.set(normalizeSearchToken(u.nombre), {
      id: u.id,
      nombre: u.nombre,
      correo: u.correo,
      telefono: u.telefono,
      rol: u.rol,
    })
  }
  for (const op of getVisibleOperadores(store)) {
    for (const d of getDealersForOperador(op)) {
      const key = normalizeSearchToken(d)
      if (key && !byNorm.has(key)) {
        const slug = key.slice(0, 14) || 'dealer'
        byNorm.set(key, {
          id: `cand-${key}`,
          nombre: d.trim(),
          correo: `${slug}@zonad-primax.co`,
          telefono: '+57 310 555 0199',
          rol: 'Dealer',
        })
      }
    }
  }
  for (const rs of getAllVisibleRs(store)) {
    for (const del of rs.delegados) {
      const key = normalizeSearchToken(del)
      if (key && !byNorm.has(key)) {
        const slug = key.slice(0, 14) || 'delegado'
        byNorm.set(key, {
          id: `cand-${key}`,
          nombre: del.trim(),
          correo: `${slug}@zonad-primax.co`,
          telefono: '+57 310 555 0199',
          rol: 'Representante Legal',
        })
      }
    }
  }
  return Array.from(byNorm.values())
}

export function resolvePersonProfile(
  store: OperadoresStore,
  target: string | RelatedUser,
): PersonProfile {
  const targetName = typeof target === 'string' ? target.trim() : target.nombre.trim()
  const normTarget = normalizeSearchToken(targetName)

  const matchedUser =
    typeof target !== 'string'
      ? target
      : store.usuarios.find((u) => normalizeSearchToken(u.nombre) === normTarget)

  const opsById = new Map(store.operadores.map((o) => [o.id, o]))
  const visibleRs = getAllVisibleRs(store)

  const isRepLegalOfAnyOp = getVisibleOperadores(store).some((o) =>
    getDealersForOperador(o).some((d) => normalizeSearchToken(d) === normTarget),
  )

  const vinculos: PersonProfile['vinculos'] = []
  for (const rs of visibleRs) {
    const parentOp = opsById.get(rs.operadorId)
    if (!parentOp || parentOp.estado === 'eliminado') continue
    const isRepLegal = getDealersForOperador(parentOp).some(
      (d) => normalizeSearchToken(d) === normTarget,
    )
    const isDelegado = rs.delegados.some((d) => normalizeSearchToken(d) === normTarget)
    const isUsuario = matchedUser ? matchedUser.razonSocialIds.includes(rs.id) : false
    if (isRepLegal || isDelegado || isUsuario) {
      vinculos.push({
        operadorId: parentOp.id,
        rsId: rs.id,
        rsNombre: rs.nombre,
        nit: rs.nit,
        ciudad: rs.ciudad,
        operadorNombre: parentOp.nombre,
        relacion: isRepLegal
          ? 'Representante Legal'
          : isDelegado && isUsuario
            ? 'Delegado y Usuario'
            : isDelegado
              ? 'Delegado'
              : 'Usuario vinculado',
      })
    }
  }

  const slugMail =
    targetName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.|\.$/g, '') || 'contacto'

  return {
    id: matchedUser?.id ?? `del-${normTarget}`,
    nombre: matchedUser?.nombre ?? targetName,
    correo: matchedUser?.correo ?? `${slugMail}@zonad-primax.co`,
    telefono: matchedUser?.telefono ?? '+57 310 555 0199',
    rol: isRepLegalOfAnyOp ? 'Representante Legal' : (matchedUser?.rol ?? 'Delegado de Razón Social'),
    estado: 'activo',
    vinculos,
  }
}

export function toggleOperadorStatus(store: OperadoresStore, operadorId: string): OperadoresStore {
  const op = store.operadores.find((o) => o.id === operadorId)
  if (!op || op.estado === 'eliminado') return store

  const deactivating = op.estado === 'activo'
  return {
    ...store,
    operadores: store.operadores.map((o) =>
      o.id === operadorId ? { ...o, estado: deactivating ? 'inactivo' : 'activo' } : o,
    ),
    razonesSociales: store.razonesSociales.map((r) => {
      if (r.operadorId !== operadorId || r.estado === 'eliminado') return r
      if (deactivating) {
        return r.estado === 'activo' ? { ...r, estado: 'inactivo', inactivoPorHerencia: true } : r
      }
      return r.inactivoPorHerencia ? { ...r, estado: 'activo', inactivoPorHerencia: false } : r
    }),
    estaciones: store.estaciones.map((e) => {
      if (e.operadorId !== operadorId || e.estado === 'eliminado') return e
      if (deactivating) {
        return e.estado === 'activo' ? { ...e, estado: 'inactivo', inactivoPorHerencia: true } : e
      }
      return e.inactivoPorHerencia ? { ...e, estado: 'activo', inactivoPorHerencia: false } : e
    }),
  }
}

export function toggleRazonSocialStatus(store: OperadoresStore, rsId: string): OperadoresStore {
  const rs = store.razonesSociales.find((r) => r.id === rsId)
  if (!rs || rs.estado === 'eliminado') return store
  const parentOp = store.operadores.find((o) => o.id === rs.operadorId)
  if (rs.estado === 'inactivo' && parentOp?.estado !== 'activo') return store

  const deactivating = rs.estado === 'activo'
  return {
    ...store,
    razonesSociales: store.razonesSociales.map((r) =>
      r.id === rsId ? { ...r, estado: deactivating ? 'inactivo' : 'activo', inactivoPorHerencia: false } : r,
    ),
    estaciones: store.estaciones.map((e) => {
      if (e.razonSocialId !== rsId || e.estado === 'eliminado') return e
      if (deactivating) {
        return e.estado === 'activo' ? { ...e, estado: 'inactivo', inactivoPorHerencia: true } : e
      }
      return e.inactivoPorHerencia ? { ...e, estado: 'activo', inactivoPorHerencia: false } : e
    }),
  }
}

export function toggleEdsStatus(store: OperadoresStore, edsId: string): { store: OperadoresStore; error?: string } {
  const eds = store.estaciones.find((e) => e.id === edsId)
  if (!eds || eds.estado === 'eliminado') return { store }

  if (eds.estado === 'inactivo') {
    const rs = store.razonesSociales.find((r) => r.id === eds.razonSocialId)
    const op = store.operadores.find((o) => o.id === eds.operadorId)
    if (op?.estado !== 'activo' || rs?.estado !== 'activo') {
      return {
        store,
        error: 'No puedes activar esta EDS mientras su Operador o Razón Social estén inactivos.',
      }
    }
  }

  const deactivating = eds.estado === 'activo'
  return {
    store: {
      ...store,
      estaciones: store.estaciones.map((e) =>
        e.id === edsId
          ? { ...e, estado: deactivating ? 'inactivo' : 'activo', inactivoPorHerencia: false }
          : e,
      ),
    },
  }
}

export function checkDeleteBlockReason(
  store: OperadoresStore,
  level: 'operador' | 'rs' | 'eds',
  id: string,
): string | null {
  if (level === 'operador') {
    const edsList = getVisibleEdsByOperador(store, id)
    const activeCampaigns = edsList.reduce((acc, e) => acc + e.campanasActivas, 0)
    if (activeCampaigns > 0) {
      return `Bloqueo activo: Este operador tiene ${activeCampaigns} campaña(s) en curso en sus EDS. Finalízalas o desvincula las estaciones antes de eliminar.`
    }
  }
  if (level === 'rs') {
    const edsList = getVisibleEdsByRs(store, id)
    const activeEds = edsList.filter((e) => e.estado === 'activo').length
    const activeCampaigns = edsList.reduce((acc, e) => acc + e.campanasActivas, 0)
    if (activeEds > 0 || activeCampaigns > 0) {
      return `Bloqueo activo: Esta Razón Social posee ${activeEds} EDS activa(s) y ${activeCampaigns} campaña(s) en curso. Reasigna o desactiva las EDS primero.`
    }
  }
  if (level === 'eds') {
    const eds = store.estaciones.find((e) => e.id === id)
    if (eds && eds.campanasActivas > 0) {
      return `Bloqueo activo: La estación tiene ${eds.campanasActivas} campaña(s) activa(s) en ejecución.`
    }
  }
  return null
}

export function softDeleteEntity(
  store: OperadoresStore,
  level: 'operador' | 'rs' | 'eds',
  id: string,
): OperadoresStore {
  if (level === 'operador') {
    const rsIds = new Set(getVisibleRsByOperador(store, id).map((r) => r.id))
    return {
      ...store,
      operadores: store.operadores.map((o) => (o.id === id ? { ...o, estado: 'eliminado' } : o)),
      razonesSociales: store.razonesSociales.map((r) => (r.operadorId === id ? { ...r, estado: 'eliminado' } : r)),
      estaciones: store.estaciones.map((e) => (e.operadorId === id ? { ...e, estado: 'eliminado' } : e)),
      usuarios: store.usuarios.map((u) => ({
        ...u,
        razonSocialIds: u.razonSocialIds.filter((rid) => !rsIds.has(rid)),
      })),
    }
  }
  if (level === 'rs') {
    return {
      ...store,
      razonesSociales: store.razonesSociales.map((r) => (r.id === id ? { ...r, estado: 'eliminado' } : r)),
      estaciones: store.estaciones.map((e) => (e.razonSocialId === id ? { ...e, estado: 'eliminado' } : e)),
      usuarios: store.usuarios.map((u) => ({
        ...u,
        razonSocialIds: u.razonSocialIds.filter((rid) => rid !== id),
      })),
    }
  }
  return {
    ...store,
    estaciones: store.estaciones.map((e) => (e.id === id ? { ...e, estado: 'eliminado' } : e)),
  }
}

export function getAllSearchablePeople(store: OperadoresStore): PersonProfile[] {
  const seen = new Set<string>()
  const profiles: PersonProfile[] = []

  const addPerson = (target: string | RelatedUser) => {
    const rawName = typeof target === 'string' ? target.trim() : target.nombre.trim()
    const key = normalizeSearchToken(rawName)
    if (!key || seen.has(key)) return
    seen.add(key)
    profiles.push(resolvePersonProfile(store, target))
  }

  for (const u of store.usuarios) {
    addPerson(u)
  }
  const visibleOps = getVisibleOperadores(store)
  const visibleOpIds = new Set(visibleOps.map((o) => o.id))
  for (const op of visibleOps) {
    for (const d of getDealersForOperador(op)) addPerson(d)
  }
  for (const rs of store.razonesSociales) {
    if (rs.estado !== 'eliminado' && visibleOpIds.has(rs.operadorId)) {
      for (const del of rs.delegados) addPerson(del)
    }
  }

  return profiles
}

export interface SearchResultsBundle {
  operadores: Operador[]
  razonesSociales: { rs: RazonSocial; operador?: Operador }[]
  estaciones: { eds: Eds; rs?: RazonSocial; operador?: Operador }[]
  usuarios: PersonProfile[]
}

export function searchGlobalEntities(store: OperadoresStore, rawQuery: string): SearchResultsBundle {
  const visibleOps = getVisibleOperadores(store)
  const opsById = new Map(visibleOps.map((o) => [o.id, o]))
  const visibleRs = store.razonesSociales.filter(
    (r) => r.estado !== 'eliminado' && (!r.operadorId || opsById.has(r.operadorId)),
  )
  const rsById = new Map(visibleRs.map((r) => [r.id, r]))
  const visibleEds = store.estaciones.filter(
    (e) => e.estado !== 'eliminado' && (!e.razonSocialId || rsById.has(e.razonSocialId)),
  )
  const allPeople = getAllSearchablePeople(store)

  const q = normalizeSearchToken(rawQuery)
  if (!q) {
    return {
      operadores: visibleOps,
      razonesSociales: visibleRs.map((rs) => ({ rs, operador: opsById.get(rs.operadorId) })),
      estaciones: visibleEds.map((eds) => ({
        eds,
        rs: rsById.get(eds.razonSocialId),
        operador: opsById.get(eds.operadorId),
      })),
      usuarios: allPeople,
    }
  }

  return {
    operadores: visibleOps.filter(
      (o) =>
        normalizeSearchToken(o.nombre).includes(q) ||
        getDealersForOperador(o).some((d) => normalizeSearchToken(d).includes(q)),
    ),
    razonesSociales: visibleRs
      .filter(
        (r) =>
          normalizeSearchToken(r.nombre).includes(q) ||
          normalizeSearchToken(r.nit).includes(q) ||
          normalizeSearchToken(r.ciudad).includes(q) ||
          normalizeSearchToken(r.departamento).includes(q),
      )
      .map((rs) => ({ rs, operador: opsById.get(rs.operadorId) })),
    estaciones: visibleEds
      .filter(
        (e) =>
          normalizeSearchToken(e.nombre).includes(q) ||
          normalizeSearchToken(e.pbl).includes(q) ||
          normalizeSearchToken(e.ciudad).includes(q) ||
          normalizeSearchToken(e.direccion).includes(q),
      )
      .map((eds) => ({ eds, rs: rsById.get(eds.razonSocialId), operador: opsById.get(eds.operadorId) })),
    usuarios: allPeople.filter(
      (p) =>
        normalizeSearchToken(p.nombre).includes(q) ||
        normalizeSearchToken(p.correo).includes(q) ||
        normalizeSearchToken(p.telefono).includes(q) ||
        normalizeSearchToken(p.rol).includes(q),
    ),
  }
}

export function runDomainSelfChecks(): void {
  const uniqueOp1 = getUniqueUsersForOperador(INITIAL_STORE, 'op-1')
  console.assert(uniqueOp1.length === 6, 'Usuarios únicos de op-1 debe ser 6 sin duplicar usuarios compartidos')

  const afterDeactivate = toggleOperadorStatus(INITIAL_STORE, 'op-1')
  const afterReactivate = toggleOperadorStatus(afterDeactivate, 'op-1')
  const manualInactiveEds = afterReactivate.estaciones.find((e) => e.id === 'eds-2')
  const activeEds = afterReactivate.estaciones.find((e) => e.id === 'eds-1')
  console.assert(manualInactiveEds?.estado === 'inactivo', 'eds-2 inactiva manual debe mantenerse inactiva tras activar operador')
  console.assert(activeEds?.estado === 'activo', 'eds-1 heredada debe volver a activa tras activar operador')

  console.assert(compareByType('Alfa', 'Beta', 'asc', 'text') < 0, 'Orden alfabético ascendente válido')
  console.assert(compareByType(10, 2, 'desc', 'number') < 0, 'Orden numérico mayor a menor válido')

  const hitNit = searchGlobalEntities(INITIAL_STORE, '9004128891')
  console.assert(hitNit.razonesSociales.length === 1, 'Búsqueda global normalizada por NIT válida')
  const hitPbl = searchGlobalEntities(INITIAL_STORE, '10201')
  console.assert(hitPbl.estaciones.length === 1, 'Búsqueda global normalizada por PBL válida')
  const hitUser = searchGlobalEntities(INITIAL_STORE, 'Director Financiero')
  console.assert(hitUser.usuarios.length === 1 && hitUser.usuarios[0].nombre === 'Camilo Vélez Faria', 'Búsqueda global de usuarios por rol/nombre válida')
}
