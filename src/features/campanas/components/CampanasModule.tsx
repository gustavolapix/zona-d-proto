import { useEffect, useRef, useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Image,
  Input,
  Menu,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  Textarea,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuEllipsisVertical,
  LuExternalLink,
  LuFlag,
  LuFuel,
  LuLayers,
  LuPencil,
  LuPlus,
  LuPower,
  LuSettings,
  LuShieldAlert,
  LuShoppingCart,
  LuStar,
  LuTag,
  LuTrash2,
  LuUpload,
  LuX,
} from 'react-icons/lu'
import programaBanner from '../../../assets/programa-afiliado.jpg'
import saboresCardBg from '../../../assets/sabores-colombia-card.svg'
import { toaster } from '../../../components/ui/toaster'
import {
  UI_TOKENS,
  formatSpanishDate,
  type OperadoresStore,
} from '../../operadores/domain'
import { StatusPill } from '../../operadores/components/Primitives'
import {
  INITIAL_CAMPANAS,
  createDefaultSubmodulePayload,
  getDefaultSubscriptionLanding,
  getSubscriptionLanding,
  getSubscriptionRecords,
  hasStationSubscriptionEnabled,
  runCampanasSelfChecks,
  type CampanaEntity,
  type CampanaTipo,
  type SubmoduloId,
  type SubscriptionEmbedMode,
} from '../domain'
import { PromocionesSubmodule } from './PromocionesSubmodule'
import { StationEnrollmentWizard } from './StationEnrollmentWizard'
import {
  SubscriptionTenantLanding,
  SuscripcionesSubmodule,
  type SuscripcionesAdminTab,
} from './SuscripcionesSubmodule'
import { TiendaSubmodule, type TiendaTab } from './TiendaSubmodule'

if (import.meta.env.DEV) {
  runCampanasSelfChecks()
}

type RoleMode = 'admin' | 'tenant'

type ModuleView =
  | { kind: 'dashboard' }
  | {
      kind: 'manager'
      id: string
      activeSub?: SubmoduloId
      initialTiendaTab?: TiendaTab
      initialSuscripcionesTab?: SuscripcionesAdminTab
    }
  | { kind: 'subscription-landing'; id: string; returnTo: 'dashboard' | 'manager' }
  | { kind: 'enroll-wizard'; id: string; returnTo: 'dashboard' | 'manager' | 'subscription-landing' }

const SUBMODULE_META: Record<
  SubmoduloId,
  { label: string; shortLabel: string; badgeLabel: string; description: string }
> = {
  promociones: {
    label: 'Módulo de Promociones',
    shortLabel: 'Promociones',
    badgeLabel: 'Promoción',
    description:
      'Seguimiento de canjes en EDS, cohortes/atribución de usuarios registrados y ciclo de vida de códigos.',
  },
  suscripciones: {
    label: 'Módulo de Suscripciones',
    shortLabel: 'Suscripciones',
    badgeLabel: 'Suscripción',
    description:
      'Métricas de inscritos para administrador + landing con sistema de suscripción embebido para el tenant conectada a inscripción de estaciones.',
  },
  tienda: {
    label: 'Módulo de Tienda',
    shortLabel: 'Tienda',
    badgeLabel: 'Tienda',
    description:
      'Catálogo público Front con carrito y checkout + administración de órdenes, inventario SKU y envíos.',
  },
}

const INPUT_PROPS = {
  h: '42px',
  px: '14px',
  fontSize: '14px',
  borderRadius: '8px',
  bg: 'white',
  border: '1px solid',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

function CalendarOrangeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={UI_TOKENS.brandOrange}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function StorefrontIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
    </svg>
  )
}

function SubmoduleBadges({ submodulos }: { submodulos: SubmoduloId[] }) {
  return (
    <HStack gap="6px" flexWrap="wrap">
      {submodulos.map((sm) => (
        <Badge
          key={sm}
          borderRadius="full"
          px="12px"
          h="24px"
          display="inline-flex"
          alignItems="center"
          bg="#C9CBF6"
          color="#1E22AA"
          fontSize="12px"
          fontWeight="600"
          textTransform="none"
        >
          {SUBMODULE_META[sm].badgeLabel}
        </Badge>
      ))}
    </HStack>
  )
}

function ImageUploadField({
  label,
  hint,
  value,
  fileName,
  disabled = false,
  disabledMessage,
  onSelectFile,
  onClear,
}: {
  label: string
  hint: string
  value: string
  fileName: string
  disabled?: boolean
  disabledMessage?: string
  onSelectFile: (dataUrl: string, name: string) => void
  onClear: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toaster.create({
        title: 'Formato no válido',
        description: 'Selecciona un archivo de imagen (JPG, PNG, WEBP o SVG).',
        type: 'error',
      })
      ev.target.value = ''
      return
    }
    if (file.size > 6 * 1024 * 1024) {
      toaster.create({
        title: 'Imagen demasiado pesada',
        description: 'El archivo debe pesar menos de 6 MB.',
        type: 'error',
      })
      ev.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSelectFile(reader.result, file.name)
      }
    }
    reader.readAsDataURL(file)
    ev.target.value = ''
  }

  return (
    <Box
      p="14px"
      borderRadius="14px"
      border="1.5px dashed"
      borderColor={
        disabled ? UI_TOKENS.border : value ? UI_TOKENS.brandOrange : '#D4D4D8'
      }
      bg={disabled ? '#F4F4F5' : value ? UI_TOKENS.brandOrangeSoft : UI_TOKENS.subCardBg}
      opacity={disabled ? 0.6 : 1}
      transition="all 0.15s ease"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        disabled={disabled}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Flex justify="space-between" align="center" mb="8px" gap="8px">
        <Box minW={0}>
          <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor} truncate>
            {label}
          </Text>
          <Text fontSize="11px" color={UI_TOKENS.textMuted}>
            {disabled && disabledMessage ? disabledMessage : hint}
          </Text>
        </Box>

        {value && !disabled && (
          <IconButton
            aria-label="Quitar imagen"
            size="2xs"
            boxSize="24px"
            minW="24px"
            borderRadius="full"
            variant="plain"
            bg="white"
            color={UI_TOKENS.textPrimary}
            _hover={{ bg: UI_TOKENS.errorBg, color: UI_TOKENS.errorText }}
            onClick={onClear}
          >
            <LuX size={12} />
          </IconButton>
        )}
      </Flex>

      {value && !disabled ? (
        <Stack gap="8px">
          <Box
            h="96px"
            w="full"
            borderRadius="10px"
            overflow="hidden"
            border="1px solid"
            borderColor="rgba(255, 105, 0, 0.25)"
            bg="white"
          >
            <Image src={value} alt={label} w="full" h="full" objectFit="cover" />
          </Box>
          <Flex justify="space-between" align="center" gap="8px">
            <Text fontSize="11px" fontWeight="500" color={UI_TOKENS.textPrimary} truncate>
              {fileName || 'Imagen cargada'}
            </Text>
            <Button
              size="2xs"
              h="26px"
              px="10px"
              borderRadius="full"
              variant="plain"
              bg="white"
              color={UI_TOKENS.headingColor}
              fontSize="11px"
              fontWeight="600"
              onClick={() => fileInputRef.current?.click()}
            >
              Cambiar
            </Button>
          </Flex>
        </Stack>
      ) : (
        <Button
          size="xs"
          w="full"
          h="36px"
          borderRadius="full"
          variant="plain"
          bg={disabled ? '#E4E4E7' : 'white'}
          color={disabled ? UI_TOKENS.textMuted : UI_TOKENS.headingColor}
          border="1px solid"
          borderColor={UI_TOKENS.border}
          fontSize="12px"
          fontWeight="600"
          gap="6px"
          disabled={disabled}
          _hover={disabled ? undefined : { borderColor: UI_TOKENS.brandOrange, color: UI_TOKENS.brandOrange }}
          onClick={() => {
            if (!disabled) fileInputRef.current?.click()
          }}
        >
          <LuUpload size={13} />
          {disabled ? 'Campo bloqueado' : 'Subir imagen'}
        </Button>
      )}
    </Box>
  )
}

function resolveCardCtaLabel(
  item: CampanaEntity,
  featured: boolean,
): 'Comprar' | 'Inscribir estaciones' | null {
  const isStorePrimary =
    (item.submodulos.includes('tienda') && !featured && item.submodulos[0] === 'tienda') ||
    (!item.submodulos.includes('promociones') &&
      !item.submodulos.includes('suscripciones') &&
      item.submodulos.includes('tienda'))

  if (isStorePrimary) return 'Comprar'
  if (hasStationSubscriptionEnabled(item)) return 'Inscribir estaciones'
  if (item.submodulos.includes('tienda')) return 'Comprar'
  return null
}

