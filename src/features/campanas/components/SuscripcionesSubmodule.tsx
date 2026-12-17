import { useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  Grid,
  HStack,
  IconButton,
  Image,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuCheck,
  LuDownload,
  LuExternalLink,
  LuFuel,
  LuShieldAlert,
  LuShoppingCart,
} from 'react-icons/lu'
import programaBanner from '../../../assets/programa-afiliado.jpg'
import saboresCardBg from '../../../assets/sabores-colombia-card.svg'
import { toaster } from '../../../components/ui/toaster'
import {
  AREAS_CATALOG,
  UI_TOKENS,
  formatSpanishDate,
  getAllVisibleRs,
  normalizeSearchToken,
  type OperadoresStore,
} from '../../operadores/domain'
import { MetricKpiCard, downloadCsv } from '../../operadores/components/Primitives'
import { PuntosColombiaContent } from './PuntosColombiaView'
import { HeroesDelServicioContent } from './HeroesDelServicioView'
import {
  getSubscriptionLanding,
  getSubscriptionRecords,
  resolveSubscriptionEmbedFrame,
  type CampanaEntity,
  type SubscriptionEnrollmentRecord,
  type SubscriptionLandingConfig,
} from '../domain'

const INNER_CARD_BOX = {
  bg: 'white',
  p: '20px',
  borderRadius: '16px',
  border: '1px solid',
  borderColor: '#F4F4F5',
  boxShadow: '0 1px 3px rgba(24, 24, 27, 0.02)',
} as const

const FIELD_INPUT_PROPS = {
  h: '40px',
  px: '12px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  border: '1px solid',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

const SELECT_PROPS = {
  h: '40px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

function FunnelIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  )
}

