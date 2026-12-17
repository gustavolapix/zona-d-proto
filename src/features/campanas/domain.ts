import cuadernosBanner from '../../assets/cuadernos-calendarios-banner.jpg'
import cuadernosFull from '../../assets/cuadernos-calendarios-full.jpg'
import prodCuaderno1 from '../../assets/prod-cuaderno-1.jpg'
import prodCuaderno2 from '../../assets/prod-cuaderno-2.jpg'
import prodMesa1 from '../../assets/prod-mesa-1.jpg'
import prodMesa2 from '../../assets/prod-mesa-2.jpg'
import prodPared1 from '../../assets/prod-pared-1.jpg'
import prodPared2 from '../../assets/prod-pared-2.jpg'
import { normalizeSearchToken } from '../operadores/domain'

export type SubmoduloId = 'promociones' | 'tienda' | 'suscripciones'
export type CampanaTipo = 'campana' | 'programa'
export type CampanaStatus = 'activo' | 'inactivo' | 'eliminado'
export type ProductStatus = 'activo' | 'inactivo' | 'borrador'
export type OrderStatus =
  | 'Pendiente'
  | 'En Proceso'
  | 'Pendiente por pago'
  | 'Pago Confirmado'
  | 'En distribución'
  | 'Entregadas'
  | 'Canceladas'

export interface PromoDailyPoint {
  fecha: string
  label: string
  area: string
  grupoEstaciones: string
  razonSocialId: string
  tmLider: string
  origen: 'Website' | 'App Primax' | 'QR Estación' | 'WhatsApp'
  medio: 'Orgánico' | 'Paid Social' | 'POP EDS' | 'SMS / Email'
  usuariosActual: number
  usuariosAnterior: number
  nuevosUsuarios: number
  antiguosUsuarios: number
  usuariosSinCodigos: number
  codigosEntregados: number
  canjesActual: number
  canjesAnterior: number
  metodoCanje: 'QR en Isla' | 'App Primax Go' | 'Código Web' | 'POS Listo!'
}

export interface StoreDailyPoint {
  fecha: string
  label: string
  ciudad: string
  ventasActual: number
  ventasAnterior: number
  ordenesActual: number
  ordenesAnterior: number
}

export interface AttributionRow {
  id: string
  campanaWave: string
  origen: string
  medio: string
  canal: string
  registros: number
  conCanje: number
  canjes: number
}

export interface TopPromoUser {
  id: string
  nombre: string
  documento: string
  edsAsociada: string
  area: string
  grupoEstaciones: string
  razonSocialId: string
  tm: string
  origen: string
  medio: string
  codigos: number
}

export interface ProductImage {
  id: string
  url: string
  nombre: string
}

export interface StoreProduct {
  id: string
  sku: string
  nombre: string
  descripcion: string
  precio: number
  stock: number
  estado: ProductStatus
  destacado: boolean
  acentoColor: string
  imagenUrl?: string
  imagenes?: ProductImage[]
  imagenDestacadaId?: string
  caracteristicas?: string[]
  variantGroupId?: string
  variantLabel?: 'Personalizado' | 'Sin personalizar'
  bannerHotspot?: {
    left: string
    top: string
    label: string
  }
}

export interface StoreShippingOption {
  id: string
  zona: string
  ciudad: string
  costo: number
  tiempoEstimado: string
  estado: 'activo' | 'inactivo'
}

export interface StoreOrderItem {
  productId: string
  nombre: string
  precioUnitario: number
  cantidad: number
}

export interface OrderComment {
  id: string
  fecha: string
  hora: string
  autor: string
  texto: string
}

export interface OrderStatusHistoryItem {
  id: string
  fecha: string
  hora: string
  autor: string
  estado: OrderStatus
  nota: string
}

export interface StoreOrder {
  id: string
  codigo: string
  fecha: string
  estado: OrderStatus
  edsNombre: string
  edsPbl: string
  estacionesCount: number
  nombreCompleto: string
  razonSocial: string
  nit: string
  correo: string
  celular: string
  departamento: string
  ciudad: string
  direccion: string
  envioCorreo?: string
  envioCelular?: string
  envioDepartamento: string
  envioCiudad: string
  envioDireccion: string
  observaciones: string
  shippingId: string
  items: StoreOrderItem[]
  subtotal: number
  impuestos: number
  costoEnvio: number
  total: number
  comentarios?: OrderComment[]
  historialEstados?: OrderStatusHistoryItem[]
}

export type SubscriptionEmbedMode = 'widget' | 'url' | 'html'

export type LandingBuildMode = 'visual' | 'native'
export type LandingSectionType = 'hero' | 'kpis' | 'benefits' | 'steps' | 'cta' | 'custom'
export type LandingElementType = 'heading' | 'text' | 'image' | 'box' | 'button'

export interface LandingCanvasElement {
  id: string
  type: LandingElementType
  content: string
  imageUrl?: string
  bgColor?: string
  textColor?: string
  fontSize?: number
  fontWeight?: '400' | '600' | '700' | '800'
  textAlign?: 'left' | 'center' | 'right'
  borderRadius?: number
  padding?: number
  height?: number
  borderColor?: string
}

export interface LandingSectionBlock {
  id: string
  type: LandingSectionType
  title: string
  subtitle: string
  accent: string
  bgColor?: string
  visible: boolean
  elements?: LandingCanvasElement[]
}

export interface LandingBuilderConfig {
  mode: LandingBuildMode
  status: 'borrador' | 'publicada'
  sections: LandingSectionBlock[]
  nativeFileName?: string
  nativeHtml?: string
  updatedAt: string
}

export interface SubscriptionLandingConfig {
  titulo: string
  subtitulo: string
  beneficios: string[]
  embedMode: SubscriptionEmbedMode
  embedUrl: string
  embedHtml: string
  embedHeight: number
  ctaInscripcionLabel: string
  requiereSuscripcionPrevia: boolean
}

export interface SubscriptionEnrollmentRecord {
  id: string
  operadorNombre: string
  razonSocialNombre: string
  nit: string
  usuarioNombre: string
  correo: string
  area: string
  estacionesCount: number
  fechaSuscripcion: string
  origen: 'Sistema embebido' | 'Portal Zona D'
  estado: 'Inscrito' | 'Pendiente EDS'
}

export interface CampanaEntity {
  id: string
  tipo: CampanaTipo
  nombre: string
  descripcion: string
  fechaInicio: string
  fechaFin: string
  areaCobertura: string
  estado: CampanaStatus
  destacada: boolean
  imagenDesktopUrl?: string
  imagenMobileUrl?: string
  bannerDestacadoUrl?: string
  submodulos: SubmoduloId[]
  estacionesInscritasIds: string[]
  metaCodigos: number
  edsConCanjesBase: number
  edsActivasRatio: number
  promoSeries: PromoDailyPoint[]
  storeSeries: StoreDailyPoint[]
  atribuciones: AttributionRow[]
  topUsuarios: TopPromoUser[]
  productos: StoreProduct[]
  envios: StoreShippingOption[]
  ordenes: StoreOrder[]
  suscripcionLanding?: SubscriptionLandingConfig
  suscripcionesRegistros?: SubscriptionEnrollmentRecord[]
  landingBuilder?: LandingBuilderConfig
}

export const GRUPOS_ESTACIONES_CATALOG = ['Urbano', 'Corredor Vial', 'Flotas Pesadas']
export const ORIGENES_PROMO_CATALOG = ['Website', 'App Primax', 'QR Estación', 'WhatsApp'] as const
export const MEDIOS_PROMO_CATALOG = ['Orgánico', 'Paid Social', 'POP EDS', 'SMS / Email'] as const
export const ORDER_STATUS_CATALOG: OrderStatus[] = [
  'Pendiente',
  'En Proceso',
  'Pendiente por pago',
  'Pago Confirmado',
  'En distribución',
  'Entregadas',
  'Canceladas',
]