function CampaignBentoCard({
  item,
  featured = false,
  roleMode,
  onOpenCard,
  onPrimaryAction,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  item: CampanaEntity
  featured?: boolean
  roleMode: RoleMode
  onOpenCard: () => void
  onPrimaryAction: (cta: 'Comprar' | 'Inscribir estaciones') => void
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
}) {
  const defaultBg = featured
    ? programaBanner
    : item.submodulos.includes('tienda')
      ? saboresCardBg
      : programaBanner

  const desktopSrc = featured
    ? item.bannerDestacadoUrl || item.imagenDesktopUrl || defaultBg
    : item.imagenDesktopUrl || defaultBg

  const mobileSrc = featured
    ? item.imagenMobileUrl || item.bannerDestacadoUrl || item.imagenDesktopUrl || defaultBg
    : item.imagenMobileUrl || item.imagenDesktopUrl || defaultBg

  const ctaLabel = resolveCardCtaLabel(item, featured)

  return (
    <Flex
      position="relative"
      direction="column"
      justify="space-between"
      w="full"
      h="full"
      minH={featured ? { base: '420px', lg: '548px' } : '264px'}
      p={{ base: '18px', md: '22px' }}
      borderRadius="24px"
      overflow="hidden"
      cursor="pointer"
      boxShadow="0 6px 20px rgba(24, 24, 27, 0.08)"
      transition="transform 0.18s ease, box-shadow 0.18s ease"
      _hover={{
        transform: 'translateY(-2px)',
        boxShadow: '0 14px 30px rgba(24, 24, 27, 0.14)',
      }}
      onClick={onOpenCard}
    >
      <Image
        src={desktopSrc}
        alt={item.nombre}
        display={{ base: 'none', md: 'block' }}
        position="absolute"
        inset="0"
        w="full"
        h="full"
        objectFit="cover"
        userSelect="none"
        draggable={false}
      />

      <Image
        src={mobileSrc}
        alt={item.nombre}
        display={{ base: 'block', md: 'none' }}
        position="absolute"
        inset="0"
        w="full"
        h="full"
        objectFit="cover"
        userSelect="none"
        draggable={false}
      />

      <Box
        position="absolute"
        inset="0"
        background={
          featured
            ? 'linear-gradient(180deg, rgba(15, 15, 18, 0.06) 0%, rgba(15, 15, 18, 0.25) 48%, rgba(10, 10, 12, 0.90) 100%)'
            : 'linear-gradient(180deg, rgba(15, 15, 18, 0.02) 0%, rgba(15, 15, 18, 0.34) 42%, rgba(12, 12, 14, 0.88) 100%)'
        }
        pointerEvents="none"
      />

      <Flex position="relative" zIndex={2} justify="space-between" align="center" gap="8px">
        <HStack gap="6px" flexWrap="wrap">
          {featured && (
            <Badge
              borderRadius="full"
              px="12px"
              h="28px"
              display="inline-flex"
              alignItems="center"
              gap="6px"
              bg={UI_TOKENS.brandOrange}
              color="white"
              fontSize="12px"
              fontWeight="600"
              textTransform="none"
            >
              <LuStar size={13} />
              Campaña destacada
            </Badge>
          )}
          {item.estado === 'inactivo' && (
            <Badge
              borderRadius="full"
              px="10px"
              h="24px"
              display="inline-flex"
              alignItems="center"
              bg={UI_TOKENS.errorBg}
              color={UI_TOKENS.errorText}
              fontSize="11px"
              fontWeight="600"
              textTransform="none"
            >
              Inactivo
            </Badge>
          )}
        </HStack>

        {roleMode === 'admin' && (
          <Box onClick={(e) => e.stopPropagation()}>
            <Menu.Root>
              <Menu.Trigger asChild>
                <IconButton
                  aria-label="Configurar campaña"
                  borderRadius="full"
                  boxSize="34px"
                  minW="34px"
                  variant="plain"
                  bg="rgba(255, 255, 255, 0.26)"
                  backdropFilter="blur(8px)"
                  color="white"
                  _hover={{ bg: 'rgba(255, 255, 255, 0.42)' }}
                >
                  <LuSettings size={16} />
                </IconButton>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner zIndex={1750}>
                  <Menu.Content
                    borderRadius="14px"
                    p={1.5}
                    bg="white"
                    border="1px solid"
                    borderColor={UI_TOKENS.border}
                    boxShadow="0 10px 28px rgba(24,24,27,0.14)"
                  >
                    <Menu.Item
                      value="open"
                      borderRadius="8px"
                      fontSize="13px"
                      fontWeight="500"
                      onClick={onOpenCard}
                    >
                      <LuLayers size={14} />
                      Abrir en gestor
                    </Menu.Item>
                    <Menu.Item
                      value="edit"
                      borderRadius="8px"
                      fontSize="13px"
                      fontWeight="500"
                      onClick={onEdit}
                    >
                      <LuPencil size={14} />
                      Editar campaña/promoción
                    </Menu.Item>
                    <Menu.Item
                      value="toggle"
                      borderRadius="8px"
                      fontSize="13px"
                      fontWeight="500"
                      onClick={onToggleStatus}
                    >
                      <LuPower size={14} />
                      {item.estado === 'activo' ? 'Desactivar' : 'Activar'}
                    </Menu.Item>
                    <Menu.Item
                      value="delete"
                      borderRadius="8px"
                      fontSize="13px"
                      fontWeight="500"
                      color={UI_TOKENS.errorText}
                      onClick={onDelete}
                    >
                      <LuTrash2 size={14} />
                      Eliminar
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </Box>
        )}
      </Flex>

      <Stack position="relative" zIndex={2} gap="10px" align="flex-start" pt="24px">
        <SubmoduleBadges submodulos={item.submodulos} />

        <Box>
          <Text
            fontSize={featured ? { base: '24px', lg: '30px' } : { base: '18px', lg: '20px' }}
            fontWeight="700"
            color="white"
            lineHeight="1.15"
            letterSpacing="-0.02em"
            mb="6px"
          >
            {item.nombre}
          </Text>
          <Text
            fontSize="13px"
            color="rgba(255, 255, 255, 0.90)"
            lineHeight="1.42"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {item.descripcion}
          </Text>
        </Box>

        {ctaLabel && (
          <Button
            size="xs"
            h="34px"
            px="18px"
            mt="2px"
            borderRadius="full"
            bg={UI_TOKENS.brandOrange}
            color="white"
            fontWeight="600"
            fontSize="12px"
            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
            onClick={(e) => {
              e.stopPropagation()
              onPrimaryAction(ctaLabel)
            }}
          >
            {ctaLabel}
          </Button>
        )}
      </Stack>
    </Flex>
  )
}