function EmbeddedSubscriptionSurface({
  campana,
  config,
  operadoresStore,
  subscribedInSession,
  onRegisterSubscription,
  compactPreview = false,
}: {
  campana: CampanaEntity
  config: SubscriptionLandingConfig
  operadoresStore: OperadoresStore
  subscribedInSession: boolean
  onRegisterSubscription?: (record: SubscriptionEnrollmentRecord) => void
  compactPreview?: boolean
}) {
  const rsList = getAllVisibleRs(operadoresStore)
  const [selectedRsId, setSelectedRsId] = useState<string>(rsList[0]?.id ?? '')
  const [dealerName, setDealerName] = useState('Mariana Ramirez Peña')
  const [dealerEmail, setDealerEmail] = useState('m.ramirez@grupoao.co')
  const [dealerPhone, setDealerPhone] = useState('3104128890')
  const [formError, setFormError] = useState('')

  const resolvedFrame = resolveSubscriptionEmbedFrame(config)
  const frameHeight = compactPreview
    ? Math.min(340, Math.max(240, config.embedHeight))
    : Math.max(300, config.embedHeight || 420)

  if (resolvedFrame.kind === 'iframe-url') {
    return (
      <Box
        borderRadius="18px"
        overflow="hidden"
        border="1px solid"
        borderColor={UI_TOKENS.border}
        bg="white"
      >
        <Flex
          px="14px"
          py="8px"
          bg="#F4F4F5"
          justify="space-between"
          align="center"
          gap="8px"
          flexWrap="wrap"
        >
          <HStack gap="8px" minW={0}>
            <Box boxSize="8px" borderRadius="full" bg="#16A34A" />
            <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} truncate>
              Sistema de suscripción embebido · {resolvedFrame.src}
            </Text>
          </HStack>
          <Button
            asChild
            size="2xs"
            h="24px"
            px="10px"
            borderRadius="full"
            variant="plain"
            bg="white"
            color={UI_TOKENS.headingColor}
            fontSize="11px"
          >
            <a href={resolvedFrame.src} target="_blank" rel="noopener noreferrer">
              Abrir en pestaña <LuExternalLink size={11} />
            </a>
          </Button>
        </Flex>
        <iframe
          title={`Suscripción ${campana.nombre}`}
          src={resolvedFrame.src}
          style={{
            width: '100%',
            height: `${frameHeight}px`,
            border: 'none',
            display: 'block',
            background: '#FFFFFF',
          }}
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
        />
      </Box>
    )
  }

  if (resolvedFrame.kind === 'iframe-srcdoc') {
    return (
      <Box
        borderRadius="18px"
        overflow="hidden"
        border="1px solid"
        borderColor={UI_TOKENS.border}
        bg="white"
      >
        <Flex px="14px" py="8px" bg="#F4F4F5" align="center" gap="8px">
          <Box boxSize="8px" borderRadius="full" bg={UI_TOKENS.brandOrange} />
          <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted}>
            Widget HTML embebido del sistema de suscripción
          </Text>
        </Flex>
        <iframe
          title={`Widget Suscripción ${campana.nombre}`}
          srcDoc={resolvedFrame.srcDoc}
          style={{
            width: '100%',
            height: `${frameHeight}px`,
            border: 'none',
            display: 'block',
            background: '#FFFFFF',
          }}
          sandbox="allow-scripts allow-forms"
        />
      </Box>
    )
  }

  const handleWidgetSubmit = () => {
    if (!dealerName.trim() || dealerName.trim().length < 3) {
      setFormError('Ingresa el nombre completo del representante o dealer.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dealerEmail.trim())) {
      setFormError('Ingresa un correo corporativo válido.')
      return
    }
    setFormError('')
    const chosenRs = rsList.find((r) => r.id === selectedRsId) ?? rsList[0]
    const parentOp = operadoresStore.operadores.find((o) => o.id === chosenRs?.operadorId)
    const firstEds = operadoresStore.estaciones.find((e) => e.razonSocialId === chosenRs?.id)

    onRegisterSubscription?.({
      id: `sub-${Date.now()}`,
      operadorNombre: parentOp?.nombre ?? 'Operador Aliado Primax',
      razonSocialNombre: chosenRs?.nombre ?? 'Razón Social Tenant',
      nit: chosenRs?.nit ?? '900.000.000-1',
      usuarioNombre: dealerName.trim(),
      correo: dealerEmail.trim(),
      area: firstEds?.area ?? AREAS_CATALOG[0],
      estacionesCount: campana.estacionesInscritasIds.length,
      fechaSuscripcion: new Date().toISOString().slice(0, 10),
      origen: 'Sistema embebido',
      estado: campana.estacionesInscritasIds.length > 0 ? 'Inscrito' : 'Pendiente EDS',
    })
  }

  return (
    <Box
      borderRadius="18px"
      border="1px solid"
      borderColor="#E4E4E7"
      bg="white"
      overflow="hidden"
      boxShadow="0 4px 18px rgba(24, 24, 27, 0.04)"
    >
      <Flex
        px="18px"
        py="10px"
        bg="#FAFAFA"
        borderBottom="1px solid"
        borderColor="#F4F4F5"
        justify="space-between"
        align="center"
        gap="8px"
        flexWrap="wrap"
      >
        <HStack gap="8px">
          <Box boxSize="8px" borderRadius="full" bg={UI_TOKENS.brandOrange} />
          <Text fontSize="12px" fontWeight="700" color={UI_TOKENS.headingColor}>
            Formulario de Suscripción · Sistema Embebido
          </Text>
        </HStack>
        <Badge
          borderRadius="full"
          px="10px"
          bg={subscribedInSession ? UI_TOKENS.successBg : UI_TOKENS.brandBlueSoft}
          color={subscribedInSession ? UI_TOKENS.successText : UI_TOKENS.brandBlue}
          fontSize="11px"
          fontWeight="600"
        >
          {subscribedInSession ? 'Tenant suscrito' : 'Registro activo'}
        </Badge>
      </Flex>

      <Box p={{ base: '16px', md: '22px' }}>
        {subscribedInSession ? (
          <Flex
            p="18px"
            borderRadius="14px"
            bg={UI_TOKENS.successBg}
            color={UI_TOKENS.successText}
            align="center"
            justify="space-between"
            gap="12px"
            flexWrap="wrap"
          >
            <HStack gap="10px">
              <Flex
                boxSize="32px"
                borderRadius="full"
                bg="white"
                color={UI_TOKENS.successText}
                align="center"
                justify="center"
                flexShrink={0}
              >
                <LuCheck size={16} />
              </Flex>
              <Box>
                <Text fontSize="14px" fontWeight="700">
                  Suscripción del tenant registrada correctamente
                </Text>
                <Text fontSize="12px" opacity={0.9}>
                  Tu organización ya quedó habilitada. Ahora continúa al paso de inscripción de estaciones.
                </Text>
              </Box>
            </HStack>
          </Flex>
        ) : (
          <Stack gap="14px">
            {formError && (
              <Flex
                p="10px 12px"
                borderRadius="10px"
                bg={UI_TOKENS.errorBg}
                color={UI_TOKENS.errorText}
                fontSize="12px"
                fontWeight="600"
                align="center"
                gap="8px"
              >
                <LuShieldAlert size={14} />
                <Text as="span">{formError}</Text>
              </Flex>
            )}

            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
              <Box>
                <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                  Razón Social / Tenant
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...SELECT_PROPS}
                    value={selectedRsId}
                    onChange={(e) => setSelectedRsId(e.target.value)}
                  >
                    {rsList.map((rs) => (
                      <option key={rs.id} value={rs.id}>
                        {rs.nombre} · NIT {rs.nit}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>

              <Box>
                <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                  Representante / Dealer responsable
                </Text>
                <Input
                  {...FIELD_INPUT_PROPS}
                  value={dealerName}
                  onChange={(e) => setDealerName(e.target.value)}
                  placeholder="Nombre completo"
                />
              </Box>

              <Box>
                <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                  Correo electrónico corporativo
                </Text>
                <Input
                  {...FIELD_INPUT_PROPS}
                  value={dealerEmail}
                  onChange={(e) => setDealerEmail(e.target.value)}
                  placeholder="correo@empresa.co"
                />
              </Box>

              <Box>
                <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                  Celular de contacto
                </Text>
                <Input
                  {...FIELD_INPUT_PROPS}
                  value={dealerPhone}
                  onChange={(e) => setDealerPhone(e.target.value)}
                  placeholder="3100000000"
                />
              </Box>
            </SimpleGrid>

            <Flex justify="flex-end" pt="4px">
              <Button
                size="sm"
                h="38px"
                px="20px"
                borderRadius="full"
                bg={UI_TOKENS.darkPill}
                color="white"
                fontSize="12px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.darkPillHover }}
                disabled={compactPreview}
                onClick={handleWidgetSubmit}
              >
                {compactPreview
                  ? 'Vista previa del botón de suscripción'
                  : 'Registrar suscripción del tenant'}
              </Button>
            </Flex>
          </Stack>
        )}
      </Box>
    </Box>
  )
}

export function SubscriptionTenantLanding({
  campana,
  operadoresStore,
  isAdminPreview = false,
  onBack,
  onSwitchToAdmin,
  onProceedToStationEnrollment,
  onOpenStorefront,
  onRegisterSubscription,
}: {
  campana: CampanaEntity
  operadoresStore: OperadoresStore
  isAdminPreview?: boolean
  onBack: () => void
  onSwitchToAdmin?: () => void
  onProceedToStationEnrollment: () => void
  onOpenStorefront?: () => void
  onRegisterSubscription: (record: SubscriptionEnrollmentRecord) => void
}) {
  const config = getSubscriptionLanding(campana)
  const [subscribedInSession, setSubscribedInSession] = useState(false)

  const bannerSrc =
    campana.imagenDesktopUrl || campana.bannerDestacadoUrl || programaBanner || saboresCardBg
  const canProceedToStations = !config.requiereSuscripcionPrevia || subscribedInSession

  return (
    <Stack gap="20px" flex="1">
      {/* Barra superior limpia para el Tenant */}
      <Flex justify="space-between" align="center" gap="12px" flexWrap="wrap">
        <HStack gap="12px" align="center">
          <IconButton
            aria-label="Volver"
            borderRadius="full"
            boxSize="36px"
            minW="36px"
            bg="white"
            color={UI_TOKENS.textPrimary}
            variant="plain"
            boxShadow={UI_TOKENS.cardShadow}
            _hover={{ bg: UI_TOKENS.mutedBg }}
            onClick={onBack}
          >
            <LuArrowLeft size={16} />
          </IconButton>

          <Box>
            <HStack gap="8px" flexWrap="wrap">
              <Text
                fontSize={{ base: '19px', md: '23px' }}
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
              >
                {campana.nombre}
              </Text>
              <Badge
                borderRadius="full"
                px="10px"
                h="22px"
                bg="#C9CBF6"
                color="#1E22AA"
                fontSize="11px"
                fontWeight="600"
                textTransform="none"
              >
                Portal de Suscripción · Tenant
              </Badge>
            </HStack>
          </Box>
        </HStack>

        <HStack gap="10px" flexWrap="wrap">
          {campana.submodulos.includes('tienda') && onOpenStorefront && (
            <Button
              size="xs"
              h="36px"
              px="16px"
              borderRadius="full"
              variant="plain"
              bg="white"
              color={UI_TOKENS.headingColor}
              fontSize="12px"
              fontWeight="600"
              gap="6px"
              boxShadow={UI_TOKENS.cardShadow}
              _hover={{ bg: UI_TOKENS.mutedBg }}
              onClick={onOpenStorefront}
            >
              <LuShoppingCart size={14} />
              Ir a Tienda de campaña
            </Button>
          )}

          {isAdminPreview && onSwitchToAdmin && (
            <Button
              size="xs"
              h="36px"
              px="16px"
              borderRadius="full"
              variant="plain"
              bg={UI_TOKENS.darkPill}
              color="white"
              fontSize="12px"
              fontWeight="600"
              _hover={{ bg: UI_TOKENS.darkPillHover }}
              onClick={onSwitchToAdmin}
            >
              Volver a vista Administrador
            </Button>
          )}
        </HStack>
      </Flex>

      {/* Contenedor principal de la Landing del Tenant */}
      <Box
        bg="white"
        p={{ base: '18px', md: '28px' }}
        borderRadius="24px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Stack gap="24px">
          {campana.id === 'prog-1' ? (
            <PuntosColombiaContent />
          ) : campana.id === 'camp-heroes' ? (
            <HeroesDelServicioContent />
          ) : (
            <>
          {/* Hero visual + Propuesta de valor */}
          <Grid
            templateColumns={{ base: '1fr', lg: '1.15fr 0.85fr' }}
            gap="22px"
            alignItems="center"
          >
            <Stack gap="14px">
              <HStack gap="8px" flexWrap="wrap">
                <Badge
                  borderRadius="full"
                  px="12px"
                  h="24px"
                  bg={UI_TOKENS.brandOrangeSoft}
                  color={UI_TOKENS.brandOrange}
                  fontSize="11px"
                  fontWeight="700"
                  textTransform="none"
                >
                  Vigencia: {formatSpanishDate(campana.fechaInicio)} -{' '}
                  {formatSpanishDate(campana.fechaFin)}
                </Badge>
                <Badge
                  borderRadius="full"
                  px="10px"
                  h="24px"
                  bg={UI_TOKENS.mutedBg}
                  color={UI_TOKENS.headingColor}
                  fontSize="11px"
                  fontWeight="600"
                  textTransform="none"
                >
                  {campana.areaCobertura}
                </Badge>
              </HStack>

              <Text
                fontSize={{ base: '24px', md: '30px' }}
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                lineHeight="1.15"
                letterSpacing="-0.02em"
              >
                {config.titulo}
              </Text>

              <Text fontSize="14px" color={UI_TOKENS.textMuted} lineHeight="1.55">
                {config.subtitulo}
              </Text>

              {config.beneficios.length > 0 && (
                <Stack gap="8px" pt="4px">
                  {config.beneficios.map((ben, idx) => (
                    <HStack key={`${ben}-${idx}`} gap="10px" align="flex-start">
                      <Flex
                        boxSize="20px"
                        minW="20px"
                        borderRadius="full"
                        bg={UI_TOKENS.brandOrangeSoft}
                        color={UI_TOKENS.brandOrange}
                        align="center"
                        justify="center"
                        mt="1px"
                      >
                        <LuCheck size={12} />
                      </Flex>
                      <Text fontSize="13px" color={UI_TOKENS.textPrimary} fontWeight="500">
                        {ben}
                      </Text>
                    </HStack>
                  ))}
                </Stack>
              )}
            </Stack>

            <Box
              h={{ base: '200px', md: '260px' }}
              w="full"
              borderRadius="20px"
              overflow="hidden"
              bg="#FAF4EC"
              boxShadow="0 10px 26px rgba(24, 24, 27, 0.08)"
            >
              <Image
                src={bannerSrc}
                alt={campana.nombre}
                w="full"
                h="full"
                objectFit="cover"
                userSelect="none"
                draggable={false}
              />
            </Box>
          </Grid>

          {/* Sistema de Suscripción Embebido */}
          <Box>
            <EmbeddedSubscriptionSurface
              campana={campana}
              config={config}
              operadoresStore={operadoresStore}
              subscribedInSession={subscribedInSession}
              onRegisterSubscription={(record) => {
                setSubscribedInSession(true)
                onRegisterSubscription(record)
                toaster.create({
                  title: 'Suscripción registrada',
                  description: 'Ahora puedes vincular tus estaciones de servicio.',
                  type: 'success',
                })
              }}
            />
          </Box>
            </>
          )}

          {/* Puente directo hacia la pantalla de Inscripción de Estaciones */}
          <Flex
            p={{ base: '16px', md: '20px 24px' }}
            borderRadius="18px"
            bg={UI_TOKENS.brandOrangeSoft}
            border="1px solid"
            borderColor="rgba(255, 105, 0, 0.28)"
            justify="space-between"
            align="center"
            gap="16px"
            flexWrap="wrap"
          >
            <HStack gap="12px" align="center">
              <Flex
                boxSize="42px"
                minW="42px"
                borderRadius="12px"
                bg={UI_TOKENS.brandOrange}
                color="white"
                align="center"
                justify="center"
              >
                <LuFuel size={20} />
              </Flex>
              <Box>
                <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                  Siguiente paso · Inscripción de Estaciones (EDS)
                </Text>
                <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                  {!canProceedToStations
                    ? 'Completa primero el formulario del sistema de suscripción embebido arriba para desbloquear la selección de estaciones.'
                    : campana.estacionesInscritasIds.length > 0
                      ? `Actualmente cuentas con ${campana.estacionesInscritasIds.length} estación(es) inscrita(s). Puedes revisar o inscribir nuevas EDS.`
                      : 'Selecciona las estaciones participantes, acepta términos y firma digitalmente tu inscripción.'}
                </Text>
              </Box>
            </HStack>

            <Button
              size="sm"
              h="40px"
              px="22px"
              borderRadius="full"
              bg={UI_TOKENS.brandOrange}
              color="white"
              fontSize="13px"
              fontWeight="600"
              gap="6px"
              disabled={!canProceedToStations}
              _hover={{ bg: UI_TOKENS.brandOrangeHover }}
              onClick={onProceedToStationEnrollment}
            >
              {config.ctaInscripcionLabel || 'Continuar a inscripción de estaciones'}
            </Button>
          </Flex>
        </Stack>
      </Box>
    </Stack>
  )
}

export function SuscripcionesSubmodule({
  campana,
  operadoresStore,
}: {
  campana: CampanaEntity
  operadoresStore: OperadoresStore
}) {
  const [filterModalOpen, setFilterModalOpen] = useState(false)

  // Filtros de vista Administrador
  const [filterDraft, setFilterDraft] = useState({
    query: '',
    area: '',
    estado: '' as '' | 'Inscrito' | 'Pendiente EDS',
  })
  const [filterApplied, setFilterApplied] = useState({
    query: '',
    area: '',
    estado: '' as '' | 'Inscrito' | 'Pendiente EDS',
  })

  void operadoresStore
  const allRecords = getSubscriptionRecords(campana)
  const activeFilterCount = Object.values(filterApplied).filter(Boolean).length

  const filteredRecords = allRecords.filter((rec) => {
    if (filterApplied.area && rec.area !== filterApplied.area) return false
    if (filterApplied.estado && rec.estado !== filterApplied.estado) return false
    if (filterApplied.query.trim()) {
      const q = normalizeSearchToken(filterApplied.query)
      const hit =
        normalizeSearchToken(rec.operadorNombre).includes(q) ||
        normalizeSearchToken(rec.razonSocialNombre).includes(q) ||
        normalizeSearchToken(rec.nit).includes(q) ||
        normalizeSearchToken(rec.usuarioNombre).includes(q) ||
        normalizeSearchToken(rec.correo).includes(q)
      if (!hit) return false
    }
    return true
  })

  const totalUsuariosInscritos = filteredRecords.length
  const totalEdsSuscritas =
    activeFilterCount === 0
      ? Math.max(
          campana.estacionesInscritasIds.length,
          filteredRecords.reduce((acc, r) => acc + r.estacionesCount, 0),
        )
      : filteredRecords.reduce((acc, r) => acc + r.estacionesCount, 0)
  const pendientesEdsCount = filteredRecords.filter((r) => r.estado === 'Pendiente EDS').length
  const conversionPct =
    totalUsuariosInscritos > 0
      ? Math.round(((totalUsuariosInscritos - pendientesEdsCount) / totalUsuariosInscritos) * 100)
      : 0

  const clearFilters = () => {
    const empty = { query: '', area: '', estado: '' as const }
    setFilterDraft(empty)
    setFilterApplied(empty)
    setFilterModalOpen(false)
  }

  return (
    <>
      <Box
        bg="white"
        p={{ base: '16px', md: '24px' }}
        borderRadius="24px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Stack gap="20px">
          {/* Barra superior del módulo: Dashboard + Filtros */}
          <Flex justify="space-between" align="center" gap="12px" flexWrap="wrap">
            <HStack bg="#F4F4F5" p="4px" borderRadius="full" gap="2px" display="inline-flex">
              <Button
                size="xs"
                h="34px"
                px="18px"
                borderRadius="full"
                variant="plain"
                bg={UI_TOKENS.darkPill}
                color="white"
                fontWeight="600"
                fontSize="13px"
                _hover={{ bg: UI_TOKENS.darkPillHover, color: 'white' }}
              >
                Dashboard
              </Button>
            </HStack>

            <HStack gap="8px" align="center" flexWrap="wrap">
              {activeFilterCount > 0 && (
                <Button
                  size="xs"
                  h="36px"
                  px="14px"
                  borderRadius="full"
                  variant="plain"
                  bg={UI_TOKENS.brandOrangeSoft}
                  color={UI_TOKENS.brandOrange}
                  fontWeight="600"
                  fontSize="12px"
                  _hover={{ bg: '#FFDAC0' }}
                  onClick={clearFilters}
                >
                  Limpiar filtros
                </Button>
              )}

              <Button
                size="xs"
                h="36px"
                px="16px"
                borderRadius="full"
                variant="plain"
                bg={UI_TOKENS.darkPill}
                color="white"
                fontWeight="500"
                fontSize="13px"
                gap="7px"
                _hover={{ bg: UI_TOKENS.darkPillHover }}
                onClick={() => {
                  setFilterDraft(filterApplied)
                  setFilterModalOpen(true)
                }}
              >
                <FunnelIcon />
                <Text as="span">Filtros</Text>
                {activeFilterCount > 0 && (
                  <Badge
                    borderRadius="full"
                    px="6px"
                    h="18px"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="10px"
                    fontWeight="700"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </HStack>
          </Flex>

          {/* VISTA ADMINISTRADOR: MÉTRICAS E INSCRITOS */}
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="16px">
                <MetricKpiCard
                  highlighted
                  label="Usuarios inscritos"
                  value={totalUsuariosInscritos}
                />
                <MetricKpiCard
                  flat
                  label="Estaciones (EDS) inscritas"
                  value={totalEdsSuscritas}
                />
                <MetricKpiCard
                  flat
                  label="Pendientes de EDS"
                  value={pendientesEdsCount}
                />
                <MetricKpiCard
                  flat
                  label="Conversión a EDS"
                  value={`${conversionPct}%`}
                />
              </SimpleGrid>

              {/* Resumen por Zona */}
              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="12px" gap="8px" flexWrap="wrap">
                  <Box>
                    <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Inscripciones por zona comercial
                    </Text>
                    <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                      Distribución de tenants suscritos a través de la landing embebida
                    </Text>
                  </Box>

                </Flex>

                <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap="12px">
                  {AREAS_CATALOG.map((area) => {
                    const count = filteredRecords.filter((r) => r.area === area).length
                    const pct =
                      totalUsuariosInscritos > 0
                        ? Math.round((count / totalUsuariosInscritos) * 100)
                        : 0
                    return (
                      <Box key={area} p="14px" borderRadius="12px" bg={UI_TOKENS.subCardBg}>
                        <Flex justify="space-between" align="center" mb="6px">
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor}>
                            {area}
                          </Text>
                          <Badge
                            borderRadius="full"
                            px="8px"
                            bg={UI_TOKENS.brandOrangeSoft}
                            color={UI_TOKENS.brandOrange}
                            fontSize="11px"
                          >
                            {pct}%
                          </Badge>
                        </Flex>
                        <Text
                          fontSize="22px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="8px"
                        >
                          {count}
                        </Text>
                        <Box h="6px" w="full" bg="#E4E4E7" borderRadius="full" overflow="hidden">
                          <Box
                            h="full"
                            w={`${pct}%`}
                            bg={UI_TOKENS.brandOrange}
                            borderRadius="full"
                          />
                        </Box>
                      </Box>
                    )
                  })}
                </SimpleGrid>
              </Box>

              {/* Tabla de Usuarios / Tenants Inscritos */}
              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="14px" gap="12px" flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Usuarios y Tenants inscritos ({filteredRecords.length})
                  </Text>

                  <Button
                    size="xs"
                    h="32px"
                    px="14px"
                    borderRadius="full"
                    variant="plain"
                    bg={UI_TOKENS.mutedBg}
                    color={UI_TOKENS.textPrimary}
                    fontSize="12px"
                    fontWeight="500"
                    gap="6px"
                    _hover={{ bg: '#E4E4E7' }}
                    onClick={() => {
                      downloadCsv(
                        `suscripciones-${campana.id}.csv`,
                        [
                          'Operador',
                          'Razón Social',
                          'NIT',
                          'Usuario / Dealer',
                          'Correo',
                          'Zona',
                          'EDS Inscritas',
                          'Fecha',
                          'Estado',
                        ],
                        filteredRecords.map((r) => [
                          r.operadorNombre,
                          r.razonSocialNombre,
                          r.nit,
                          r.usuarioNombre,
                          r.correo,
                          r.area,
                          r.estacionesCount,
                          r.fechaSuscripcion,
                          r.estado,
                        ]),
                      )
                      toaster.create({
                        title: 'Listado de suscritos exportado',
                        type: 'success',
                      })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                {filteredRecords.length === 0 ? (
                  <Text py="24px" textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                    No se encontraron suscripciones con los filtros actuales.
                  </Text>
                ) : (
                  <Table.ScrollArea>
                    <Table.Root size="sm">
                      <Table.Header>
                        <Table.Row bg="transparent">
                          {[
                            'Tenant / Razón Social',
                            'Usuario inscrito',
                            'Zona',
                            'EDS vinculadas',
                            'Origen',
                            'Fecha',
                            'Estado',
                          ].map((col, i, arr) => (
                            <Table.ColumnHeader
                              key={col}
                              h="44px"
                              py="0"
                              px="14px"
                              bg="#F4F4F5"
                              borderBottom="none"
                              borderLeftRadius={i === 0 ? '8px' : undefined}
                              borderRightRadius={i === arr.length - 1 ? '8px' : undefined}
                              fontSize="12px"
                              fontWeight="500"
                              color={UI_TOKENS.headingColor}
                            >
                              {col}
                            </Table.ColumnHeader>
                          ))}
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {filteredRecords.map((rec) => (
                          <Table.Row key={rec.id} bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell py="12px" px="14px" borderBottom="none">
                              <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
                                {rec.razonSocialNombre}
                              </Text>
                              <Text fontSize="11px" color={UI_TOKENS.textMuted}>
                                {rec.operadorNombre} · NIT {rec.nit}
                              </Text>
                            </Table.Cell>

                            <Table.Cell py="12px" px="14px" borderBottom="none">
                              <Text fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                                {rec.usuarioNombre}
                              </Text>
                              <Text fontSize="11px" color={UI_TOKENS.textMuted}>
                                {rec.correo}
                              </Text>
                            </Table.Cell>

                            <Table.Cell py="12px" px="14px" borderBottom="none" fontSize="12px">
                              {rec.area}
                            </Table.Cell>

                            <Table.Cell
                              py="12px"
                              px="14px"
                              borderBottom="none"
                              fontSize="13px"
                              fontWeight="700"
                            >
                              {rec.estacionesCount}
                            </Table.Cell>

                            <Table.Cell
                              py="12px"
                              px="14px"
                              borderBottom="none"
                              fontSize="12px"
                              color={UI_TOKENS.textMuted}
                            >
                              {rec.origen}
                            </Table.Cell>

                            <Table.Cell
                              py="12px"
                              px="14px"
                              borderBottom="none"
                              fontSize="12px"
                              color={UI_TOKENS.textMuted}
                            >
                              {formatSpanishDate(rec.fechaSuscripcion)}
                            </Table.Cell>

                            <Table.Cell py="12px" px="14px" borderBottom="none">
                              <Badge
                                borderRadius="4px"
                                px="8px"
                                h="20px"
                                display="inline-flex"
                                alignItems="center"
                                bg={
                                  rec.estado === 'Inscrito'
                                    ? UI_TOKENS.successBg
                                    : UI_TOKENS.brandOrangeSoft
                                }
                                color={
                                  rec.estado === 'Inscrito'
                                    ? UI_TOKENS.successText
                                    : UI_TOKENS.brandOrange
                                }
                                fontSize="11px"
                                fontWeight="600"
                                textTransform="none"
                              >
                                {rec.estado}
                              </Badge>
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Table.ScrollArea>
                )}
              </Box>
            </Stack>
        </Stack>
      </Box>

      {/* MODAL DE FILTROS · DASHBOARD SUSCRIPCIONES (Centrado + Scroll interno) */}
      <Dialog.Root
        open={filterModalOpen}
        onOpenChange={(e) => {
          if (!e.open) setFilterModalOpen(false)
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
              maxW="540px"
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
                  onClick={() => setFilterModalOpen(false)}
                >
                  <LuArrowLeft size={16} />
                </IconButton>
                <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                  Filtros · Suscripciones
                </Dialog.Title>
              </Flex>

              <Dialog.Body p="0" flex="1" minH="0" overflowY="auto">
                <Box
                  bg="white"
                  borderRadius="20px"
                  p="20px"
                  boxShadow="0 2px 12px rgba(24, 24, 27, 0.03)"
                >
                  <Stack gap="14px">
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Buscar por Tenant, NIT, Usuario o Correo
                      </Text>
                      <Input
                        {...FIELD_INPUT_PROPS}
                        value={filterDraft.query}
                        onChange={(e) =>
                          setFilterDraft({ ...filterDraft, query: e.target.value })
                        }
                        placeholder="Ej. Districar, Mariana, 900412..."
                      />
                    </Box>

                    <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                      <Box>
                        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                          Zona comercial
                        </Text>
                        <NativeSelect.Root>
                          <NativeSelect.Field
                            {...SELECT_PROPS}
                            value={filterDraft.area}
                            onChange={(e) =>
                              setFilterDraft({ ...filterDraft, area: e.target.value })
                            }
                          >
                            <option value="">Todas las zonas</option>
                            {AREAS_CATALOG.map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </NativeSelect.Field>
                          <NativeSelect.Indicator />
                        </NativeSelect.Root>
                      </Box>

                      <Box>
                        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                          Estado de suscripción
                        </Text>
                        <NativeSelect.Root>
                          <NativeSelect.Field
                            {...SELECT_PROPS}
                            value={filterDraft.estado}
                            onChange={(e) =>
                              setFilterDraft({
                                ...filterDraft,
                                estado: e.target.value as '' | 'Inscrito' | 'Pendiente EDS',
                              })
                            }
                          >
                            <option value="">Todos</option>
                            <option value="Inscrito">Inscrito</option>
                            <option value="Pendiente EDS">Pendiente EDS</option>
                          </NativeSelect.Field>
                          <NativeSelect.Indicator />
                        </NativeSelect.Root>
                      </Box>
                    </SimpleGrid>
                  </Stack>
                </Box>
              </Dialog.Body>

              <Flex
                justify="space-between"
                align="center"
                gap="10px"
                mt="16px"
                flexWrap="wrap"
                flexShrink={0}
              >
                <Button
                  size="sm"
                  h="36px"
                  px="14px"
                  borderRadius="full"
                  variant="plain"
                  bg="transparent"
                  color={UI_TOKENS.textMuted}
                  fontSize="12px"
                  fontWeight="500"
                  _hover={{ color: UI_TOKENS.textPrimary, bg: 'rgba(24,24,27,0.04)' }}
                  onClick={clearFilters}
                >
                  Limpiar filtros
                </Button>

                <HStack gap="10px">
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
                    onClick={() => setFilterModalOpen(false)}
                  >
                    Volver
                  </Button>
                  <Button
                    size="sm"
                    h="36px"
                    px="22px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="13px"
                    fontWeight="600"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() => {
                      setFilterApplied(filterDraft)
                      setFilterModalOpen(false)
                      toaster.create({ title: 'Filtros aplicados', type: 'success' })
                    }}
                  >
                    Filtrar
                  </Button>
                </HStack>
              </Flex>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  )
}