export const ORDER_STATUS_STYLE: Record<OrderStatus, { bg: string; color: string }> = {
  Pendiente: { bg: '#E4E4E7', color: '#52525B' },
  'En Proceso': { bg: '#EEF6FF', color: '#2563EB' },
  'Pendiente por pago': { bg: '#FEF4E0', color: '#C26B13' },
  'Pago Confirmado': { bg: '#EDFBF9', color: '#0D9488' },
  'En distribución': { bg: '#F4E7FF', color: '#7B3CB4' },
  Entregadas: { bg: '#DCFCE7', color: '#16A34A' },
  Canceladas: { bg: '#FEE2E2', color: '#DC2626' },
}

function formatIsoToSlashDate(iso: string): string {
  const parts = iso.split('-')
  if (parts.length !== 3) return iso
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export function getInitialOrderComments(order: StoreOrder): OrderComment[] {
  if (order.comentarios && order.comentarios.length > 0) return order.comentarios
  const slashDate = formatIsoToSlashDate(order.fecha)
  return [
    {
      id: `cmt-${order.id}-1`,
      fecha: slashDate,
      hora: '09:00 PM',
      autor: 'Juan Requena',
      texto: `Validación comercial completada para ${order.edsNombre} (${order.edsPbl}). Datos de facturación y cupo verificados sin novedades.`,
    },
    {
      id: `cmt-${order.id}-2`,
      fecha: slashDate,
      hora: '04:30 PM',
      autor: 'Camila Restrepo',
      texto: `Orden alistada en centro de distribución para despacho a ${order.envioCiudad}. ${order.observaciones || 'Entrega estándar en estación.'}`,
    },
    {
      id: `cmt-${order.id}-3`,
      fecha: slashDate,
      hora: '10:15 AM',
      autor: 'Sistema Zona D',
      texto: `Pedido ${order.codigo} registrado exitosamente a nombre de ${order.nombreCompleto}.`,
    },
  ]
}

export function getInitialOrderStatusHistory(order: StoreOrder): OrderStatusHistoryItem[] {
  if (order.historialEstados && order.historialEstados.length > 0) return order.historialEstados
  const slashDate = formatIsoToSlashDate(order.fecha)
  const base: OrderStatusHistoryItem[] = [
    {
      id: `sth-${order.id}-1`,
      fecha: slashDate,
      hora: '09:00 AM',
      autor: 'Sistema Zona D',
      estado: 'Pendiente',
      nota: 'Creación inicial del pedido en plataforma.',
    },
  ]
  if (order.estado !== 'Pendiente') {
    base.unshift({
      id: `sth-${order.id}-2`,
      fecha: slashDate,
      hora: '05:45 PM',
      autor: 'Juan Requena',
      estado: order.estado,
      nota: `Actualización operativa de estado a ${order.estado}.`,
    })
  }
  return base
}

export function formatCop(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-CO')}`
}

const CIUDADES_PRINCIPALES_TOKENS = new Set([
  'bogota',
  'medellin',
  'cali',
  'barranquilla',
  'bucaramanga',
])

export function resolveAutomaticShipping(
  envios: StoreShippingOption[],
  params: {
    departamento: string
    ciudad: string
    direccion?: string
    usarDireccionDiferente: boolean
  },
): { costo: number; shippingId: string; ready: boolean; etiquetaDestino: string } {
  const dep = params.departamento.trim()
  const city = params.ciudad.trim()
  const addr = (params.direccion ?? '').trim()

  const ready = params.usarDireccionDiferente
    ? Boolean(dep && city)
    : Boolean(dep && city && addr)

  if (!ready) {
    return { costo: 0, shippingId: '', ready: false, etiquetaDestino: '' }
  }

  const active = envios.filter((e) => e.estado === 'activo')
  const normCity = normalizeSearchToken(city)
  const normDep = normalizeSearchToken(dep)

  const directCityPaid = active.find(
    (e) => e.costo > 0 && normalizeSearchToken(e.ciudad) === normCity,
  )
  const zoneMatchPaid = active.find(
    (e) =>
      e.costo > 0 &&
      (normalizeSearchToken(e.zona).includes(normCity) ||
        normalizeSearchToken(e.zona).includes(normDep)),
  )
  const isPrincipal = CIUDADES_PRINCIPALES_TOKENS.has(normCity)
  const tierFallback = isPrincipal
    ? active.find((e) => e.costo > 0 && normalizeSearchToken(e.zona).includes('principal')) ??
      active[0]
    : active.find((e) => e.costo > 0 && !normalizeSearchToken(e.zona).includes('principal')) ??
      active[0]

  const matched = directCityPaid ?? zoneMatchPaid ?? tierFallback
  let baseCost = matched ? matched.costo : isPrincipal ? 18500 : 24900

  if (!params.usarDireccionDiferente && /\b(km|kilometro|vereda|variante)\b/i.test(addr)) {
    baseCost += 4500
  }

  return {
    costo: baseCost,
    shippingId: matched?.id ?? '',
    ready: true,
    etiquetaDestino: `${city}, ${dep}`,
  }
}

export function computeOrderTotals(
  items: StoreOrderItem[],
  costoEnvio: number,
): { subtotal: number; impuestos: number; costoEnvio: number; total: number } {
  const subtotal = items.reduce((acc, it) => acc + it.precioUnitario * it.cantidad, 0)
  const impuestos = Math.round(subtotal * 0.19)
  const safeEnvio = items.length > 0 ? Math.max(0, costoEnvio) : 0
  return { subtotal, impuestos, costoEnvio: safeEnvio, total: subtotal + impuestos + safeEnvio }
}

export function getFeaturedProductImageUrl(
  prod: StoreProduct | undefined,
  fallbackUrl: string,
): string {
  if (!prod) return fallbackUrl
  if (prod.imagenes && prod.imagenes.length > 0) {
    const featured = prod.imagenes.find((img) => img.id === prod.imagenDestacadaId)
    return featured?.url || prod.imagenes[0].url || prod.imagenUrl || fallbackUrl
  }
  return prod.imagenUrl || fallbackUrl
}

export function checkProductDeleteBlock(orders: StoreOrder[], productId: string): string | null {
  const linked = orders.filter(
    (o) => o.estado !== 'Canceladas' && o.items.some((it) => it.productId === productId),
  )
  if (linked.length > 0) {
    return `Bloqueo activo: Este producto está asociado a ${linked.length} orden(es) vigente(s). Cancela o elimina las órdenes primero.`
  }
  return null
}

const BASE_PROMO_SERIES: PromoDailyPoint[] = [
  {
    fecha: '2026-12-01',
    label: '01 Dic',
    area: 'Zona Centro',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-1',
    tmLider: 'Natalia Gómez',
    origen: 'QR Estación',
    medio: 'POP EDS',
    usuariosActual: 420,
    usuariosAnterior: 310,
    nuevosUsuarios: 290,
    antiguosUsuarios: 130,
    usuariosSinCodigos: 45,
    codigosEntregados: 680,
    canjesActual: 510,
    canjesAnterior: 390,
    metodoCanje: 'QR en Isla',
  },
  {
    fecha: '2026-12-03',
    label: '03 Dic',
    area: 'Zona Antioquia',
    grupoEstaciones: 'Corredor Vial',
    razonSocialId: 'rs-3',
    tmLider: 'Carlos Eduardo Pérez',
    origen: 'App Primax',
    medio: 'Paid Social',
    usuariosActual: 515,
    usuariosAnterior: 360,
    nuevosUsuarios: 340,
    antiguosUsuarios: 175,
    usuariosSinCodigos: 52,
    codigosEntregados: 810,
    canjesActual: 640,
    canjesAnterior: 430,
    metodoCanje: 'App Primax Go',
  },
  {
    fecha: '2026-12-05',
    label: '05 Dic',
    area: 'Zona Centro',
    grupoEstaciones: 'Flotas Pesadas',
    razonSocialId: 'rs-2',
    tmLider: 'Natalia Gómez',
    origen: 'Website',
    medio: 'Orgánico',
    usuariosActual: 470,
    usuariosAnterior: 395,
    nuevosUsuarios: 260,
    antiguosUsuarios: 210,
    usuariosSinCodigos: 38,
    codigosEntregados: 740,
    canjesActual: 590,
    canjesAnterior: 460,
    metodoCanje: 'Código Web',
  },
  {
    fecha: '2026-12-07',
    label: '07 Dic',
    area: 'Zona Norte',
    grupoEstaciones: 'Flotas Pesadas',
    razonSocialId: 'rs-9',
    tmLider: 'Natalia Gómez',
    origen: 'WhatsApp',
    medio: 'SMS / Email',
    usuariosActual: 590,
    usuariosAnterior: 410,
    nuevosUsuarios: 390,
    antiguosUsuarios: 200,
    usuariosSinCodigos: 61,
    codigosEntregados: 920,
    canjesActual: 760,
    canjesAnterior: 495,
    metodoCanje: 'POS Listo!',
  },
  {
    fecha: '2026-12-10',
    label: '10 Dic',
    area: 'Zona Antioquia',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-5',
    tmLider: 'Carlos Eduardo Pérez',
    origen: 'QR Estación',
    medio: 'POP EDS',
    usuariosActual: 680,
    usuariosAnterior: 470,
    nuevosUsuarios: 455,
    antiguosUsuarios: 225,
    usuariosSinCodigos: 49,
    codigosEntregados: 1120,
    canjesActual: 915,
    canjesAnterior: 580,
    metodoCanje: 'QR en Isla',
  },
  {
    fecha: '2026-12-12',
    label: '12 Dic',
    area: 'Zona Occidente',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-8',
    tmLider: 'Diana Patricia Ríos',
    origen: 'App Primax',
    medio: 'Paid Social',
    usuariosActual: 735,
    usuariosAnterior: 520,
    nuevosUsuarios: 490,
    antiguosUsuarios: 245,
    usuariosSinCodigos: 55,
    codigosEntregados: 1240,
    canjesActual: 1030,
    canjesAnterior: 640,
    metodoCanje: 'App Primax Go',
  },
]

const BASE_STORE_SERIES: StoreDailyPoint[] = [
  {
    fecha: '2026-12-01',
    label: '01 Dic',
    ciudad: 'Bogotá',
    ventasActual: 1850000,
    ventasAnterior: 1320000,
    ordenesActual: 14,
    ordenesAnterior: 10,
  },
  {
    fecha: '2026-12-03',
    label: '03 Dic',
    ciudad: 'Medellín',
    ventasActual: 2420000,
    ventasAnterior: 1790000,
    ordenesActual: 19,
    ordenesAnterior: 14,
  },
  {
    fecha: '2026-12-05',
    label: '05 Dic',
    ciudad: 'La Ceja',
    ventasActual: 2180000,
    ventasAnterior: 1910000,
    ordenesActual: 17,
    ordenesAnterior: 15,
  },
  {
    fecha: '2026-12-07',
    label: '07 Dic',
    ciudad: 'Barranquilla',
    ventasActual: 2940000,
    ventasAnterior: 2050000,
    ordenesActual: 24,
    ordenesAnterior: 16,
  },
]

const BASE_ATTRIBUTIONS: AttributionRow[] = [
  {
    id: 'atr-1',
    campanaWave: 'Ola Principal Q4',
    origen: 'QR Estación',
    medio: 'POP EDS',
    canal: 'Material POP Isla / Totem QR',
    registros: 1420,
    conCanje: 1190,
    canjes: 2480,
  },
  {
    id: 'atr-2',
    campanaWave: 'Ola Principal Q4',
    origen: 'App Primax',
    medio: 'Paid Social',
    canal: 'Meta & TikTok Ads -> App',
    registros: 1250,
    conCanje: 980,
    canjes: 1670,
  },
  {
    id: 'atr-3',
    campanaWave: 'Bonus Fin de Semana',
    origen: 'Website',
    medio: 'Orgánico',
    canal: 'Portal Web Primax / SEO',
    registros: 740,
    conCanje: 530,
    canjes: 890,
  },
  {
    id: 'atr-4',
    campanaWave: 'Bonus Fin de Semana',
    origen: 'WhatsApp',
    medio: 'SMS / Email',
    canal: 'CRM Base Fidelizada',
    registros: 610,
    conCanje: 505,
    canjes: 1140,
  },
]

const BASE_TOP_USERS: TopPromoUser[] = [
  {
    id: 'tu-1',
    nombre: 'Andrés Felipe Morales',
    documento: 'CC 1.020.448.912',
    edsAsociada: 'Primax Envigado',
    area: 'Zona Centro',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-1',
    tm: 'Natalia Gómez',
    origen: 'QR Estación',
    medio: 'POP EDS',
    codigos: 48,
  },
  {
    id: 'tu-2',
    nombre: 'Claudia Patricia Restrepo',
    documento: 'CC 43.889.102',
    edsAsociada: 'Districar LM',
    area: 'Zona Antioquia',
    grupoEstaciones: 'Corredor Vial',
    razonSocialId: 'rs-5',
    tm: 'Carlos Eduardo Pérez',
    origen: 'App Primax',
    medio: 'Paid Social',
    codigos: 41,
  },
  {
    id: 'tu-3',
    nombre: 'Transportes del Norte SAS',
    documento: 'NIT 900.512.330-1',
    edsAsociada: 'PRIMAX VÍA 40',
    area: 'Zona Norte',
    grupoEstaciones: 'Flotas Pesadas',
    razonSocialId: 'rs-9',
    tm: 'Natalia Gómez',
    origen: 'Website',
    medio: 'Orgánico',
    codigos: 37,
  },
  {
    id: 'tu-4',
    nombre: 'Julián Esteban Ríos',
    documento: 'CC 1.037.615.220',
    edsAsociada: 'EDS ENEBA',
    area: 'Zona Antioquia',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-3',
    tm: 'Carlos Eduardo Pérez',
    origen: 'QR Estación',
    medio: 'POP EDS',
    codigos: 33,
  },
  {
    id: 'tu-5',
    nombre: 'Sandra Milena Vargas',
    documento: 'CC 52.774.319',
    edsAsociada: 'Estación Sabana Norte',
    area: 'Zona Occidente',
    grupoEstaciones: 'Urbano',
    razonSocialId: 'rs-8',
    tm: 'Diana Patricia Ríos',
    origen: 'WhatsApp',
    medio: 'SMS / Email',
    codigos: 29,
  },
]

const BASE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-1',
    sku: 'PRX-SAB-01',
    nombre: 'Caja Cuadernos Sabores de Carretera 2027 · Sin personalizar (x24)',
    descripcion:
      'Edición institucional estándar argollada Sabores de Carretera con fotografía colombiana lista para entrega inmediata.',
    precio: 180000,
    stock: 85,
    estado: 'activo',
    destacado: true,
    acentoColor: '#FF6900',
    imagenUrl: prodCuaderno1,
    imagenDestacadaId: 'img-cuad-1',
    imagenes: [
      { id: 'img-cuad-1', url: prodCuaderno1, nombre: 'Portada Cuaderno Sabores de Carretera' },
      { id: 'img-cuad-2', url: prodCuaderno2, nombre: 'Detalle argollado y portada' },
      { id: 'img-cuad-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Edición institucional sin personalizar',
      'Presentación: Caja institucional por 24 unidades',
      'Encuadernación argollada metálica doble O de alta resistencia',
      'Tapa dura plastificada mate con reserva UV Sabores de Carretera',
      '100 hojas interiores cuadriculadas y rayadas en papel bond de 75 g',
    ],
    variantGroupId: 'grp-cuaderno',
    variantLabel: 'Sin personalizar',
    bannerHotspot: { left: '19%', top: '61.5%', label: 'Cuaderno' },
  },
  {
    id: 'prod-1-pers',
    sku: 'PRX-SAB-01P',
    nombre: 'Caja Cuadernos Sabores de Carretera 2027 · Personalizado (x24)',
    descripcion:
      'Edición personalizada con el nombre, dirección y datos de contacto de tu Estación de Servicio impresos en portada y guarda interior.',
    precio: 216000,
    stock: 60,
    estado: 'activo',
    destacado: false,
    acentoColor: '#FF6900',
    imagenUrl: prodCuaderno1,
    imagenDestacadaId: 'img-cuadp-1',
    imagenes: [
      { id: 'img-cuadp-1', url: prodCuaderno1, nombre: 'Portada Cuaderno Personalizado EDS' },
      { id: 'img-cuadp-2', url: prodCuaderno2, nombre: 'Área de marcación personalizada' },
      { id: 'img-cuadp-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Personalizado con nombre, logo/razón social y datos de la EDS',
      'Presentación: Caja institucional por 24 unidades',
      'Encuadernación argollada metálica doble O de alta resistencia',
      'Guarda interior impresa a medida para clientes corporativos y flotas',
      '100 hojas interiores cuadriculadas y rayadas en papel bond de 75 g',
    ],
    variantGroupId: 'grp-cuaderno',
    variantLabel: 'Personalizado',
  },
  {
    id: 'prod-2',
    sku: 'PRX-SAB-02',
    nombre: 'Caja Calendarios de Mesa Sabores de Carretera 2027 · Sin personalizar (x50)',
    descripcion:
      'Calendario ejecutivo de escritorio edición institucional estándar con base triangular rígida naranja Primax y 12 láminas ilustradas.',
    precio: 145000,
    stock: 62,
    estado: 'activo',
    destacado: false,
    acentoColor: '#1E22AA',
    imagenUrl: prodMesa1,
    imagenDestacadaId: 'img-mesa-1',
    imagenes: [
      { id: 'img-mesa-1', url: prodMesa1, nombre: 'Vista frontal calendario de mesa' },
      { id: 'img-mesa-2', url: prodMesa2, nombre: 'Detalle lámina y argollado superior' },
      { id: 'img-mesa-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Edición institucional sin personalizar',
      'Presentación: Caja corporativa por 50 unidades',
      'Base caballete plegable en cartón rígido forrado color naranja Primax',
      'Argollado superior continuo para giro completo de 360°',
      '12 meses con festivos de Colombia, número de semana y notas rápidas',
    ],
    variantGroupId: 'grp-mesa',
    variantLabel: 'Sin personalizar',
    bannerHotspot: { left: '47%', top: '60.5%', label: 'Calendario de mesa' },
  },
  {
    id: 'prod-2-pers',
    sku: 'PRX-SAB-02P',
    nombre: 'Caja Calendarios de Mesa Sabores de Carretera 2027 · Personalizado (x50)',
    descripcion:
      'Calendario de escritorio con impresión personalizada del nombre de la EDS, teléfono y ubicación visible de forma permanente en la base del caballete.',
    precio: 178000,
    stock: 48,
    estado: 'activo',
    destacado: false,
    acentoColor: '#1E22AA',
    imagenUrl: prodMesa1,
    imagenDestacadaId: 'img-mesap-1',
    imagenes: [
      { id: 'img-mesap-1', url: prodMesa1, nombre: 'Calendario de mesa personalizado EDS' },
      { id: 'img-mesap-2', url: prodMesa2, nombre: 'Detalle franja personalizada en caballete' },
      { id: 'img-mesap-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Personalizado en base del caballete con datos de la EDS',
      'Presentación: Caja corporativa por 50 unidades',
      'Visibilidad permanente de tu estación los 12 meses del año',
      'Argollado superior continuo para giro completo de 360°',
      'Impresión full color en propalcote de 240 g',
    ],
    variantGroupId: 'grp-mesa',
    variantLabel: 'Personalizado',
  },
  {
    id: 'prod-3',
    sku: 'PRX-SAB-03',
    nombre: 'Caja Calendarios de Pared Sabores de Carretera 2027 · Sin personalizar (x50)',
    descripcion:
      'Calendario mural edición institucional estándar de alta visibilidad para oficinas, islas y puntos de atención en EDS.',
    precio: 210000,
    stock: 34,
    estado: 'activo',
    destacado: false,
    acentoColor: '#16A34A',
    imagenUrl: prodPared1,
    imagenDestacadaId: 'img-pared-1',
    imagenes: [
      { id: 'img-pared-1', url: prodPared1, nombre: 'Formato mural calendario de pared' },
      { id: 'img-pared-2', url: prodPared2, nombre: 'Detalle ilustración Sabores de Carretera' },
      { id: 'img-pared-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Edición institucional sin personalizar',
      'Presentación: Caja institucional por 50 unidades',
      'Formato mural de gran lectura con perforación superior centrada',
      'Papel propalcote brillante de 200 g con barniz protector',
      'Grilla mensual amplia con festivos nacionales y fases lunares',
    ],
    variantGroupId: 'grp-pared',
    variantLabel: 'Sin personalizar',
    bannerHotspot: { left: '79.3%', top: '55.5%', label: 'Calendario de pared' },
  },
  {
    id: 'prod-3-pers',
    sku: 'PRX-SAB-03P',
    nombre: 'Caja Calendarios de Pared Sabores de Carretera 2027 · Personalizado (x50)',
    descripcion:
      'Calendario mural personalizado con faldón inferior impreso con el nombre de la EDS, dirección, líneas de atención y servicios.',
    precio: 248000,
    stock: 28,
    estado: 'activo',
    destacado: false,
    acentoColor: '#16A34A',
    imagenUrl: prodPared1,
    imagenDestacadaId: 'img-paredp-1',
    imagenes: [
      { id: 'img-paredp-1', url: prodPared1, nombre: 'Calendario de pared personalizado EDS' },
      { id: 'img-paredp-2', url: prodPared2, nombre: 'Detalle faldón publicitario EDS' },
      { id: 'img-paredp-3', url: cuadernosFull, nombre: 'Colección Sabores de Carretera 2027' },
    ],
    caracteristicas: [
      'Modalidad: Personalizado con faldón publicitario exclusivo de la EDS',
      'Presentación: Caja institucional por 50 unidades',
      'Formato mural de gran lectura con perforación superior centrada',
      'Papel propalcote brillante de 200 g con barniz protector',
      'Ideal para fidelización de clientes corporativos, talleres y transportadores',
    ],
    variantGroupId: 'grp-pared',
    variantLabel: 'Personalizado',
  },
  {
    id: 'prod-4',
    sku: 'PRX-ACC-04',
    nombre: 'Exhibidor Acrílico Mostrador Listo!',
    descripcion: 'Display POP para exhibición de cuadernos y calendarios en isla o tienda.',
    precio: 95000,
    stock: 8,
    estado: 'inactivo',
    destacado: false,
    acentoColor: '#71717A',
  },
  {
    id: 'prod-5',
    sku: 'PRX-DRF-05',
    nombre: 'Agenda Ejecutiva Dealers VIP 2027',
    descripcion: 'Borrador de preventa en cuero ecológico con separadores mensuales Primax.',
    precio: 120000,
    stock: 0,
    estado: 'borrador',
    destacado: false,
    acentoColor: '#A1A1AA',
  },
]

const BASE_SHIPPING: StoreShippingOption[] = [
  {
    id: 'env-1',
    zona: 'Ciudades Principales (Bogotá, Medellín, Cali, Barranquilla)',
    ciudad: 'Medellín',
    costo: 18500,
    tiempoEstimado: '1 a 2 días hábiles',
    estado: 'activo',
  },
  {
    id: 'env-2',
    zona: 'Municipios Intermedios y Oriente Antioqueño',
    ciudad: 'Rionegro',
    costo: 24900,
    tiempoEstimado: '2 a 4 días hábiles',
    estado: 'activo',
  },
  {
    id: 'env-3',
    zona: 'Recogida Directa Centro Logístico Primax',
    ciudad: 'Bogotá',
    costo: 0,
    tiempoEstimado: 'Mismo día (2 horas)',
    estado: 'activo',
  },
]

const BASE_ORDERS: StoreOrder[] = [
  {
    id: 'ord-1',
    codigo: '#28-12',
    fecha: '2026-12-01',
    estado: 'Entregadas',
    edsNombre: 'TERCER PUENTE',
    edsPbl: 'PBL 110084',
    estacionesCount: 1,
    nombreCompleto: 'DIANA AVILA',
    razonSocial: 'Districar SAS',
    nit: '800006079',
    correo: 'diana.avila@districar.co',
    celular: '3104558890',
    departamento: 'Bogotá D.C.',
    ciudad: 'Bogotá',
    direccion: 'Av. Calle 13 # 68D-15',
    envioDepartamento: 'Bogotá D.C.',
    envioCiudad: 'Bogotá',
    envioDireccion: 'Av. Calle 13 # 68D-15',
    observaciones: 'Entregar en administración de la estación.',
    shippingId: 'env-1',
    items: [
      {
        productId: 'prod-1',
        nombre: 'Caja Cuadernos Sabores de Colombia 2026 (x24)',
        precioUnitario: 180000,
        cantidad: 8,
      },
    ],
    subtotal: 1440000,
    impuestos: 273600,
    costoEnvio: 18500,
    total: 1732100,
  },
  {
    id: 'ord-2',
    codigo: '#29-12',
    fecha: '2026-12-03',
    estado: 'Pago Confirmado',
    edsNombre: 'PRIMAX ENVIGADO',
    edsPbl: 'PBL 10201',
    estacionesCount: 2,
    nombreCompleto: 'MARIANA RAMIREZ',
    razonSocial: 'Grupo Automotriz del Oriente',
    nit: '900412889',
    correo: 'm.ramirez@grupoao.co',
    celular: '3104128890',
    departamento: 'Antioquia',
    ciudad: 'Medellín',
    direccion: 'Cra. 43A # 25 Sur-15',
    envioDepartamento: 'Antioquia',
    envioCiudad: 'Medellín',
    envioDireccion: 'Cra. 43A # 25 Sur-15',
    observaciones: 'Distribuir entre EDS Envigado y EDS Eneba.',
    shippingId: 'env-1',
    items: [
      {
        productId: 'prod-1',
        nombre: 'Caja Cuadernos Sabores de Colombia 2026 (x24)',
        precioUnitario: 180000,
        cantidad: 5,
      },
      {
        productId: 'prod-2',
        nombre: 'Caja Calendarios de Escritorio 2026 (x50)',
        precioUnitario: 145000,
        cantidad: 4,
      },
    ],
    subtotal: 1480000,
    impuestos: 281200,
    costoEnvio: 18500,
    total: 1779700,
  },
  {
    id: 'ord-3',
    codigo: '#30-12',
    fecha: '2026-12-05',
    estado: 'En distribución',
    edsNombre: 'DISTRICAR LM',
    edsPbl: 'PBL 10452',
    estacionesCount: 1,
    nombreCompleto: 'LUIS MARIO GOMEZ',
    razonSocial: 'Districar LM',
    nit: '900778120',
    correo: 'lm.gomez@districarlm.co',
    celular: '3116094412',
    departamento: 'Antioquia',
    ciudad: 'La Ceja',
    direccion: 'Vía La Ceja - Rionegro Km 1.5',
    envioDepartamento: 'Antioquia',
    envioCiudad: 'La Ceja',
    envioDireccion: 'Vía La Ceja - Rionegro Km 1.5',
    observaciones: 'Horario de recepción 8am a 5pm.',
    shippingId: 'env-2',
    items: [
      {
        productId: 'prod-2',
        nombre: 'Caja Calendarios de Escritorio 2026 (x50)',
        precioUnitario: 145000,
        cantidad: 4,
      },
    ],
    subtotal: 580000,
    impuestos: 110200,
    costoEnvio: 24900,
    total: 715100,
  },
  {
    id: 'ord-4',
    codigo: '#31-12',
    fecha: '2026-12-07',
    estado: 'En Proceso',
    edsNombre: 'PRIMAX VÍA 40',
    edsPbl: 'PBL 50210',
    estacionesCount: 1,
    nombreCompleto: 'ROBERTO CARLOS MEZA',
    razonSocial: 'Caribe Fuel SAS',
    nit: '900665118',
    correo: 'r.meza@caribefuel.co',
    celular: '3004418821',
    departamento: 'Atlántico',
    ciudad: 'Barranquilla',
    direccion: 'Vía 40 # 73-120',
    envioDepartamento: 'Atlántico',
    envioCiudad: 'Barranquilla',
    envioDireccion: 'Vía 40 # 73-120',
    observaciones: '',
    shippingId: 'env-1',
    items: [
      {
        productId: 'prod-3',
        nombre: 'Kit Merchandising Escudería G-Prix (x12)',
        precioUnitario: 210000,
        cantidad: 3,
      },
    ],
    subtotal: 630000,
    impuestos: 119700,
    costoEnvio: 18500,
    total: 768200,
  },
  {
    id: 'ord-5',
    codigo: '#32-12',
    fecha: '2026-12-07',
    estado: 'Pendiente por pago',
    edsNombre: 'ESTACIÓN SABANA NORTE',
    edsPbl: 'PBL 30990',
    estacionesCount: 1,
    nombreCompleto: 'MARCELA PRIETO',
    razonSocial: 'Estación Sabana Norte',
    nit: '901550319',
    correo: 'm.prieto@sabananorte.co',
    celular: '3208841123',
    departamento: 'Cundinamarca',
    ciudad: 'Chía',
    direccion: 'Variante Chía - Cajicá Km 3',
    envioDepartamento: 'Cundinamarca',
    envioCiudad: 'Chía',
    envioDireccion: 'Variante Chía - Cajicá Km 3',
    observaciones: 'Pendiente soporte PSE.',
    shippingId: 'env-2',
    items: [
      {
        productId: 'prod-1',
        nombre: 'Caja Cuadernos Sabores de Colombia 2026 (x24)',
        precioUnitario: 180000,
        cantidad: 2,
      },
    ],
    subtotal: 360000,
    impuestos: 68400,
    costoEnvio: 24900,
    total: 453300,
  },
  {
    id: 'ord-6',
    codigo: '#33-12',
    fecha: '2026-12-07',
    estado: 'Pendiente',
    edsNombre: 'PRIMAX LLANOGRANDE',
    edsPbl: 'PBL 20890',
    estacionesCount: 1,
    nombreCompleto: 'CATALINA ARANGO',
    razonSocial: 'Servicios del Oriente SAS',
    nit: '901998312',
    correo: 'c.arango@serviciosoriente.co',
    celular: '3117803344',
    departamento: 'Antioquia',
    ciudad: 'Rionegro',
    direccion: 'Km 5 Vía Don Diego - Rionegro',
    envioDepartamento: 'Antioquia',
    envioCiudad: 'Rionegro',
    envioDireccion: 'Km 5 Vía Don Diego - Rionegro',
    observaciones: '',
    shippingId: 'env-2',
    items: [
      {
        productId: 'prod-2',
        nombre: 'Caja Calendarios de Escritorio 2026 (x50)',
        precioUnitario: 145000,
        cantidad: 2,
      },
    ],
    subtotal: 290000,
    impuestos: 55100,
    costoEnvio: 24900,
    total: 370000,
  },
  {
    id: 'ord-7',
    codigo: '#34-12',
    fecha: '2026-12-05',
    estado: 'Canceladas',
    edsNombre: 'EDS PASOANCHA SUR',
    edsPbl: 'PBL 40118',
    estacionesCount: 1,
    nombreCompleto: 'HERNAN DARIO LOZANO',
    razonSocial: 'Combustibles del Valle SAS',
    nit: '890311402',
    correo: 'h.lozano@combustiblesvalle.co',
    celular: '3159923011',
    departamento: 'Valle del Cauca',
    ciudad: 'Cali',
    direccion: 'Calle 13 # 80-42',
    envioDepartamento: 'Valle del Cauca',
    envioCiudad: 'Cali',
    envioDireccion: 'Calle 13 # 80-42',
    observaciones: 'Pedido duplicado anulado por el cliente.',
    shippingId: 'env-1',
    items: [
      {
        productId: 'prod-1',
        nombre: 'Caja Cuadernos Sabores de Colombia 2026 (x24)',
        precioUnitario: 180000,
        cantidad: 1,
      },
    ],
    subtotal: 180000,
    impuestos: 34200,
    costoEnvio: 18500,
    total: 232700,
  },
]

const BASE_SUBSCRIPTION_RECORDS: SubscriptionEnrollmentRecord[] = [
  {
    id: 'sub-1',
    operadorNombre: 'Grupo Automotriz del Oriente',
    razonSocialNombre: 'Districar SAS',
    nit: '900.412.889-1',
    usuarioNombre: 'Mariana Ramirez Peña',
    correo: 'm.ramirez@grupoao.co',
    area: 'Zona Centro',
    estacionesCount: 3,
    fechaSuscripcion: '2026-12-02',
    origen: 'Sistema embebido',
    estado: 'Inscrito',
  },
  {
    id: 'sub-2',
    operadorNombre: 'Districar LM',
    razonSocialNombre: 'Districar LM',
    nit: '900.778.120-4',
    usuarioNombre: 'Luis Mario Gómez',
    correo: 'lm.gomez@districarlm.co',
    area: 'Zona Antioquia',
    estacionesCount: 1,
    fechaSuscripcion: '2026-12-04',
    origen: 'Sistema embebido',
    estado: 'Inscrito',
  },
  {
    id: 'sub-3',
    operadorNombre: 'Grupo Automotriz del Oriente',
    razonSocialNombre: 'MOTORLUZ SAS',
    nit: '901.204.553-7',
    usuarioNombre: 'Jorge Iván Vélez',
    correo: 'j.velez@motorluz.co',
    area: 'Zona Antioquia',
    estacionesCount: 2,
    fechaSuscripcion: '2026-12-06',
    origen: 'Sistema embebido',
    estado: 'Inscrito',
  },
  {
    id: 'sub-4',
    operadorNombre: 'Operadora Caribe Combustibles',
    razonSocialNombre: 'CARIBE FUEL SAS',
    nit: '900.665.118-0',
    usuarioNombre: 'Roberto Carlos Meza',
    correo: 'r.meza@caribefuel.co',
    area: 'Zona Norte',
    estacionesCount: 1,
    fechaSuscripcion: '2026-12-09',
    origen: 'Portal Zona D',
    estado: 'Inscrito',
  },
  {
    id: 'sub-5',
    operadorNombre: 'Red Antioqueña de Servicios',
    razonSocialNombre: 'SERVICIOS DEL ORIENTE SAS',
    nit: '901.998.312-8',
    usuarioNombre: 'Catalina Arango',
    correo: 'c.arango@serviciosoriente.co',
    area: 'Zona Antioquia',
    estacionesCount: 0,
    fechaSuscripcion: '2026-12-12',
    origen: 'Sistema embebido',
    estado: 'Pendiente EDS',
  },
]

export function getDefaultSubscriptionLanding(nombreCampana: string): SubscriptionLandingConfig {
  const cleanTitle = nombreCampana.trim() || 'Programa Promocional Primax'
  return {
    titulo: `Suscríbete a ${cleanTitle}`,
    subtitulo:
      'Completa el registro de tu organización en el sistema de suscripción embebido para habilitar la inscripción oficial de tus Estaciones de Servicio (EDS).',
    beneficios: [
      'Material POP oficial y visibilidad nacional en canales Primax',
      'Acceso en tiempo real a redención y soporte comercial por zona',
      'Habilitación inmediata del flujo digital de inscripción de estaciones',
    ],
    embedMode: 'widget',
    embedUrl: 'https://suscripciones.primax.com.co/embed/campana-2026',
    embedHtml: '',
    embedHeight: 420,
    ctaInscripcionLabel: 'Continuar a inscripción de estaciones',
    requiereSuscripcionPrevia: false,
  }
}

export function getSubscriptionLanding(campana: CampanaEntity): SubscriptionLandingConfig {
  return campana.suscripcionLanding ?? getDefaultSubscriptionLanding(campana.nombre)
}

export function getSubscriptionRecords(campana: CampanaEntity): SubscriptionEnrollmentRecord[] {
  return campana.suscripcionesRegistros ?? BASE_SUBSCRIPTION_RECORDS
}

export function resolveSubscriptionEmbedFrame(
  config: SubscriptionLandingConfig,
): { kind: 'widget' } | { kind: 'iframe-url'; src: string } | { kind: 'iframe-srcdoc'; srcDoc: string } {
  if (config.embedMode === 'url') {
    const raw = config.embedUrl.trim()
    if (/^https?:\/\//i.test(raw)) {
      return { kind: 'iframe-url', src: raw }
    }
    return { kind: 'widget' }
  }
  if (config.embedMode === 'html') {
    const rawHtml = config.embedHtml.trim()
    if (!rawHtml) return { kind: 'widget' }
    const onlyIframeMatch = rawHtml.match(/^<iframe[^>]+src=["']([^"']+)["'][^>]*>\s*<\/iframe>$/i)
    if (onlyIframeMatch && /^https?:\/\//i.test(onlyIframeMatch[1])) {
      return { kind: 'iframe-url', src: onlyIframeMatch[1] }
    }
    return {
      kind: 'iframe-srcdoc',
      srcDoc: `<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#fff;color:#27272A;}</style></head><body>${rawHtml}</body></html>`,
    }
  }
  return { kind: 'widget' }
}

export const INITIAL_CAMPANAS: CampanaEntity[] = [
  {
    id: 'camp-heroes',
    tipo: 'programa',
    nombre: 'Héroes del servicio 2026',
    descripcion:
      'Ecosistema nacional de aprendizaje, desarrollo y reconocimiento para las EDS de UNO Corp.',
    fechaInicio: '2027-02-01',
    fechaFin: '2027-11-30',
    areaCobertura: 'Nacional (Todas las Zonas)',
    estado: 'activo',
    destacada: true,
    submodulos: ['suscripciones'],
    estacionesInscritasIds: ['eds-1', 'eds-5'],
    metaCodigos: 1000,
    edsConCanjesBase: 24,
    edsActivasRatio: 90,
    promoSeries: [],
    storeSeries: [],
    atribuciones: [],
    topUsuarios: [],
    productos: [],
    envios: BASE_SHIPPING,
    ordenes: [],
    suscripcionLanding: {
      titulo: 'Elige tu Plan de Entrenamiento',
      subtitulo:
        'Ecosistema nacional de aprendizaje, desarrollo y reconocimiento para las EDS de UNO Corp. Vigencia: 10 meses, del 01 de febrero al 30 de noviembre de 2027.',
      beneficios: [
        'Plataforma LMS IMPULSO + Overlap TV',
        'Mediciones Mystery Shopper y acompañamiento Coach',
        'Certificación Bronce, Plata, Oro o Diamante',
      ],
      embedMode: 'widget',
      embedUrl: 'https://suscripciones.primax.com.co/embed/heroes-servicio-2026',
      embedHtml: '',
      embedHeight: 420,
      ctaInscripcionLabel: 'Continuar a inscripción de estaciones',
      requiereSuscripcionPrevia: false,
    },
    suscripcionesRegistros: BASE_SUBSCRIPTION_RECORDS.slice(0, 4),
  },
  {
    id: 'camp-0',
    tipo: 'campana',
    nombre: 'Gana con Primax 2026',
    descripcion: 'Campaña promocional para las estaciones de servicio Primax en Colombia',
    fechaInicio: '2026-12-01',
    fechaFin: '2027-01-30',
    areaCobertura: 'Nacional (Todas las Zonas)',
    estado: 'activo',
    destacada: false,
    submodulos: ['promociones', 'suscripciones'],
    estacionesInscritasIds: ['eds-1', 'eds-3', 'eds-4', 'eds-5', 'eds-7', 'eds-9', 'eds-10', 'eds-11'],
    metaCodigos: 4000,
    edsConCanjesBase: 62,
    edsActivasRatio: 81,
    promoSeries: BASE_PROMO_SERIES.slice(0, 4),
    storeSeries: BASE_STORE_SERIES,
    atribuciones: BASE_ATTRIBUTIONS.slice(0, 3),
    topUsuarios: BASE_TOP_USERS,
    productos: [],
    envios: BASE_SHIPPING,
    ordenes: [],
  },
  {
    id: 'prog-1',
    tipo: 'programa',
    nombre: 'Puntos Colombia',
    descripcion: 'Programa de Lealtad de mayor reconocimiento entre los colombianos, valorado por la facilidad de redimir puntos gracias a su Ecosistema.',
    fechaInicio: '2026-01-01',
    fechaFin: '2027-12-31',
    areaCobertura: 'Nacional (Todas las Zonas)',
    estado: 'activo',
    destacada: false,
    submodulos: ['promociones', 'tienda', 'suscripciones'],
    estacionesInscritasIds: ['eds-1', 'eds-3', 'eds-4', 'eds-5', 'eds-7', 'eds-11'],
    metaCodigos: 12000,
    edsConCanjesBase: 148,
    edsActivasRatio: 95,
    promoSeries: BASE_PROMO_SERIES,
    storeSeries: BASE_STORE_SERIES,
    atribuciones: BASE_ATTRIBUTIONS,
    topUsuarios: BASE_TOP_USERS,
    productos: BASE_PRODUCTS.slice(0, 4),
    envios: BASE_SHIPPING,
    ordenes: BASE_ORDERS.slice(0, 4),
  },
  {
    id: 'camp-1',
    tipo: 'campana',
    nombre: 'Cuadernos y calendarios 2027',
    descripcion: 'Campaña promocional para las estaciones de servicio Primax en Colombia',
    fechaInicio: '2026-12-01',
    fechaFin: '2027-01-30',
    areaCobertura: 'Nacional (Todas las Zonas)',
    estado: 'activo',
    destacada: false,
    imagenDesktopUrl: cuadernosBanner,
    submodulos: ['tienda'],
    estacionesInscritasIds: ['eds-1', 'eds-3', 'eds-5', 'eds-7', 'eds-10'],
    metaCodigos: 6500,
    edsConCanjesBase: 94,
    edsActivasRatio: 88,
    promoSeries: BASE_PROMO_SERIES,
    storeSeries: BASE_STORE_SERIES,
    atribuciones: BASE_ATTRIBUTIONS,
    topUsuarios: BASE_TOP_USERS,
    productos: BASE_PRODUCTS,
    envios: BASE_SHIPPING,
    ordenes: BASE_ORDERS,
  },
]

export function createDefaultSubmodulePayload(): Pick<
  CampanaEntity,
  | 'estacionesInscritasIds'
  | 'promoSeries'
  | 'storeSeries'
  | 'atribuciones'
  | 'topUsuarios'
  | 'productos'
  | 'envios'
  | 'ordenes'
  | 'suscripcionesRegistros'
> {
  // shortcut: inicializa nuevas campañas con semilla base clonada en memoria, migrar cuando exista API backend
  return {
    estacionesInscritasIds: ['eds-1', 'eds-5', 'eds-7'],
    promoSeries: BASE_PROMO_SERIES.map((p) => ({ ...p })),
    storeSeries: BASE_STORE_SERIES.map((s) => ({ ...s })),
    atribuciones: BASE_ATTRIBUTIONS.map((a) => ({ ...a })),
    topUsuarios: BASE_TOP_USERS.map((u) => ({ ...u })),
    productos: BASE_PRODUCTS.map((pr) => ({ ...pr })),
    envios: BASE_SHIPPING.map((e) => ({ ...e })),
    ordenes: BASE_ORDERS.slice(0, 4).map((o) => ({ ...o })),
    suscripcionesRegistros: BASE_SUBSCRIPTION_RECORDS.slice(0, 3).map((r) => ({ ...r })),
  }
}

export function hasStationSubscriptionEnabled(campana: Pick<CampanaEntity, 'submodulos'>): boolean {
  return campana.submodulos.includes('suscripciones')
}

export function searchCampanas(list: CampanaEntity[], rawQuery: string): CampanaEntity[] {
  const visible = list.filter((c) => c.estado !== 'eliminado')
  const q = normalizeSearchToken(rawQuery)
  if (!q) return visible
  return visible.filter(
    (c) =>
      normalizeSearchToken(c.nombre).includes(q) ||
      normalizeSearchToken(c.descripcion).includes(q) ||
      normalizeSearchToken(c.areaCobertura).includes(q),
  )
}

export function getDefaultLandingSections(campanaNombre: string): LandingSectionBlock[] {
  return [
    {
      id: 'sec-hero',
      type: 'hero',
      title: campanaNombre || 'Programa Oficial Primax',
      subtitle: 'Conoce los beneficios exclusivos para tu Estación de Servicio e inscríbete en pocos pasos.',
      accent: '#FF6900',
      visible: true,
    },
    {
      id: 'sec-kpis',
      type: 'kpis',
      title: '92% · 4.500 · 29%',
      subtitle: 'Cobertura nacional | Marcas aliadas | Top of Mind',
      accent: '#18181B',
      visible: true,
    },
    {
      id: 'sec-benefits',
      type: 'benefits',
      title: 'Beneficios para las estaciones',
      subtitle: 'Atracción, Retención y Fidelización en cada visita de tus clientes.',
      accent: '#FF6900',
      visible: true,
    },
    {
      id: 'sec-steps',
      type: 'steps',
      title: '¿Cómo participar?',
      subtitle: '1. Revisa los beneficios · 2. Selecciona tus EDS · 3. Confirma tu inscripción.',
      accent: '#5E00CC',
      visible: true,
    },
    {
      id: 'sec-cta',
      type: 'cta',
      title: '¿Listo para sumar tus estaciones?',
      subtitle: 'Haz clic en continuar para seleccionar tus EDS y finalizar el registro.',
      accent: '#FF6900',
      visible: true,
    },
  ]
}

export function getLandingBuilderConfig(campana: CampanaEntity): LandingBuilderConfig {
  if (campana.landingBuilder) return campana.landingBuilder
  return {
    mode: 'visual',
    status: 'borrador',
    sections: getDefaultLandingSections(campana.nombre),
    updatedAt: new Date().toISOString().slice(0, 10),
  }
}

export interface AreaTmEdsRow {
  tmLider: string
  edsCount: number
}

export interface AreaTmCouponsRow {
  tmLider: string
  codigosCanjeados: number
  codigosEntregados: number
  completacionPct: number
}

export function sortTmCouponsDesc(rows: AreaTmCouponsRow[]): AreaTmCouponsRow[] {
  return [...rows].sort((a, b) => b.codigosCanjeados - a.codigosCanjeados)
}

export function runCampanasSelfChecks(): void {
  const totals = computeOrderTotals(
    [
      { productId: 'p1', nombre: 'A', precioUnitario: 10000, cantidad: 2 },
      { productId: 'p2', nombre: 'B', precioUnitario: 5000, cantidad: 1 },
    ],
    12000,
  )
  console.assert(
    totals.subtotal === 25000 && totals.impuestos === 4750 && totals.total === 41750,
    'computeOrderTotals debe sumar subtotal + IVA (19%) + envío correctamente',
  )

  const emptyCartTotals = computeOrderTotals([], 15000)
  console.assert(emptyCartTotals.total === 0, 'Carrito vacío no debe cobrar envío')

  const blockMsg = checkProductDeleteBlock(BASE_ORDERS, 'prod-1')
  console.assert(Boolean(blockMsg), 'prod-1 con orden activa debe bloquear eliminación')

  const hit = searchCampanas(INITIAL_CAMPANAS, 'Cuadernos')
  console.assert(hit.length >= 1, 'searchCampanas debe encontrar campañas por nombre o descripción')

  const sampleComments = getInitialOrderComments(BASE_ORDERS[0])
  const sampleHistory = getInitialOrderStatusHistory(BASE_ORDERS[0])
  console.assert(
    sampleComments.length >= 3 && sampleHistory.length >= 1,
    'Detalle de orden debe inicializar histórico de comentarios y estados',
  )

  console.assert(
    hasStationSubscriptionEnabled(INITIAL_CAMPANAS[0]) === true &&
      hasStationSubscriptionEnabled(INITIAL_CAMPANAS[1]) === false,
    'hasStationSubscriptionEnabled debe reflejar si el módulo de suscripciones de estaciones está activo',
  )

  const pendingBillingShip = resolveAutomaticShipping(BASE_SHIPPING, {
    departamento: 'Bogotá D.C.',
    ciudad: 'Bogotá',
    direccion: '',
    usarDireccionDiferente: false,
  })
  console.assert(
    pendingBillingShip.ready === false && pendingBillingShip.costo === 0,
    'Sin dirección diferente requiere Departamento, Ciudad y Dirección para calcular envío',
  )

  const readyBillingShip = resolveAutomaticShipping(BASE_SHIPPING, {
    departamento: 'Bogotá D.C.',
    ciudad: 'Bogotá',
    direccion: 'Av. Calle 13 # 68D-15',
    usarDireccionDiferente: false,
  })
  const diffShip = resolveAutomaticShipping(BASE_SHIPPING, {
    departamento: 'Antioquia',
    ciudad: 'La Ceja',
    usarDireccionDiferente: true,
  })
  console.assert(
    readyBillingShip.ready &&
      readyBillingShip.costo === 18500 &&
      diffShip.ready &&
      diffShip.costo === 24900,
    'resolveAutomaticShipping debe calcular tarifa según Departamento/Ciudad/Dirección o Departamento/Ciudad de envío alternativo',
  )

  const prodWithGallery: StoreProduct = {
    ...BASE_PRODUCTS[0],
    imagenes: [
      { id: 'img-1', url: 'data:image/svg+xml;utf8,1', nombre: 'uno.png' },
      { id: 'img-2', url: 'data:image/svg+xml;utf8,2', nombre: 'dos.png' },
    ],
    imagenDestacadaId: 'img-2',
  }
  console.assert(
    getFeaturedProductImageUrl(prodWithGallery, 'fallback') === 'data:image/svg+xml;utf8,2',
    'getFeaturedProductImageUrl debe retornar la imagen seleccionada como destacada',
  )

  const standaloneSub = INITIAL_CAMPANAS.find((c) => c.id === 'camp-heroes')
  console.assert(
    Boolean(standaloneSub && standaloneSub.submodulos.length === 1 && standaloneSub.submodulos[0] === 'suscripciones'),
    'El módulo de suscripciones debe poder operar solo sin otros módulos',
  )

  const urlEmbed = resolveSubscriptionEmbedFrame({
    ...getDefaultSubscriptionLanding('Test'),
    embedMode: 'url',
    embedUrl: 'https://forms.primax.co/suscripcion',
  })
  const htmlEmbed = resolveSubscriptionEmbedFrame({
    ...getDefaultSubscriptionLanding('Test'),
    embedMode: 'html',
    embedHtml: '<div>Widget Embebido</div>',
  })
  const sortedTm = sortTmCouponsDesc([
    { tmLider: 'TM B', codigosCanjeados: 120, codigosEntregados: 200, completacionPct: 60 },
    { tmLider: 'TM A', codigosCanjeados: 350, codigosEntregados: 400, completacionPct: 88 },
    { tmLider: 'TM C', codigosCanjeados: 210, codigosEntregados: 300, completacionPct: 70 },
  ])
  console.assert(
    sortedTm[0].tmLider === 'TM A' && sortedTm[1].tmLider === 'TM C' && sortedTm[2].tmLider === 'TM B',
    'sortTmCouponsDesc debe ordenar de mayor a menor según códigos canjeados',
  )

  console.assert(
    urlEmbed.kind === 'iframe-url' && htmlEmbed.kind === 'iframe-srcdoc',
    'resolveSubscriptionEmbedFrame debe resolver URLs externas y snippets HTML embebidos',
  )

  const campCuadernos = INITIAL_CAMPANAS.find((c) => c.id === 'camp-1')
  const hotspotProds = campCuadernos?.productos.filter((p) => Boolean(p.bannerHotspot)) ?? []
  console.assert(
    hotspotProds.length === 3 &&
      hotspotProds.every((p) => {
        const siblings =
          campCuadernos?.productos.filter(
            ( item ) => item.estado === 'activo' && item.variantGroupId === p.variantGroupId,
          ) ?? []
        return (
          (p.imagenes?.length ?? 0) >= 2 &&
          (p.caracteristicas?.length ?? 0) >= 3 &&
          siblings.length === 2 &&
          siblings[0].precio !== siblings[1].precio
        )
      }),
    'Cada hotspot del banner debe tener sus 2 variantes activas (Personalizado y Sin personalizar) con precios distintos',
  )
}