export function CampanasModule({
  operadoresStore,
  resetSignal = 0,
}: {
  operadoresStore: OperadoresStore
  resetSignal?: number
}) {
  const [items, setItems] = useState<CampanaEntity[]>(INITIAL_CAMPANAS)
  const [view, setView] = useState<ModuleView>({ kind: 'dashboard' })
  const [roleMode, setRoleMode] = useState<RoleMode>('admin')

  const [builderModal, setBuilderModal] = useState<{
    mode: 'create' | 'edit'
    editingId?: string
  } | null>(null)
  const [dirtyBuilder, setDirtyBuilder] = useState(false)
  const [builderError, setBuilderError] = useState('')
  const [draft, setDraft] = useState({
    tipo: 'campana' as CampanaTipo,
    nombre: '',
    descripcion: '',
    fechaInicio: '2026-12-01',
    fechaFin: '2027-01-30',
    areaCobertura: 'Nacional (Todas las Zonas)',
    destacada: false,
    imagenDesktopUrl: '',
    imagenDesktopName: '',
    imagenMobileUrl: '',
    imagenMobileName: '',
    bannerDestacadoUrl: '',
    bannerDestacadoName: '',
    submodulos: ['promociones', 'suscripciones'] as SubmoduloId[],
    metaCodigos: '5000',
    landingTitulo: '',
    landingSubtitulo:
      'Completa el registro de tu organización en el sistema de suscripción embebido para habilitar la inscripción oficial de tus Estaciones de Servicio (EDS).',
    landingEmbedMode: 'widget' as SubscriptionEmbedMode,
    landingEmbedUrl: 'https://suscripciones.primax.com.co/embed/campana-2026',
    landingEmbedHtml: '',
    landingCtaLabel: 'Continuar a inscripción de estaciones',
  })

  const [statusTarget, setStatusTarget] = useState<CampanaEntity | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CampanaEntity | null>(null)
  const [openFrontTick, setOpenFrontTick] = useState(0)
  const [isStorefrontMode, setIsStorefrontMode] = useState(false)
  const [storefrontFromDashboard, setStorefrontFromDashboard] = useState(false)

  useEffect(() => {
    if (resetSignal > 0) {
      setIsStorefrontMode(false)
      setStorefrontFromDashboard(false)
      setView({ kind: 'dashboard' })
    }
  }, [resetSignal])

  const visibleItems = items.filter((c) =>
    roleMode === 'tenant' ? c.estado === 'activo' : c.estado !== 'eliminado',
  )
  const featuredItem =
    visibleItems.find((c) => c.destacada && c.estado === 'activo') ??
    visibleItems.find((c) => c.destacada) ??
    visibleItems[0] ??
    null
  const secondaryItems = visibleItems.filter((c) => c.id !== featuredItem?.id)

  const openCreatorModal = () => {
    const defLanding = getDefaultSubscriptionLanding('')
    setDraft({
      tipo: 'campana',
      nombre: '',
      descripcion: '',
      fechaInicio: '2026-12-01',
      fechaFin: '2027-01-30',
      areaCobertura: 'Nacional (Todas las Zonas)',
      destacada: false,
      imagenDesktopUrl: '',
      imagenDesktopName: '',
      imagenMobileUrl: '',
      imagenMobileName: '',
      bannerDestacadoUrl: '',
      bannerDestacadoName: '',
      submodulos: ['suscripciones'],
      metaCodigos: '5000',
      landingTitulo: '',
      landingSubtitulo: defLanding.subtitulo,
      landingEmbedMode: 'widget',
      landingEmbedUrl: defLanding.embedUrl,
      landingEmbedHtml: '',
      landingCtaLabel: defLanding.ctaInscripcionLabel,
    })
    setDirtyBuilder(false)
    setBuilderError('')
    setBuilderModal({ mode: 'create' })
  }

  const openEditorModal = (entity: CampanaEntity) => {
    const existingLanding = getSubscriptionLanding(entity)
    setDraft({
      tipo: entity.tipo,
      nombre: entity.nombre,
      descripcion: entity.descripcion,
      fechaInicio: entity.fechaInicio,
      fechaFin: entity.fechaFin,
      areaCobertura: entity.areaCobertura,
      destacada: entity.destacada,
      imagenDesktopUrl: entity.imagenDesktopUrl ?? '',
      imagenDesktopName: entity.imagenDesktopUrl ? 'Imagen desktop actual' : '',
      imagenMobileUrl: entity.imagenMobileUrl ?? '',
      imagenMobileName: entity.imagenMobileUrl ? 'Imagen mobile actual' : '',
      bannerDestacadoUrl: entity.bannerDestacadoUrl ?? '',
      bannerDestacadoName: entity.bannerDestacadoUrl ? 'Banner destacado actual' : '',
      submodulos: [...entity.submodulos],
      metaCodigos: String(entity.metaCodigos),
      landingTitulo: existingLanding.titulo,
      landingSubtitulo: existingLanding.subtitulo,
      landingEmbedMode: existingLanding.embedMode,
      landingEmbedUrl: existingLanding.embedUrl,
      landingEmbedHtml: existingLanding.embedHtml,
      landingCtaLabel: existingLanding.ctaInscripcionLabel,
    })
    setDirtyBuilder(false)
    setBuilderError('')
    setBuilderModal({ mode: 'edit', editingId: entity.id })
  }

  const closeBuilderModalSafely = () => {
    if (
      dirtyBuilder &&
      !window.confirm('Tienes cambios sin guardar. ¿Deseas salir y descartarlos?')
    ) {
      return
    }
    setBuilderModal(null)
    setDirtyBuilder(false)
    setBuilderError('')
  }

  const setSubmoduleSwitch = (sm: SubmoduloId, enabled: boolean) => {
    setDirtyBuilder(true)
    setBuilderError('')
    setDraft((prev) => {
      let nextSubs = [...prev.submodulos]
      if (enabled && !nextSubs.includes(sm)) {
        nextSubs.push(sm)
      } else if (!enabled && nextSubs.includes(sm)) {
        nextSubs = nextSubs.filter((x) => x !== sm)
      }
      return { ...prev, submodulos: nextSubs }
    })
  }

  const handleSaveBuilder = () => {
    if (!builderModal) return
    if (draft.nombre.trim().length < 3) {
      setBuilderError('El nombre es obligatorio (mínimo 3 caracteres).')
      return
    }
    if (!draft.fechaInicio || !draft.fechaFin || draft.fechaFin < draft.fechaInicio) {
      setBuilderError('Verifica que la fecha de fin sea igual o posterior a la fecha de inicio.')
      return
    }
    if (draft.submodulos.length === 0) {
      setBuilderError('Activa al menos un (1) módulo con su switch para continuar.')
      return
    }

    const baseDefLanding = getDefaultSubscriptionLanding(draft.nombre.trim())

    if (builderModal.mode === 'edit' && builderModal.editingId) {
      const targetId = builderModal.editingId
      setItems((prev) =>
        prev.map((item) => {
          if (item.id === targetId) {
            const defaults = createDefaultSubmodulePayload()
            const prevLanding = getSubscriptionLanding(item)
            return {
              ...item,
              tipo: draft.tipo,
              nombre: draft.nombre.trim(),
              descripcion:
                draft.descripcion.trim() ||
                'Campaña promocional para las estaciones de servicio Primax en Colombia',
              fechaInicio: draft.fechaInicio,
              fechaFin: draft.fechaFin,
              areaCobertura: draft.areaCobertura.trim(),
              destacada: draft.destacada,
              imagenDesktopUrl: draft.imagenDesktopUrl || undefined,
              imagenMobileUrl: draft.imagenMobileUrl || undefined,
              bannerDestacadoUrl: draft.destacada
                ? draft.bannerDestacadoUrl || undefined
                : item.bannerDestacadoUrl,
              submodulos: draft.submodulos,
              metaCodigos: Math.max(100, Number(draft.metaCodigos) || 5000),
              promoSeries:
                item.promoSeries.length > 0 ? item.promoSeries : defaults.promoSeries,
              productos: item.productos.length > 0 ? item.productos : defaults.productos,
              suscripcionLanding: draft.submodulos.includes('suscripciones')
                ? {
                    ...prevLanding,
                    titulo: draft.landingTitulo.trim() || baseDefLanding.titulo,
                    subtitulo: draft.landingSubtitulo.trim() || baseDefLanding.subtitulo,
                    embedMode: draft.landingEmbedMode,
                    embedUrl: draft.landingEmbedUrl.trim(),
                    embedHtml: draft.landingEmbedHtml,
                    ctaInscripcionLabel:
                      draft.landingCtaLabel.trim() || baseDefLanding.ctaInscripcionLabel,
                  }
                : item.suscripcionLanding,
            }
          }
          return draft.destacada ? { ...item, destacada: false } : item
        }),
      )
      setBuilderModal(null)
      setDirtyBuilder(false)
      toaster.create({ title: 'Campaña/promoción actualizada', type: 'success' })
      return
    }

    const newId = `${draft.tipo}-${Date.now()}`
    const newEntity: CampanaEntity = {
      id: newId,
      tipo: draft.tipo,
      nombre: draft.nombre.trim(),
      descripcion:
        draft.descripcion.trim() ||
        'Campaña promocional para las estaciones de servicio Primax en Colombia',
      fechaInicio: draft.fechaInicio,
      fechaFin: draft.fechaFin,
      areaCobertura: draft.areaCobertura.trim() || 'Nacional',
      estado: 'activo',
      destacada: draft.destacada,
      imagenDesktopUrl: draft.imagenDesktopUrl || undefined,
      imagenMobileUrl: draft.imagenMobileUrl || undefined,
      bannerDestacadoUrl: draft.destacada ? draft.bannerDestacadoUrl || undefined : undefined,
      submodulos: draft.submodulos,
      metaCodigos: Math.max(100, Number(draft.metaCodigos) || 5000),
      edsConCanjesBase: 48,
      edsActivasRatio: 86,
      ...createDefaultSubmodulePayload(),
      estacionesInscritasIds: [],
      suscripcionLanding: draft.submodulos.includes('suscripciones')
        ? {
            ...baseDefLanding,
            titulo: draft.landingTitulo.trim() || baseDefLanding.titulo,
            subtitulo: draft.landingSubtitulo.trim() || baseDefLanding.subtitulo,
            embedMode: draft.landingEmbedMode,
            embedUrl: draft.landingEmbedUrl.trim(),
            embedHtml: draft.landingEmbedHtml,
            ctaInscripcionLabel:
              draft.landingCtaLabel.trim() || baseDefLanding.ctaInscripcionLabel,
          }
        : undefined,
    }

    setItems((prev) => [
      newEntity,
      ...prev.map((item) => (draft.destacada ? { ...item, destacada: false } : item)),
    ])
    setBuilderModal(null)
    setDirtyBuilder(false)
    toaster.create({
      title: 'Campaña/promoción creada',
      description: `Se activaron ${draft.submodulos.length} módulo(s).`,
      type: 'success',
    })
  }

  const openCampaignCard = (entity: CampanaEntity) => {
    setIsStorefrontMode(false)
    setStorefrontFromDashboard(false)

    // En Vista Tenant, nunca exponemos métricas de administrador:
    // si tiene suscripciones abre su Landing embebida; si tiene tienda abre el Front Store.
    if (roleMode === 'tenant') {
      if (hasStationSubscriptionEnabled(entity)) {
        setView({ kind: 'subscription-landing', id: entity.id, returnTo: 'dashboard' })
        return
      }
      if (entity.submodulos.includes('tienda')) {
        setStorefrontFromDashboard(true)
        setIsStorefrontMode(true)
        setView({
          kind: 'manager',
          id: entity.id,
          activeSub: 'tienda',
          initialTiendaTab: 'front',
        })
        return
      }
      toaster.create({
        title: 'Campaña informativa activa',
        description: 'Esta campaña promocional opera directamente en punto de venta (EDS).',
        type: 'info',
      })
      return
    }

    setView({
      kind: 'manager',
      id: entity.id,
      activeSub: entity.submodulos[0],
    })
  }

  const handleCardPrimaryAction = (
    entity: CampanaEntity,
    cta: 'Comprar' | 'Inscribir estaciones',
  ) => {
    if (cta === 'Comprar') {
      setStorefrontFromDashboard(true)
      setIsStorefrontMode(true)
      setView({
        kind: 'manager',
        id: entity.id,
        activeSub: 'tienda',
        initialTiendaTab: 'front',
      })
      return
    }
    // El flujo de suscripción/inscripción pasa primero por la Landing del Módulo de Suscripciones
    setView({
      kind: 'subscription-landing',
      id: entity.id,
      returnTo: 'dashboard',
    })
  }

  const handleRoleSwitch = (nextRole: RoleMode) => {
    setRoleMode(nextRole)
    if (nextRole === 'tenant' && view.kind === 'manager') {
      const current = items.find((c) => c.id === view.id)
      if (current && hasStationSubscriptionEnabled(current)) {
        setView({ kind: 'subscription-landing', id: current.id, returnTo: 'dashboard' })
      } else if (current && current.submodulos.includes('tienda')) {
        setStorefrontFromDashboard(true)
        setIsStorefrontMode(true)
        setView({
          kind: 'manager',
          id: current.id,
          activeSub: 'tienda',
          initialTiendaTab: 'front',
        })
      } else {
        setView({ kind: 'dashboard' })
      }
    } else if (nextRole === 'admin' && view.kind === 'subscription-landing') {
      setView({ kind: 'manager', id: view.id, activeSub: 'suscripciones' })
    }
  }

  const managedEntity =
    view.kind === 'manager' ? items.find((c) => c.id === view.id && c.estado !== 'eliminado') ?? null : null
  const managedSubs = managedEntity ? managedEntity.submodulos : []
  const activeManagerSub: SubmoduloId =
    (view.kind === 'manager' &&
      view.activeSub &&
      managedSubs.includes(view.activeSub) &&
      view.activeSub) ||
    managedSubs[0] ||
    'promociones'

  const landingEntity =
    view.kind === 'subscription-landing'
      ? items.find((c) => c.id === view.id && c.estado !== 'eliminado') ?? null
      : null

  const wizardEntity =
    view.kind === 'enroll-wizard'
      ? items.find((c) => c.id === view.id && c.estado !== 'eliminado') ?? null
      : null

  return (
    <Flex direction="column" flex="1" w="full" pt="20px">
      {/* Selector superior de Rol (Administrador vs Tenant) siempre accesible para validar ambos casos de uso */}
      <Flex justify="flex-end" mb="12px">
        <HStack
          bg="white"
          p="4px"
          borderRadius="full"
          gap="2px"
          border="1px solid"
          borderColor="#F4F4F5"
          boxShadow={UI_TOKENS.cardShadow}
        >
          <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} pl="10px" pr="4px">
            Simular vista:
          </Text>
          {(
            [
              { id: 'admin', label: 'Administrador' },
              { id: 'tenant', label: 'Tenant / Dealer' },
            ] as { id: RoleMode; label: string }[]
          ).map((r) => {
            const active = roleMode === r.id
            return (
              <Button
                key={r.id}
                size="2xs"
                h="26px"
                px="12px"
                borderRadius="full"
                variant="plain"
                bg={active ? UI_TOKENS.darkPill : 'transparent'}
                color={active ? 'white' : UI_TOKENS.textMuted}
                fontSize="11px"
                fontWeight={active ? '600' : '500'}
                _hover={{
                  bg: active ? UI_TOKENS.darkPillHover : UI_TOKENS.mutedBg,
                  color: active ? 'white' : UI_TOKENS.textPrimary,
                }}
                onClick={() => handleRoleSwitch(r.id)}
              >
                {r.label}
              </Button>
            )
          })}
        </HStack>
      </Flex>

      {/* 1. DASHBOARD BENTO DE CAMPAÑAS Y PROMOCIONES */}
      {view.kind === 'dashboard' && (
        <Stack gap="20px">
          <Flex justify="space-between" align="center" gap={4} flexWrap="wrap">
            <Box>
              <Text
                fontSize="22px"
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
              >
                Campañas y promociones
              </Text>
              {roleMode === 'tenant' && (
                <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                  Explora los programas activos, regístrate en su landing de suscripción e inscribe tus estaciones.
                </Text>
              )}
            </Box>

            {roleMode === 'admin' && (
              <Button
                size="sm"
                h="36px"
                px="18px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontWeight="600"
                fontSize="13px"
                gap={1.5}
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={openCreatorModal}
              >
                <LuPlus size={15} />
                Crear campaña/promoción
              </Button>
            )}
          </Flex>

          {visibleItems.length === 0 ? (
            <Box
              bg="white"
              p="40px"
              borderRadius="24px"
              textAlign="center"
              boxShadow={UI_TOKENS.cardShadow}
            >
              <Text fontSize="15px" fontWeight="600" color={UI_TOKENS.headingColor} mb="8px">
                No hay campañas ni promociones disponibles
              </Text>
              {roleMode === 'admin' && (
                <Button
                  size="sm"
                  h="36px"
                  px="18px"
                  borderRadius="full"
                  bg={UI_TOKENS.brandOrange}
                  color="white"
                  onClick={openCreatorModal}
                >
                  <LuPlus size={14} />
                  Crear campaña/promoción
                </Button>
              )}
            </Box>
          ) : (
            <Grid
              templateColumns={{
                base: '1fr',
                md: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)',
              }}
              gap="20px"
            >
              {featuredItem && (
                <GridItem rowSpan={{ base: 1, lg: 2 }}>
                  <CampaignBentoCard
                    item={featuredItem}
                    featured
                    roleMode={roleMode}
                    onOpenCard={() => openCampaignCard(featuredItem)}
                    onPrimaryAction={(cta) => handleCardPrimaryAction(featuredItem, cta)}
                    onEdit={() => openEditorModal(featuredItem)}
                    onToggleStatus={() => setStatusTarget(featuredItem)}
                    onDelete={() => setDeleteTarget(featuredItem)}
                  />
                </GridItem>
              )}

              {secondaryItems.map((item) => (
                <GridItem key={item.id}>
                  <CampaignBentoCard
                    item={item}
                    roleMode={roleMode}
                    onOpenCard={() => openCampaignCard(item)}
                    onPrimaryAction={(cta) => handleCardPrimaryAction(item, cta)}
                    onEdit={() => openEditorModal(item)}
                    onToggleStatus={() => setStatusTarget(item)}
                    onDelete={() => setDeleteTarget(item)}
                  />
                </GridItem>
              ))}
            </Grid>
          )}
        </Stack>
      )}

      {/* 2. PANTALLA LANDING DE SUSCRIPCIÓN (VISTA TENANT EMBEBIDA -> PUENTE A INSCRIPCIÓN DE ESTACIONES) */}
      {view.kind === 'subscription-landing' && landingEntity && (
        <SubscriptionTenantLanding
          key={landingEntity.id}
          campana={landingEntity}
          operadoresStore={operadoresStore}
          isAdminPreview={roleMode === 'admin'}
          onBack={() =>
            view.returnTo === 'manager' && roleMode === 'admin'
              ? setView({ kind: 'manager', id: landingEntity.id, activeSub: 'suscripciones' })
              : setView({ kind: 'dashboard' })
          }
          onSwitchToAdmin={() =>
            setView({ kind: 'manager', id: landingEntity.id, activeSub: 'suscripciones' })
          }
          onProceedToStationEnrollment={() =>
            setView({
              kind: 'enroll-wizard',
              id: landingEntity.id,
              returnTo: 'subscription-landing',
            })
          }
          onOpenStorefront={
            landingEntity.submodulos.includes('tienda')
              ? () => {
                  setStorefrontFromDashboard(true)
                  setIsStorefrontMode(true)
                  setView({
                    kind: 'manager',
                    id: landingEntity.id,
                    activeSub: 'tienda',
                    initialTiendaTab: 'front',
                  })
                }
              : undefined
          }
          onRegisterSubscription={(newRec) => {
            setItems((prev) =>
              prev.map((c) =>
                c.id === landingEntity.id
                  ? {
                      ...c,
                      suscripcionesRegistros: [newRec, ...getSubscriptionRecords(c)],
                    }
                  : c,
              ),
            )
          }}
        />
      )}

      {/* 3. FLUJO PASO A PASO: INSCRIPCIÓN DE ESTACIONES (CONECTADO DESDE LA LANDING DE SUSCRIPCIÓN) */}
      {view.kind === 'enroll-wizard' && wizardEntity && (
        <StationEnrollmentWizard
          key={wizardEntity.id}
          campana={wizardEntity}
          operadoresStore={operadoresStore}
          onCancel={() => {
            if (view.returnTo === 'subscription-landing') {
              setView({
                kind: 'subscription-landing',
                id: wizardEntity.id,
                returnTo: roleMode === 'admin' ? 'manager' : 'dashboard',
              })
            } else if (view.returnTo === 'manager' && roleMode === 'admin') {
              setView({
                kind: 'manager',
                id: wizardEntity.id,
                activeSub: wizardEntity.submodulos.includes('promociones')
                  ? 'promociones'
                  : 'suscripciones',
              })
            } else {
              setView({ kind: 'dashboard' })
            }
          }}
          onCompleteEnrollment={(selectedEdsIds) => {
            setItems((prev) =>
              prev.map((c) => {
                if (c.id !== wizardEntity.id) return c
                const existingRecords = getSubscriptionRecords(c)
                const updatedRecords =
                  existingRecords.length > 0
                    ? existingRecords.map((r, idx) =>
                        idx === 0
                          ? {
                              ...r,
                              estacionesCount: selectedEdsIds.length,
                              estado: 'Inscrito' as const,
                            }
                          : r,
                      )
                    : existingRecords
                return {
                  ...c,
                  estacionesInscritasIds: selectedEdsIds,
                  suscripcionesRegistros: updatedRecords,
                }
              }),
            )
            toaster.create({
              title: 'Inscripción confirmada',
              description: `Se registraron ${selectedEdsIds.length} estación(es) en "${wizardEntity.nombre}".`,
              type: 'success',
            })
          }}
        />
      )}

      {/* 4. GESTOR ADMINISTRATIVO DE CAMPAÑA / PROMOCIÓN */}
      {view.kind === 'manager' && managedEntity && (
        <Stack gap="18px" flex="1">
          {!(activeManagerSub === 'tienda' && isStorefrontMode) && (
            <Flex
              bg="white"
              px="24px"
              py="16px"
              borderRadius="20px"
              border="1px solid"
              borderColor="#F4F4F5"
              boxShadow={UI_TOKENS.cardShadow}
              justify="space-between"
              align="center"
              gap="16px"
              flexWrap="wrap"
            >
              <HStack gap="12px" align="center" flexWrap="wrap">
                <IconButton
                  aria-label="Volver al dashboard"
                  borderRadius="full"
                  boxSize="36px"
                  minW="36px"
                  bg={UI_TOKENS.mutedBg}
                  color={UI_TOKENS.textPrimary}
                  variant="plain"
                  _hover={{ bg: '#E4E4E7' }}
                  onClick={() => setView({ kind: 'dashboard' })}
                >
                  <LuArrowLeft size={16} />
                </IconButton>

                <Text
                  fontSize={{ base: '19px', md: '22px' }}
                  fontWeight="700"
                  color={UI_TOKENS.headingColor}
                  letterSpacing="-0.02em"
                >
                  {managedEntity.nombre}
                </Text>

                <Menu.Root>
                  <Menu.Trigger asChild>
                    <IconButton
                      aria-label="Acciones de campaña"
                      borderRadius="full"
                      boxSize="30px"
                      minW="30px"
                      variant="plain"
                      bg="transparent"
                      color={UI_TOKENS.headingColor}
                      _hover={{ bg: UI_TOKENS.mutedBg }}
                    >
                      <LuEllipsisVertical size={16} />
                    </IconButton>
                  </Menu.Trigger>
                  <Portal>
                    <Menu.Positioner zIndex={1750}>
                      <Menu.Content
                        borderRadius="14px"
                        p={1.5}
                        bg="white"
                        border="1px solid"
                        borderColor={UI_TOKENS.border}
                        boxShadow="0 10px 28px rgba(24,24,27,0.10)"
                      >
                        {managedEntity.submodulos.includes('tienda') && (
                          <Menu.Item
                            value="front-tienda"
                            borderRadius="8px"
                            fontSize="13px"
                            fontWeight="500"
                            onClick={() => {
                              setView({
                                kind: 'manager',
                                id: managedEntity.id,
                                activeSub: 'tienda',
                                initialTiendaTab: 'front',
                              })
                              setStorefrontFromDashboard(false)
                              setIsStorefrontMode(true)
                              setOpenFrontTick((t) => t + 1)
                            }}
                          >
                            <LuShoppingCart size={14} />
                            Abrir Front · Tienda
                          </Menu.Item>
                        )}
                        {hasStationSubscriptionEnabled(managedEntity) && (
                          <Menu.Item
                            value="tenant-landing"
                            borderRadius="8px"
                            fontSize="13px"
                            fontWeight="500"
                            onClick={() =>
                              setView({
                                kind: 'subscription-landing',
                                id: managedEntity.id,
                                returnTo: 'manager',
                              })
                            }
                          >
                            <LuExternalLink size={14} />
                            Abrir Landing · Vista Tenant
                          </Menu.Item>
                        )}
                        <Menu.Item
                          value="edit"
                          borderRadius="8px"
                          fontSize="13px"
                          fontWeight="500"
                          onClick={() => openEditorModal(managedEntity)}
                        >
                          <LuPencil size={14} />
                          Editar campaña/promoción
                        </Menu.Item>
                        <Menu.Item
                          value="toggle"
                          borderRadius="8px"
                          fontSize="13px"
                          fontWeight="500"
                          onClick={() => setStatusTarget(managedEntity)}
                        >
                          <LuPower size={14} />
                          {managedEntity.estado === 'activo'
                            ? 'Desactivar campaña'
                            : 'Activar campaña'}
                        </Menu.Item>
                        <Menu.Item
                          value="delete"
                          borderRadius="8px"
                          fontSize="13px"
                          fontWeight="500"
                          color={UI_TOKENS.errorText}
                          onClick={() => setDeleteTarget(managedEntity)}
                        >
                          <LuTrash2 size={14} />
                          Eliminar campaña
                        </Menu.Item>
                      </Menu.Content>
                    </Menu.Positioner>
                  </Portal>
                </Menu.Root>

                {managedSubs.length > 1 && (
                  <HStack bg="#F4F4F5" p="3px" borderRadius="full" gap="2px" ml="4px">
                    {managedSubs.map((sm) => {
                      const isSelected = activeManagerSub === sm
                      return (
                        <Button
                          key={sm}
                          size="2xs"
                          h="26px"
                          px="12px"
                          borderRadius="full"
                          variant="plain"
                          bg={isSelected ? 'white' : 'transparent'}
                          color={isSelected ? UI_TOKENS.headingColor : UI_TOKENS.textMuted}
                          boxShadow={isSelected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'}
                          fontWeight={isSelected ? '600' : '500'}
                          fontSize="11px"
                          onClick={() =>
                            setView({ kind: 'manager', id: managedEntity.id, activeSub: sm })
                          }
                        >
                          {SUBMODULE_META[sm].shortLabel}
                        </Button>
                      )
                    })}
                  </HStack>
                )}
              </HStack>

              <HStack gap={{ base: '12px', md: '22px' }} align="center" flexWrap="wrap">
                <HStack gap="6px" fontSize="13px">
                  <LuFlag size={16} color={UI_TOKENS.brandOrange} />
                  <Text color={UI_TOKENS.textMuted}>Estado</Text>
                  <Text color={UI_TOKENS.textSubtle}>·</Text>
                  <StatusPill estado={managedEntity.estado} />
                </HStack>

                <HStack gap="6px" fontSize="13px">
                  <CalendarOrangeIcon />
                  <Text color={UI_TOKENS.textMuted}>Vigencia</Text>
                  <Text color={UI_TOKENS.textSubtle}>·</Text>
                  <Text color={UI_TOKENS.textMuted} fontWeight="500">
                    {formatSpanishDate(managedEntity.fechaInicio)} -{' '}
                    {formatSpanishDate(managedEntity.fechaFin)}
                  </Text>
                </HStack>

                {activeManagerSub === 'tienda' ? (
                  <Button
                    size="sm"
                    h="36px"
                    px="16px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontWeight="600"
                    fontSize="13px"
                    gap="6px"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() => {
                      setStorefrontFromDashboard(false)
                      setIsStorefrontMode(true)
                      setOpenFrontTick((t) => t + 1)
                    }}
                  >
                    <StorefrontIcon />
                    Ir a la tienda
                  </Button>
                ) : activeManagerSub === 'suscripciones' ? (
                  <Button
                    size="sm"
                    h="36px"
                    px="16px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontWeight="600"
                    fontSize="13px"
                    gap="6px"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() =>
                      setView({
                        kind: 'subscription-landing',
                        id: managedEntity.id,
                        returnTo: 'manager',
                      })
                    }
                  >
                    <LuExternalLink size={14} />
                    Ver landing (Tenant)
                  </Button>
                ) : hasStationSubscriptionEnabled(managedEntity) ? (
                  <Button
                    size="sm"
                    h="36px"
                    px="16px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontWeight="600"
                    fontSize="13px"
                    gap="6px"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() =>
                      setView({
                        kind: 'subscription-landing',
                        id: managedEntity.id,
                        returnTo: 'manager',
                      })
                    }
                  >
                    <LuPlus size={15} />
                    Inscribir estación
                  </Button>
                ) : null}
              </HStack>
            </Flex>
          )}

          {activeManagerSub === 'promociones' ? (
            <PromocionesSubmodule campana={managedEntity} operadoresStore={operadoresStore} />
          ) : activeManagerSub === 'suscripciones' ? (
            <SuscripcionesSubmodule
              key={`${managedEntity.id}-${view.initialSuscripcionesTab ?? 'dashboard'}`}
              campana={managedEntity}
              operadoresStore={operadoresStore}
              initialTab={view.initialSuscripcionesTab ?? 'dashboard'}
              onOpenTenantLanding={() =>
                setView({
                  kind: 'subscription-landing',
                  id: managedEntity.id,
                  returnTo: 'manager',
                })
              }
              onUpdateCampana={(updater) =>
                setItems((prev) =>
                  prev.map((item) => (item.id === managedEntity.id ? updater(item) : item)),
                )
              }
            />
          ) : (
            <TiendaSubmodule
              key={`${managedEntity.id}-${view.initialTiendaTab ?? 'dashboard'}`}
              campana={managedEntity}
              initialTab={view.initialTiendaTab ?? 'dashboard'}
              openFrontSignal={openFrontTick}
              onStorefrontModeChange={setIsStorefrontMode}
              onExitStorefront={
                storefrontFromDashboard
                  ? () => {
                      setIsStorefrontMode(false)
                      setStorefrontFromDashboard(false)
                      setView({ kind: 'dashboard' })
                    }
                  : undefined
              }
              onUpdateCampana={(updater) =>
                setItems((prev) =>
                  prev.map((item) => (item.id === managedEntity.id ? updater(item) : item)),
                )
              }
            />
          )}
        </Stack>
      )}

      {/* MODAL DE CREACIÓN / EDICIÓN DE CAMPAÑA/PROMOCIÓN */}
      <Dialog.Root
        open={Boolean(builderModal)}
        onOpenChange={(e) => {
          if (!e.open) closeBuilderModalSafely()
        }}
        size="xl"
      >
        <Portal>
          <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
          <Dialog.Positioner
            p="20px"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
          >
            <Dialog.Content
              w="full"
              maxW="760px"
              p="20px"
              my="0"
              display="flex"
              flexDirection="column"
              maxH="calc(100dvh - 40px)"
              overflow="hidden"
              borderRadius="24px"
              border="1px solid"
              borderColor="rgba(255, 255, 255, 0.8)"
              boxShadow="0 20px 50px rgba(24, 24, 27, 0.14)"
              bg="var(--zonad-canvas-bg)"
              backgroundImage="var(--zonad-canvas-gradient)"
            >
              <Flex align="center" gap="12px" mb="16px" flexShrink={0}>
                <IconButton
                  aria-label="Volver"
                  borderRadius="full"
                  boxSize="36px"
                  minW="36px"
                  bg="white"
                  color={UI_TOKENS.textPrimary}
                  variant="plain"
                  boxShadow="0 2px 8px rgba(24, 24, 27, 0.06)"
                  onClick={closeBuilderModalSafely}
                >
                  <LuArrowLeft size={16} />
                </IconButton>
                <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                  {builderModal?.mode === 'edit'
                    ? 'Editar campaña/promoción'
                    : 'Crear campaña/promoción'}
                </Dialog.Title>
              </Flex>

              <Dialog.Body p="0" flex="1" minH="0" overflowY="auto">
                <Stack gap="14px">
                  {builderError && (
                    <Flex
                      p="10px 12px"
                      borderRadius="10px"
                      bg={UI_TOKENS.errorBg}
                      color={UI_TOKENS.errorText}
                      fontSize="12px"
                      fontWeight="500"
                      align="center"
                      gap={2}
                    >
                      <LuShieldAlert size={14} />
                      <Text as="span">{builderError}</Text>
                    </Flex>
                  )}

                  {/* Tarjeta 1: Información General y Piezas Gráficas */}
                  <Box
                    bg="white"
                    borderRadius="20px"
                    p="20px"
                    boxShadow="0 2px 12px rgba(24, 24, 27, 0.03)"
                  >
                    <Stack gap="18px">
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                        <Box>
                          <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                            Clasificación
                          </Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              h="42px"
                              fontSize="14px"
                              borderRadius="8px"
                              value={draft.tipo}
                              onChange={(e) => {
                                setDirtyBuilder(true)
                                setDraft({ ...draft, tipo: e.target.value as CampanaTipo })
                              }}
                            >
                              <option value="campana">Campaña / Promoción</option>
                              <option value="programa">Programa permanente</option>
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                            Nombre de la campaña/promoción
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            value={draft.nombre}
                            onChange={(e) => {
                              setDirtyBuilder(true)
                              setBuilderError('')
                              setDraft({ ...draft, nombre: e.target.value })
                            }}
                            placeholder="Ej. Gana con Primax 2026"
                          />
                        </Box>

                        <Box gridColumn="1 / -1">
                          <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                            Descripción
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            value={draft.descripcion}
                            onChange={(e) => {
                              setDirtyBuilder(true)
                              setDraft({ ...draft, descripcion: e.target.value })
                            }}
                            placeholder="Campaña promocional para las estaciones de servicio Primax en Colombia"
                          />
                        </Box>

                        <Box>
                          <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                            Fecha de inicio
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            type="date"
                            value={draft.fechaInicio}
                            onChange={(e) => {
                              setDirtyBuilder(true)
                              setDraft({ ...draft, fechaInicio: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                            Fecha de cierre
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            type="date"
                            value={draft.fechaFin}
                            onChange={(e) => {
                              setDirtyBuilder(true)
                              setDraft({ ...draft, fechaFin: e.target.value })
                            }}
                          />
                        </Box>
                      </SimpleGrid>

                      <Box pt="16px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Text
                          fontSize="15px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="12px"
                        >
                          Imágenes de campaña
                        </Text>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px" mb="14px">
                          <ImageUploadField
                            label="Imagen para Desktop"
                            hint="Formato horizontal recomendado (1200 × 675 px)"
                            value={draft.imagenDesktopUrl}
                            fileName={draft.imagenDesktopName}
                            onSelectFile={(dataUrl, name) => {
                              setDirtyBuilder(true)
                              setDraft((prev) => ({
                                ...prev,
                                imagenDesktopUrl: dataUrl,
                                imagenDesktopName: name,
                              }))
                            }}
                            onClear={() => {
                              setDirtyBuilder(true)
                              setDraft((prev) => ({
                                ...prev,
                                imagenDesktopUrl: '',
                                imagenDesktopName: '',
                              }))
                            }}
                          />

                          <ImageUploadField
                            label="Imagen para Mobile"
                            hint="Formato vertical/móvil recomendado (800 × 1000 px)"
                            value={draft.imagenMobileUrl}
                            fileName={draft.imagenMobileName}
                            onSelectFile={(dataUrl, name) => {
                              setDirtyBuilder(true)
                              setDraft((prev) => ({
                                ...prev,
                                imagenMobileUrl: dataUrl,
                                imagenMobileName: name,
                              }))
                            }}
                            onClear={() => {
                              setDirtyBuilder(true)
                              setDraft((prev) => ({
                                ...prev,
                                imagenMobileUrl: '',
                                imagenMobileName: '',
                              }))
                            }}
                          />
                        </SimpleGrid>

                        <Flex
                          p="12px 14px"
                          borderRadius="12px"
                          bg={draft.destacada ? UI_TOKENS.brandOrangeSoft : UI_TOKENS.subCardBg}
                          border="1px solid"
                          borderColor={draft.destacada ? UI_TOKENS.brandOrange : UI_TOKENS.rowBorder}
                          justify="space-between"
                          align="center"
                          gap="12px"
                          mb="12px"
                        >
                          <HStack gap="10px">
                            <LuStar
                              size={16}
                              color={draft.destacada ? UI_TOKENS.brandOrange : UI_TOKENS.textMuted}
                            />
                            <Box>
                              <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                                Campaña destacada
                              </Text>
                              <Text fontSize="11px" color={UI_TOKENS.textMuted}>
                                Ubica esta campaña en el banner principal izquierdo y habilita la imagen de banner destacado.
                              </Text>
                            </Box>
                          </HStack>

                          <Switch.Root
                            colorPalette="orange"
                            checked={draft.destacada}
                            onCheckedChange={(e) => {
                              setDirtyBuilder(true)
                              setDraft((prev) => ({ ...prev, destacada: Boolean(e.checked) }))
                            }}
                          >
                            <Switch.HiddenInput />
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                          </Switch.Root>
                        </Flex>

                        <ImageUploadField
                          label="Imagen de banner destacado"
                          hint="Formato vertical destacado (720 × 1080 px)"
                          disabled={!draft.destacada}
                          disabledMessage="Activa el switch de «Campaña destacada» para habilitar este campo"
                          value={draft.bannerDestacadoUrl}
                          fileName={draft.bannerDestacadoName}
                          onSelectFile={(dataUrl, name) => {
                            setDirtyBuilder(true)
                            setDraft((prev) => ({
                              ...prev,
                              bannerDestacadoUrl: dataUrl,
                              bannerDestacadoName: name,
                            }))
                          }}
                          onClear={() => {
                            setDirtyBuilder(true)
                            setDraft((prev) => ({
                              ...prev,
                              bannerDestacadoUrl: '',
                              bannerDestacadoName: '',
                            }))
                          }}
                        />
                      </Box>
                    </Stack>
                  </Box>

                  {/* Tarjeta 2: Activación de Módulos con Switch (pueden activarse solos o combinados) */}
                  <Box
                    bg="white"
                    borderRadius="20px"
                    p="20px"
                    boxShadow="0 2px 12px rgba(24, 24, 27, 0.03)"
                  >
                    <HStack gap="8px" mb="4px">
                      <LuLayers size={16} color={UI_TOKENS.brandOrange} />
                      <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                        Módulos conectados ({draft.submodulos.length})
                      </Text>
                    </HStack>
                    <Text fontSize="12px" color={UI_TOKENS.textMuted} mb="14px">
                      Puedes activar el Módulo de Suscripciones solo o acompañado con Promociones y/o Tienda.
                    </Text>

                    <Stack gap="10px">
                      {(['promociones', 'suscripciones', 'tienda'] as SubmoduloId[]).map((sm) => {
                        const connected = draft.submodulos.includes(sm)
                        const meta = SUBMODULE_META[sm]
                        return (
                          <Box
                            key={sm}
                            borderRadius="14px"
                            border="1px solid"
                            borderColor={connected ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                            bg={connected ? UI_TOKENS.brandOrangeSoft : 'white'}
                            transition="all 0.15s ease"
                            overflow="hidden"
                          >
                            <Flex
                              p="14px 16px"
                              justify="space-between"
                              align="center"
                              gap="14px"
                            >
                              <HStack gap="12px" align="flex-start" minW={0}>
                                <Flex
                                  boxSize="34px"
                                  borderRadius="10px"
                                  bg={connected ? UI_TOKENS.brandOrange : UI_TOKENS.mutedBg}
                                  color={connected ? 'white' : UI_TOKENS.headingColor}
                                  align="center"
                                  justify="center"
                                  flexShrink={0}
                                  mt="2px"
                                >
                                  {sm === 'promociones' ? (
                                    <LuTag size={16} />
                                  ) : sm === 'suscripciones' ? (
                                    <LuFuel size={16} />
                                  ) : (
                                    <LuShoppingCart size={16} />
                                  )}
                                </Flex>
                                <Box minW={0}>
                                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                                    {meta.label}
                                  </Text>
                                  <Text fontSize="12px" color={UI_TOKENS.textMuted} lineHeight="1.4">
                                    {meta.description}
                                  </Text>
                                </Box>
                              </HStack>

                              <Switch.Root
                                colorPalette="orange"
                                checked={connected}
                                onCheckedChange={(e) => setSubmoduleSwitch(sm, Boolean(e.checked))}
                              >
                                <Switch.HiddenInput />
                                <Switch.Control>
                                  <Switch.Thumb />
                                </Switch.Control>
                              </Switch.Root>
                            </Flex>

                            {/* Apartado de configuración de la Landing propia cuando Suscripciones está activo */}
                            {sm === 'suscripciones' && connected && (
                              <Box
                                mx="14px"
                                mb="14px"
                                p="16px"
                                borderRadius="12px"
                                bg="white"
                                border="1px solid"
                                borderColor="rgba(255, 105, 0, 0.25)"
                              >
                                <Text
                                  fontSize="13px"
                                  fontWeight="700"
                                  color={UI_TOKENS.headingColor}
                                  mb="4px"
                                >
                                  Landing del Módulo de Suscripciones (Vista Tenant)
                                </Text>
                                <Text fontSize="11px" color={UI_TOKENS.textMuted} mb="12px">
                                  Configura aquí la portada y el sistema de suscripción a embeber que verá el tenant antes de pasar a la inscripción de estaciones.
                                </Text>

                                <Stack gap="10px">
                                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        Título de la landing
                                      </Text>
                                      <Input
                                        h="38px"
                                        px="12px"
                                        fontSize="13px"
                                        borderRadius="8px"
                                        bg="white"
                                        border="1px solid"
                                        borderColor={UI_TOKENS.border}
                                        value={draft.landingTitulo}
                                        onChange={(e) => {
                                          setDirtyBuilder(true)
                                          setDraft({ ...draft, landingTitulo: e.target.value })
                                        }}
                                        placeholder={`Suscríbete a ${draft.nombre || 'la campaña'}`}
                                      />
                                    </Box>

                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        Sistema de suscripción a embeber
                                      </Text>
                                      <NativeSelect.Root>
                                        <NativeSelect.Field
                                          h="38px"
                                          fontSize="13px"
                                          borderRadius="8px"
                                          value={draft.landingEmbedMode}
                                          onChange={(e) => {
                                            setDirtyBuilder(true)
                                            setDraft({
                                              ...draft,
                                              landingEmbedMode:
                                                e.target.value as SubscriptionEmbedMode,
                                            })
                                          }}
                                        >
                                          <option value="widget">Widget integrado (Demo)</option>
                                          <option value="url">URL externa (iFrame)</option>
                                          <option value="html">Código HTML / Script embebido</option>
                                        </NativeSelect.Field>
                                        <NativeSelect.Indicator />
                                      </NativeSelect.Root>
                                    </Box>
                                  </SimpleGrid>

                                  {draft.landingEmbedMode === 'url' && (
                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        URL del sistema de suscripción embebido
                                      </Text>
                                      <Input
                                        h="38px"
                                        px="12px"
                                        fontSize="13px"
                                        borderRadius="8px"
                                        bg="white"
                                        border="1px solid"
                                        borderColor={UI_TOKENS.border}
                                        value={draft.landingEmbedUrl}
                                        onChange={(e) => {
                                          setDirtyBuilder(true)
                                          setDraft({ ...draft, landingEmbedUrl: e.target.value })
                                        }}
                                        placeholder="https://suscripciones.primax.com.co/embed/..."
                                      />
                                    </Box>
                                  )}

                                  {draft.landingEmbedMode === 'html' && (
                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        Código HTML / &lt;iframe&gt; a embeber
                                      </Text>
                                      <Textarea
                                        p="10px"
                                        fontFamily="mono"
                                        fontSize="12px"
                                        borderRadius="8px"
                                        bg="white"
                                        border="1px solid"
                                        borderColor={UI_TOKENS.border}
                                        rows={3}
                                        value={draft.landingEmbedHtml}
                                        onChange={(e) => {
                                          setDirtyBuilder(true)
                                          setDraft({ ...draft, landingEmbedHtml: e.target.value })
                                        }}
                                        placeholder='<iframe src="https://..." width="100%" height="420"></iframe>'
                                      />
                                    </Box>
                                  )}

                                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        Descripción corta para el tenant
                                      </Text>
                                      <Input
                                        h="38px"
                                        px="12px"
                                        fontSize="13px"
                                        borderRadius="8px"
                                        bg="white"
                                        border="1px solid"
                                        borderColor={UI_TOKENS.border}
                                        value={draft.landingSubtitulo}
                                        onChange={(e) => {
                                          setDirtyBuilder(true)
                                          setDraft({ ...draft, landingSubtitulo: e.target.value })
                                        }}
                                      />
                                    </Box>

                                    <Box>
                                      <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.headingColor} mb="4px">
                                        Botón hacia inscripción de estaciones
                                      </Text>
                                      <Input
                                        h="38px"
                                        px="12px"
                                        fontSize="13px"
                                        borderRadius="8px"
                                        bg="white"
                                        border="1px solid"
                                        borderColor={UI_TOKENS.border}
                                        value={draft.landingCtaLabel}
                                        onChange={(e) => {
                                          setDirtyBuilder(true)
                                          setDraft({ ...draft, landingCtaLabel: e.target.value })
                                        }}
                                      />
                                    </Box>
                                  </SimpleGrid>
                                </Stack>
                              </Box>
                            )}
                          </Box>
                        )
                      })}
                    </Stack>
                  </Box>
                </Stack>
              </Dialog.Body>

              <Flex justify="flex-end" align="center" gap="10px" mt="16px" flexShrink={0}>
                <Button
                  size="sm"
                  h="36px"
                  px="18px"
                  borderRadius="full"
                  variant="plain"
                  bg="white"
                  color={UI_TOKENS.textPrimary}
                  fontSize="13px"
                  boxShadow="0 2px 8px rgba(24, 24, 27, 0.06)"
                  onClick={closeBuilderModalSafely}
                >
                  Volver
                </Button>
                <Button
                  size="sm"
                  h="36px"
                  px="20px"
                  borderRadius="full"
                  bg={UI_TOKENS.brandOrange}
                  color="white"
                  fontSize="13px"
                  fontWeight="600"
                  _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                  onClick={handleSaveBuilder}
                >
                  {builderModal?.mode === 'edit'
                    ? 'Guardar cambios'
                    : 'Crear campaña/promoción'}
                </Button>
              </Flex>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* MODAL DE DESACTIVACIÓN / ACTIVACIÓN */}
      <Dialog.Root
        open={Boolean(statusTarget)}
        onOpenChange={(e) => {
          if (!e.open) setStatusTarget(null)
        }}
      >
        <Portal>
          <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
          <Dialog.Positioner
            p="20px"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
          >
            <Dialog.Content
              w="full"
              maxW="480px"
              p="20px"
              my="0"
              display="flex"
              flexDirection="column"
              maxH="calc(100dvh - 40px)"
              overflow="hidden"
              borderRadius="24px"
              border="1px solid"
              borderColor="rgba(255, 255, 255, 0.8)"
              boxShadow="0 20px 50px rgba(24, 24, 27, 0.14)"
              bg="var(--zonad-canvas-bg)"
              backgroundImage="var(--zonad-canvas-gradient)"
            >
              {statusTarget && (
                <>
                  <Flex align="center" gap="12px" mb="16px">
                    <IconButton
                      aria-label="Volver"
                      borderRadius="full"
                      boxSize="36px"
                      bg="white"
                      variant="plain"
                      onClick={() => setStatusTarget(null)}
                    >
                      <LuArrowLeft size={16} />
                    </IconButton>
                    <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      {statusTarget.estado === 'activo'
                        ? 'Desactivar campaña/promoción'
                        : 'Activar campaña/promoción'}
                    </Dialog.Title>
                  </Flex>
                  <Dialog.Body p="0">
                    <Box bg="white" borderRadius="20px" p="20px">
                      <Text fontSize="15px" fontWeight="700" mb="6px">
                        {statusTarget.nombre}
                      </Text>
                      <Text fontSize="13px" color={UI_TOKENS.textMuted} mb="12px">
                        {statusTarget.estado === 'activo'
                          ? 'Se pausará la recepción de nuevos canjes, suscripciones y compras en los módulos conectados sin perder el histórico.'
                          : 'Se reanudará inmediatamente la operación en todos sus módulos conectados.'}
                      </Text>
                      <SubmoduleBadges submodulos={statusTarget.submodulos} />
                    </Box>
                  </Dialog.Body>
                  <Flex justify="flex-end" gap="10px" mt="16px">
                    <Button
                      size="sm"
                      h="36px"
                      px="18px"
                      borderRadius="full"
                      variant="plain"
                      bg="white"
                      onClick={() => setStatusTarget(null)}
                    >
                      Volver
                    </Button>
                    <Button
                      size="sm"
                      h="36px"
                      px="20px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      onClick={() => {
                        const nextState = statusTarget.estado === 'activo' ? 'inactivo' : 'activo'
                        setItems((prev) =>
                          prev.map((c) =>
                            c.id === statusTarget.id ? { ...c, estado: nextState } : c,
                          ),
                        )
                        toaster.create({
                          title: `Estado actualizado a ${nextState}`,
                          type: 'success',
                        })
                        setStatusTarget(null)
                      }}
                    >
                      {statusTarget.estado === 'activo' ? 'Desactivar' : 'Activar'}
                    </Button>
                  </Flex>
                </>
              )}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* MODAL DE ELIMINACIÓN */}
      <Dialog.Root
        open={Boolean(deleteTarget)}
        onOpenChange={(e) => {
          if (!e.open) setDeleteTarget(null)
        }}
      >
        <Portal>
          <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
          <Dialog.Positioner
            p="20px"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
          >
            <Dialog.Content
              w="full"
              maxW="480px"
              p="20px"
              my="0"
              display="flex"
              flexDirection="column"
              maxH="calc(100dvh - 40px)"
              overflow="hidden"
              borderRadius="24px"
              border="1px solid"
              borderColor="rgba(255, 255, 255, 0.8)"
              boxShadow="0 20px 50px rgba(24, 24, 27, 0.14)"
              bg="var(--zonad-canvas-bg)"
              backgroundImage="var(--zonad-canvas-gradient)"
            >
              {deleteTarget && (
                <>
                  <Flex align="center" gap="12px" mb="16px">
                    <IconButton
                      aria-label="Volver"
                      borderRadius="full"
                      boxSize="36px"
                      bg="white"
                      variant="plain"
                      onClick={() => setDeleteTarget(null)}
                    >
                      <LuArrowLeft size={16} />
                    </IconButton>
                    <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Eliminar campaña/promoción
                    </Dialog.Title>
                  </Flex>
                  <Dialog.Body p="0">
                    <Box bg="white" borderRadius="20px" p="20px">
                      <Text fontSize="15px" fontWeight="700" mb="6px">
                        {deleteTarget.nombre}
                      </Text>
                      <Text fontSize="13px" color={UI_TOKENS.textMuted}>
                        Se aplicará borrado lógico a esta entidad y dejará de aparecer en el Dashboard y en el Gestor. Esta acción no se puede deshacer desde la interfaz.
                      </Text>
                    </Box>
                  </Dialog.Body>
                  <Flex justify="flex-end" gap="10px" mt="16px">
                    <Button
                      size="sm"
                      h="36px"
                      px="18px"
                      borderRadius="full"
                      variant="plain"
                      bg="white"
                      onClick={() => setDeleteTarget(null)}
                    >
                      Volver
                    </Button>
                    <Button
                      size="sm"
                      h="36px"
                      px="20px"
                      borderRadius="full"
                      bg={UI_TOKENS.errorText}
                      color="white"
                      _hover={{ bg: '#B91C1C' }}
                      onClick={() => {
                        setItems((prev) =>
                          prev.map((c) =>
                            c.id === deleteTarget.id ? { ...c, estado: 'eliminado' } : c,
                          ),
                        )
                        if (
                          (view.kind === 'manager' ||
                            view.kind === 'enroll-wizard' ||
                            view.kind === 'subscription-landing') &&
                          view.id === deleteTarget.id
                        ) {
                          setView({ kind: 'dashboard' })
                        }
                        toaster.create({
                          title: `${deleteTarget.nombre} eliminado`,
                          type: 'warning',
                        })
                        setDeleteTarget(null)
                      }}
                    >
                      Eliminar
                    </Button>
                  </Flex>
                </>
              )}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Flex>
  )
}
