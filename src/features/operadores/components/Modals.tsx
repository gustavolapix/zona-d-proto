import { useState } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Button,
  Checkbox,
  Dialog,
  Flex,
  Grid,
  HStack,
  IconButton,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuExternalLink,
  LuFuel,
  LuLayers,
  LuMail,
  LuPhone,
  LuPlus,
  LuShieldAlert,
  LuUpload,
  LuUser,
  LuUsers,
  LuX,
} from 'react-icons/lu'
import {
  AREAS_CATALOG,
  AREAS_COMERCIALES_CATALOG,
  AREAS_TM_CATALOG,
  DEPARTAMENTOS_COLOMBIA,
  GESTORES_TM_CATALOG,
  PROGRAMAS_DISPONIBLES,
  TM_LIDERES_CATALOG,
  UI_TOKENS,
  checkDeleteBlockReason,
  formatSpanishDate,
  getAllSearchablePeople,
  getAllVisibleEds,
  getAllVisibleRs,
  getDealersForOperador,
  getLegalRepCandidates,
  getUniqueUsersForOperador,
  getUsersForRs,
  getVisibleEdsByOperador,
  getVisibleEdsByRs,
  getVisibleOperadores,
  getVisibleRsByOperador,
  normalizeSearchToken,
  type Eds,
  type LegalRepCandidate,
  type Operador,
  type OperadoresStore,
  type PersonProfile,
  type RazonSocial,
  type RelatedUser,
} from '../domain'
import { EntityCircleIcon, StatusPill, downloadCsv } from './Primitives'
import { toaster } from '../../../components/ui/toaster'

function confirmDiscardIfDirty(dirty: boolean): boolean {
  if (!dirty) return true
  return window.confirm('Tienes cambios sin guardar. ¿Deseas salir y descartarlos?')
}

function formatSelectedElements(count: number): string {
  return count === 1 ? '1 elemento seleccionado' : `${count} elementos seleccionados`
}

const MODAL_SHELL_BG = {
  bg: 'var(--zonad-canvas-bg)',
  backgroundImage: 'var(--zonad-canvas-gradient)',
} as const

const WHITE_CARD_PROPS = {
  bg: 'white',
  borderRadius: '20px',
  p: '20px',
  boxShadow: '0 2px 12px rgba(24, 24, 27, 0.03)',
} as const

const FIELD_TITLE_PROPS = {
  fontFamily: 'body',
  fontSize: '15px',
  fontWeight: '700',
  color: UI_TOKENS.headingColor,
  letterSpacing: '-0.01em',
} as const

const SUB_LABEL_PROPS = {
  fontFamily: 'body',
  fontSize: '13px',
  fontWeight: '600',
  color: UI_TOKENS.headingColor,
  mb: '6px',
} as const

const INPUT_PROPS = {
  h: '42px',
  px: '14px',
  fontSize: '14px',
  borderRadius: '8px',
  bg: 'white',
  border: '1px solid',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
  _placeholder: { color: UI_TOKENS.textMuted },
  _focus: { borderColor: UI_TOKENS.brandOrange, outline: 'none' },
} as const

const SELECT_FIELD_PROPS = {
  h: '42px',
  fontSize: '14px',
  borderRadius: '8px',
  bg: 'white',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

const CENTERED_POSITIONER_PROPS = {
  p: '20px',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
} as const

const CENTERED_CONTENT_PROPS = {
  w: 'full',
  p: '20px',
  my: '0',
  display: 'flex',
  flexDirection: 'column',
  maxH: 'calc(100dvh - 40px)',
  overflow: 'hidden',
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'rgba(255, 255, 255, 0.8)',
  boxShadow: '0 20px 50px rgba(24, 24, 27, 0.14)',
  ...MODAL_SHELL_BG,
} as const

const SCROLLABLE_BODY_PROPS = {
  p: '0',
  flex: '1',
  minH: '0',
  overflowY: 'auto',
} as const

function ModalShellHeader({
  title,
  onBack,
}: {
  title: string
  onBack: () => void
}) {
  return (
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
        flexShrink={0}
        _hover={{ bg: UI_TOKENS.mutedBg }}
        onClick={onBack}
      >
        <LuArrowLeft size={16} />
      </IconButton>

      <Dialog.Title
        fontFamily="body"
        fontWeight="700"
        fontSize="16px"
        letterSpacing="-0.01em"
        lineHeight="1.2"
        color={UI_TOKENS.headingColor}
        truncate
      >
        {title}
      </Dialog.Title>
    </Flex>
  )
}

function ModalShellFooter({
  onBack,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  danger = false,
  leftSlot,
}: {
  onBack: () => void
  primaryLabel?: string
  onPrimary?: () => void
  primaryDisabled?: boolean
  danger?: boolean
  leftSlot?: React.ReactNode
}) {
  return (
    <Flex
      justify={leftSlot ? 'space-between' : 'flex-end'}
      align="center"
      gap="10px"
      mt="16px"
      flexShrink={0}
      flexWrap="wrap"
    >
      {leftSlot}
      <HStack gap="10px" ml="auto">
        <Button
          size="sm"
          h="36px"
          px="18px"
          borderRadius="full"
          variant="plain"
          bg="white"
          color={UI_TOKENS.textPrimary}
          fontSize="13px"
          fontWeight="500"
          boxShadow="0 2px 8px rgba(24, 24, 27, 0.06)"
          _hover={{ bg: UI_TOKENS.mutedBg }}
          onClick={onBack}
        >
          Volver
        </Button>

        {primaryLabel && onPrimary && (
          <Button
            size="sm"
            h="36px"
            px="20px"
            borderRadius="full"
            bg={danger ? UI_TOKENS.errorText : UI_TOKENS.brandOrange}
            color="white"
            fontSize="13px"
            fontWeight="500"
            disabled={primaryDisabled}
            _hover={{
              bg: danger ? '#B91C1C' : UI_TOKENS.brandOrangeHover,
            }}
            onClick={onPrimary}
          >
            {primaryLabel}
          </Button>
        )}
      </HStack>
    </Flex>
  )
}

function ModalGrayActionPill({
  label,
  active = false,
  onClick,
}: {
  label: string
  active?: boolean
  onClick: () => void
}) {
  return (
    <Button
      size="xs"
      h="34px"
      px="14px"
      borderRadius="full"
      variant="plain"
      bg={active ? UI_TOKENS.darkPill : '#F4F4F5'}
      color={active ? 'white' : '#18181B'}
      fontSize="12px"
      fontWeight="500"
      gap="6px"
      boxShadow="0 2px 6px rgba(24, 24, 27, 0.04)"
      flexShrink={0}
      _hover={{
        bg: active ? UI_TOKENS.darkPillHover : '#E4E4E7',
      }}
      onClick={onClick}
    >
      <LuPlus size={13} />
      {label}
    </Button>
  )
}

function ModalErrorBanner({ message }: { message: string }) {
  return (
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
      <LuShieldAlert size={14} style={{ flexShrink: 0 }} />
      <Text as="span">{message}</Text>
    </Flex>
  )
}

export interface InlineNewRsDraft {
  tempId: string
  nombre: string
  nit: string
  departamento: string
  ciudad: string
  delegados: string[]
}

export interface InlineDealerDraft {
  nombre: string
  correo: string
  telefono: string
  isNew?: boolean
}

export type InlineLegalRepDraft = InlineDealerDraft

export interface OperadorModalPayload {
  nombre: string
  existingRsIds: string[]
  newInlineRsList: InlineNewRsDraft[]
  dealers: InlineDealerDraft[]
  soloNombreEstacion?: boolean
  nit?: string
  departamento?: string
  ciudad?: string
  delegados?: string
  pbl?: string
  correo?: string
  telefono?: string
  direccion?: string
  lat?: number
  lng?: number
  area?: string
  areaTm?: string
  areaComercial?: string
  gestorCampana?: string
  tmLider?: string
  cantidadVendedores?: number
  cantidadCanopies?: number
}

export function OperadorFormDialog({
  open,
  mode,
  operador,
  unifiedRs,
  unifiedEds,
  store,
  onClose,
  onSubmit,
}: {
  open: boolean
  mode: 'create' | 'edit' | 'edit-unified'
  operador?: Operador
  unifiedRs?: RazonSocial
  unifiedEds?: Eds
  store: OperadoresStore
  onClose: () => void
  onSubmit: (payload: OperadorModalPayload) => void
}) {
  const candidates = getLegalRepCandidates(store)
  const initialDealers: InlineDealerDraft[] = operador
    ? getDealersForOperador(operador).map((dName) => {
        const matched = candidates.find(
          (c) => normalizeSearchToken(c.nombre) === normalizeSearchToken(dName),
        )
        return {
          nombre: matched?.nombre ?? dName,
          correo: matched?.correo ?? '',
          telefono: matched?.telefono ?? '',
          isNew: false,
        }
      })
    : []

  const initialRsIds = operador
    ? getVisibleRsByOperador(store, operador.id).map((r) => r.id)
    : []

  const [dirty, setDirty] = useState(false)
  const [nombre, setNombre] = useState(operador?.nombre ?? '')
  const [error, setError] = useState('')

  const [rsSearch, setRsSearch] = useState('')
  const [selectedExistingRsIds, setSelectedExistingRsIds] = useState<string[]>(initialRsIds)
  const [inlineNewRsList, setInlineNewRsList] = useState<InlineNewRsDraft[]>([])

  const [dealerSearch, setDealerSearch] = useState('')
  const [selectedDealers, setSelectedDealers] = useState<InlineDealerDraft[]>(initialDealers)

  const [activeRightPanel, setActiveRightPanel] = useState<'rs' | 'dealer' | null>(null)

  const [inlineNombre, setInlineNombre] = useState('')
  const [inlineNit, setInlineNit] = useState('')
  const [inlineDep, setInlineDep] = useState('')
  const [inlineCiudad, setInlineCiudad] = useState('')
  const [inlineDelegados, setInlineDelegados] = useState('')
  const [inlineError, setInlineError] = useState('')

  const [newDealerNombre, setNewDealerNombre] = useState('')
  const [newDealerCorreo, setNewDealerCorreo] = useState('')
  const [newDealerTelefono, setNewDealerTelefono] = useState('')
  const [newDealerError, setNewDealerError] = useState('')

  const [soloNombreEstacion, setSoloNombreEstacion] = useState(false)
  const [nit, setNit] = useState(unifiedRs?.nit ?? '')
  const [departamento, setDepartamento] = useState(unifiedRs?.departamento ?? 'Antioquia')
  const [ciudad, setCiudad] = useState(unifiedRs?.ciudad ?? 'Medellín')
  const [delegados, setDelegados] = useState(unifiedRs?.delegados.join(', ') ?? '')
  const [pbl, setPbl] = useState(unifiedEds?.pbl ?? '')
  const [correo, setCorreo] = useState(unifiedEds?.correo ?? '')
  const [telefono, setTelefono] = useState(unifiedEds?.telefono ?? '')
  const [direccion, setDireccion] = useState(unifiedEds?.direccion ?? '')
  const [lat, setLat] = useState(String(unifiedEds?.coordenadas.lat ?? 6.2442))
  const [lng, setLng] = useState(String(unifiedEds?.coordenadas.lng ?? -75.5812))
  const [area, setArea] = useState(unifiedEds?.area ?? AREAS_CATALOG[0])
  const [areaTm, setAreaTm] = useState(unifiedEds?.areaTm ?? AREAS_TM_CATALOG[0])
  const [areaComercial, setAreaComercial] = useState(
    unifiedEds?.areaComercial ?? AREAS_COMERCIALES_CATALOG[0],
  )
  const [gestorCampana, setGestorCampana] = useState(
    unifiedEds?.gestorCampana ?? GESTORES_TM_CATALOG[0],
  )
  const [tmLider, setTmLider] = useState(unifiedEds?.tmLider ?? TM_LIDERES_CATALOG[0])
  const [cantidadVendedores, setCantidadVendedores] = useState(
    String(unifiedEds?.cantidadVendedores ?? 8),
  )
  const [cantidadCanopies, setCantidadCanopies] = useState(
    String(unifiedEds?.cantidadCanopies ?? 2),
  )

  const allExistingRs = getAllVisibleRs(store)
  const opsById = new Map(store.operadores.map((o) => [o.id, o]))

  const filteredExistingRs = allExistingRs.filter((r) => {
    if (!rsSearch.trim()) return true
    const q = normalizeSearchToken(rsSearch)
    return normalizeSearchToken(r.nombre).includes(q) || normalizeSearchToken(r.nit).includes(q)
  })

  const filteredCandidates = candidates.filter((c) => {
    if (!dealerSearch.trim()) return true
    const q = normalizeSearchToken(dealerSearch)
    return (
      normalizeSearchToken(c.nombre).includes(q) ||
      normalizeSearchToken(c.correo).includes(q)
    )
  })

  const inlineCities = inlineDep ? (DEPARTAMENTOS_COLOMBIA[inlineDep] ?? []) : []
  const editCities = DEPARTAMENTOS_COLOMBIA[departamento] ?? []
  const totalLinkedRsCount = selectedExistingRsIds.length + inlineNewRsList.length

  const resetInlineRsFields = () => {
    setInlineNombre('')
    setInlineNit('')
    setInlineDep('')
    setInlineCiudad('')
    setInlineDelegados('')
    setInlineError('')
  }

  const resetInlineDealerFields = () => {
    setNewDealerNombre('')
    setNewDealerCorreo('')
    setNewDealerTelefono('')
    setNewDealerError('')
  }

  const handleCreateInlineRs = () => {
    const cleanRsName = inlineNombre.trim()
    const cleanRsNit = inlineNit.trim()

    if (cleanRsName.length < 3) {
      setInlineError('Ingresa el nombre de la razón social (mínimo 3 caracteres).')
      return
    }
    if (!cleanRsNit) {
      setInlineError('El NIT es obligatorio.')
      return
    }
    if (!inlineDep || !inlineCiudad) {
      setInlineError('Selecciona Departamento y Ciudad.')
      return
    }

    const dupInStore = allExistingRs.some(
      (r) => normalizeSearchToken(r.nit) === normalizeSearchToken(cleanRsNit),
    )
    const dupInDrafts = inlineNewRsList.some(
      (d) => normalizeSearchToken(d.nit) === normalizeSearchToken(cleanRsNit),
    )
    if (dupInStore || dupInDrafts) {
      setInlineError('Este NIT ya está registrado en otra razón social.')
      return
    }

    const newDraft: InlineNewRsDraft = {
      tempId: `draft-rs-${Date.now()}`,
      nombre: cleanRsName,
      nit: cleanRsNit,
      departamento: inlineDep,
      ciudad: inlineCiudad,
      delegados: inlineDelegados
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
    }

    setDirty(true)
    setInlineNewRsList((prev) => [...prev, newDraft])
    setError('')
    resetInlineRsFields()
    setActiveRightPanel(null)
  }

  const handleCreateInlineDealer = () => {
    const cleanName = newDealerNombre.trim()
    const cleanMail = newDealerCorreo.trim()
    const cleanPhone = newDealerTelefono.trim()

    if (cleanName.length < 3) {
      setNewDealerError('Ingresa el nombre completo del dealer.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanMail)) {
      setNewDealerError('Ingresa un correo electrónico válido.')
      return
    }

    const alreadyAdded = selectedDealers.some(
      (d) => normalizeSearchToken(d.nombre) === normalizeSearchToken(cleanName),
    )
    if (alreadyAdded) {
      setNewDealerError('Este dealer ya está asociado al operador.')
      return
    }

    setDirty(true)
    setSelectedDealers((prev) => [
      ...prev,
      {
        nombre: cleanName,
        correo: cleanMail,
        telefono: cleanPhone || '+57 310 555 0199',
        isNew: true,
      },
    ])
    setError('')
    resetInlineDealerFields()
    setActiveRightPanel(null)
  }

  const toggleExistingRs = (rsId: string) => {
    setDirty(true)
    setError('')
    setSelectedExistingRsIds((prev) =>
      prev.includes(rsId) ? prev.filter((id) => id !== rsId) : [...prev, rsId],
    )
  }

  const toggleCandidateDealer = (c: LegalRepCandidate) => {
    setDirty(true)
    setError('')
    const norm = normalizeSearchToken(c.nombre)
    const exists = selectedDealers.some((d) => normalizeSearchToken(d.nombre) === norm)
    if (exists) {
      setSelectedDealers((prev) =>
        prev.filter((d) => normalizeSearchToken(d.nombre) !== norm),
      )
    } else {
      setSelectedDealers((prev) => [
        ...prev,
        {
          nombre: c.nombre,
          correo: c.correo,
          telefono: c.telefono,
          isNew: false,
        },
      ])
    }
  }

  const removeDealerByName = (name: string) => {
    setDirty(true)
    const norm = normalizeSearchToken(name)
    setSelectedDealers((prev) =>
      prev.filter((d) => normalizeSearchToken(d.nombre) !== norm),
    )
  }

  const requestClose = () => {
    if (confirmDiscardIfDirty(dirty)) onClose()
  }

  const handleSave = () => {
    const cleanName = nombre.trim()
    if (cleanName.length < 3 || cleanName.length > 120) {
      setError('El nombre del operador es obligatorio y debe tener entre 3 y 120 caracteres.')
      return
    }
    const duplicateOp = getVisibleOperadores(store).some(
      (o) => o.id !== operador?.id && o.nombre.trim().toLowerCase() === cleanName.toLowerCase(),
    )
    if (duplicateOp && !soloNombreEstacion) {
      setError('Ya existe un operador registrado con este nombre.')
      return
    }

    const hasUnconfirmedInlineRs =
      activeRightPanel === 'rs' &&
      Boolean(inlineNombre.trim() || inlineNit.trim() || inlineDep || inlineCiudad)
    if (hasUnconfirmedInlineRs) {
      setError(
        'Tienes una razón social en edición en el panel derecho. Pulsa "Crear razón social" o cierra ese panel.',
      )
      return
    }

    const hasUnconfirmedInlineDealer =
      activeRightPanel === 'dealer' &&
      Boolean(newDealerNombre.trim() || newDealerCorreo.trim())
    if (hasUnconfirmedInlineDealer) {
      setError(
        'Tienes un dealer en edición en el panel derecho. Pulsa "Asociar dealer" o cierra ese panel.',
      )
      return
    }

    if (mode === 'create' && totalLinkedRsCount < 1) {
      setError(
        'Es obligatorio asociar o crear mínimo una (1) razón social para poder crear el operador.',
      )
      return
    }

    if (mode === 'edit-unified') {
      if (!nit.trim() || !departamento || !ciudad) {
        setError('Completa NIT, Departamento y Ciudad para la razón social.')
        return
      }
      const duplicateNit = store.razonesSociales.some(
        (r) =>
          r.estado !== 'eliminado' &&
          r.id !== unifiedRs?.id &&
          normalizeSearchToken(r.nit) === normalizeSearchToken(nit),
      )
      if (duplicateNit) {
        setError('El NIT ingresado ya está registrado en el sistema.')
        return
      }
      if (!pbl.trim() || !direccion.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
        setError('Verifica PBL, Dirección y formato válido de Correo Electrónico.')
        return
      }
      const duplicatePbl = store.estaciones.some(
        (e) =>
          e.estado !== 'eliminado' &&
          e.id !== unifiedEds?.id &&
          normalizeSearchToken(e.pbl) === normalizeSearchToken(pbl),
      )
      if (duplicatePbl) {
        setError('El código PBL ingresado ya pertenece a otra estación.')
        return
      }
      const digitsPhone = telefono.replace(/\D/g, '')
      if (digitsPhone.length < 7 || digitsPhone.length > 15) {
        setError('El teléfono debe contener entre 7 y 15 dígitos.')
        return
      }
      const numLat = Number(lat)
      const numLng = Number(lng)
      if (Number.isNaN(numLat) || numLat < -90 || numLat > 90 || Number.isNaN(numLng) || numLng < -180 || numLng > 180) {
        setError('Coordenadas fuera de rango válido (Lat [-90, 90], Lng [-180, 180]).')
        return
      }

      onSubmit({
        nombre: cleanName,
        existingRsIds: selectedExistingRsIds,
        newInlineRsList: inlineNewRsList,
        dealers: selectedDealers,
        soloNombreEstacion,
        nit: nit.trim(),
        departamento,
        ciudad,
        delegados,
        pbl: pbl.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        lat: numLat,
        lng: numLng,
        area,
        areaTm,
        areaComercial,
        gestorCampana,
        tmLider,
        cantidadVendedores: Math.max(0, Number(cantidadVendedores) || 0),
        cantidadCanopies: Math.max(0, Number(cantidadCanopies) || 0),
      })
      return
    }

    onSubmit({
      nombre: cleanName,
      existingRsIds: selectedExistingRsIds,
      newInlineRsList: inlineNewRsList,
      dealers: selectedDealers,
    })
  }

  const computedMaxW =
    mode === 'edit-unified'
      ? activeRightPanel
        ? '1160px'
        : '880px'
      : activeRightPanel
        ? '1120px'
        : '660px'

  const modalTitle =
    mode === 'create'
      ? 'Crear operador'
      : mode === 'edit-unified'
        ? 'Editar operador y estación'
        : 'Editar operador'

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => {
        if (!e.open) requestClose()
      }}
      placement="center"
      scrollBehavior="inside"
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content
            {...CENTERED_CONTENT_PROPS}
            maxW={computedMaxW}
            transition="max-width 0.2s ease"
          >
            <ModalShellHeader title={modalTitle} onBack={requestClose} />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Stack gap="14px">
                {error && <ModalErrorBanner message={error} />}

                <Grid
                  templateColumns={{
                    base: '1fr',
                    lg: activeRightPanel ? '1.05fr 0.95fr' : '1fr',
                  }}
                  gap="16px"
                  alignItems="start"
                >
                  <Box {...WHITE_CARD_PROPS}>
                    <Stack gap="22px">
                      {/* 1. Nombre de operador */}
                      <Box>
                        <Text {...FIELD_TITLE_PROPS} mb="10px">
                          Nombre de operador
                        </Text>
                        <Input
                          {...INPUT_PROPS}
                          value={nombre}
                          onChange={(e) => {
                            setDirty(true)
                            setError('')
                            setNombre(e.target.value)
                          }}
                          placeholder="Ej. Grupo Automotriz del Oriente"
                        />
                      </Box>

                      {/* 2. Asociar o quitar razones sociales (Crear y Editar) */}
                      <Box>
                        <Flex justify="space-between" align="center" gap={3} mb="10px" flexWrap="wrap">
                          <HStack gap={2} align="baseline">
                            <Text {...FIELD_TITLE_PROPS}>
                              {mode === 'create'
                                ? 'Añadir razones sociales'
                                : 'Asociar o quitar razones sociales'}
                            </Text>
                            {totalLinkedRsCount > 0 && (
                              <Text fontSize="12px" fontWeight="500" color={UI_TOKENS.brandOrange}>
                                · {formatSelectedElements(totalLinkedRsCount)}
                              </Text>
                            )}
                          </HStack>

                          <ModalGrayActionPill
                            label="Nueva razón social"
                            active={activeRightPanel === 'rs'}
                            onClick={() => {
                              resetInlineRsFields()
                              setActiveRightPanel(activeRightPanel === 'rs' ? null : 'rs')
                            }}
                          />
                        </Flex>

                        {/* Chips removibles de razones sociales asociadas */}
                        {totalLinkedRsCount > 0 && (
                          <Flex gap="6px" flexWrap="wrap" mb="10px">
                            {inlineNewRsList.map((draft) => (
                              <HStack
                                key={draft.tempId}
                                h="26px"
                                px="10px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                fontSize="12px"
                                fontWeight="500"
                                gap={1.5}
                              >
                                <LuLayers size={12} />
                                <Text as="span">{draft.nombre} · NIT {draft.nit}</Text>
                                <Box
                                  as="button"
                                  type="button"
                                  cursor="pointer"
                                  display="inline-flex"
                                  title="Quitar razón social"
                                  onClick={() => {
                                    setDirty(true)
                                    setInlineNewRsList((prev) =>
                                      prev.filter((item) => item.tempId !== draft.tempId),
                                    )
                                  }}
                                >
                                  <LuX size={12} />
                                </Box>
                              </HStack>
                            ))}

                            {selectedExistingRsIds.map((rsId) => {
                              const rsObj = allExistingRs.find((r) => r.id === rsId)
                              if (!rsObj) return null
                              return (
                                <HStack
                                  key={rsObj.id}
                                  h="26px"
                                  px="10px"
                                  borderRadius="full"
                                  bg={UI_TOKENS.mutedBg}
                                  color={UI_TOKENS.headingColor}
                                  fontSize="12px"
                                  fontWeight="500"
                                  gap={1.5}
                                >
                                  <Text as="span">{rsObj.nombre}</Text>
                                  <Box
                                    as="button"
                                    type="button"
                                    cursor="pointer"
                                    display="inline-flex"
                                    color={UI_TOKENS.textMuted}
                                    title="Quitar razón social"
                                    onClick={() => toggleExistingRs(rsObj.id)}
                                  >
                                    <LuX size={12} />
                                  </Box>
                                </HStack>
                              )
                            })}
                          </Flex>
                        )}

                        <Input
                          {...INPUT_PROPS}
                          value={rsSearch}
                          onChange={(e) => setRsSearch(e.target.value)}
                          placeholder="Buscar razón social por nombre o NIT..."
                        />

                        <Stack
                          gap="2px"
                          maxH="170px"
                          overflowY="auto"
                          mt="10px"
                          pb="10px"
                          pr="4px"
                          borderBottom="1px solid"
                          borderColor={UI_TOKENS.rowBorder}
                        >
                          {filteredExistingRs.length === 0 ? (
                            <Text py={4} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                              Sin resultados. Usa "+ Nueva razón social" para crear una nueva.
                            </Text>
                          ) : (
                            filteredExistingRs.map((rs) => {
                              const checked = selectedExistingRsIds.includes(rs.id)
                              const currentOp = rs.operadorId ? opsById.get(rs.operadorId) : undefined
                              return (
                                <Flex
                                  key={rs.id}
                                  py="8px"
                                  px="6px"
                                  borderRadius="8px"
                                  align="center"
                                  justify="space-between"
                                  gap={3}
                                  cursor="pointer"
                                  bg={checked ? UI_TOKENS.subCardBg : 'transparent'}
                                  _hover={{ bg: UI_TOKENS.subCardBg }}
                                  onClick={() => toggleExistingRs(rs.id)}
                                >
                                  <HStack gap="12px" minW={0}>
                                    <Checkbox.Root
                                      size="sm"
                                      colorPalette="orange"
                                      checked={checked}
                                      onCheckedChange={() => toggleExistingRs(rs.id)}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Checkbox.HiddenInput />
                                      <Checkbox.Control
                                        borderRadius="4px"
                                        borderColor={checked ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                                      >
                                        <Checkbox.Indicator />
                                      </Checkbox.Control>
                                    </Checkbox.Root>

                                    <Box minW={0}>
                                      <Text
                                        fontSize="13px"
                                        fontWeight="500"
                                        color="#18181B"
                                        lineHeight="1.3"
                                        truncate
                                      >
                                        {rs.nombre}
                                      </Text>
                                      <Text
                                        fontSize="11px"
                                        color={UI_TOKENS.textMuted}
                                        lineHeight="1.35"
                                        truncate
                                      >
                                        NIT {rs.nit} · {rs.ciudad}
                                        {currentOp ? ` · ${currentOp.nombre}` : ' · Sin operador asignado'}
                                      </Text>
                                    </Box>
                                  </HStack>

                                  <StatusPill estado={rs.estado} />
                                </Flex>
                              )
                            })
                          )}
                        </Stack>
                      </Box>

                      {/* 3. Asociar o quitar dealers (Crear y Editar) */}
                      <Box>
                        <Flex justify="space-between" align="center" gap={3} mb="10px" flexWrap="wrap">
                          <HStack gap={2} align="baseline">
                            <Text {...FIELD_TITLE_PROPS}>
                              {mode === 'create'
                                ? 'Asignar dealers (representante legal)'
                                : 'Asociar o quitar dealers'}
                            </Text>
                            {selectedDealers.length > 0 && (
                              <Text fontSize="12px" fontWeight="500" color={UI_TOKENS.brandOrange}>
                                · {formatSelectedElements(selectedDealers.length)}
                              </Text>
                            )}
                          </HStack>

                          <ModalGrayActionPill
                            label="Nuevo dealer"
                            active={activeRightPanel === 'dealer'}
                            onClick={() => {
                              resetInlineDealerFields()
                              setActiveRightPanel(activeRightPanel === 'dealer' ? null : 'dealer')
                            }}
                          />
                        </Flex>

                        {selectedDealers.length > 0 && (
                          <Flex gap="6px" flexWrap="wrap" mb="10px">
                            {selectedDealers.map((dealer) => (
                              <HStack
                                key={dealer.nombre}
                                h="26px"
                                px="10px"
                                borderRadius="full"
                                bg={dealer.isNew ? UI_TOKENS.brandOrangeSoft : UI_TOKENS.mutedBg}
                                color={dealer.isNew ? UI_TOKENS.brandOrange : UI_TOKENS.headingColor}
                                fontSize="12px"
                                fontWeight="500"
                                gap={1.5}
                              >
                                <LuUser size={12} />
                                <Text as="span">{dealer.nombre}</Text>
                                <Box
                                  as="button"
                                  type="button"
                                  cursor="pointer"
                                  display="inline-flex"
                                  title="Quitar dealer"
                                  onClick={() => removeDealerByName(dealer.nombre)}
                                >
                                  <LuX size={12} />
                                </Box>
                              </HStack>
                            ))}
                          </Flex>
                        )}

                        <Input
                          {...INPUT_PROPS}
                          value={dealerSearch}
                          onChange={(e) => setDealerSearch(e.target.value)}
                          placeholder="Buscar dealer por nombre o correo..."
                        />

                        <Stack
                          gap="2px"
                          maxH="164px"
                          overflowY="auto"
                          mt="10px"
                          pr="4px"
                        >
                          {filteredCandidates.length === 0 ? (
                            <Text py={4} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                              Sin coincidencias. Usa "+ Nuevo dealer" para agregarlo.
                            </Text>
                          ) : (
                            filteredCandidates.map((cand) => {
                              const isChosen = selectedDealers.some(
                                (d) =>
                                  normalizeSearchToken(d.nombre) ===
                                  normalizeSearchToken(cand.nombre),
                              )
                              return (
                                <Flex
                                  key={cand.id}
                                  py="8px"
                                  px="6px"
                                  borderRadius="8px"
                                  bg={isChosen ? UI_TOKENS.subCardBg : 'transparent'}
                                  align="center"
                                  justify="space-between"
                                  gap={3}
                                  cursor="pointer"
                                  _hover={{ bg: UI_TOKENS.subCardBg }}
                                  onClick={() => toggleCandidateDealer(cand)}
                                >
                                  <HStack gap="12px" minW={0}>
                                    <Checkbox.Root
                                      size="sm"
                                      colorPalette="orange"
                                      checked={isChosen}
                                      onCheckedChange={() => toggleCandidateDealer(cand)}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Checkbox.HiddenInput />
                                      <Checkbox.Control
                                        borderRadius="4px"
                                        borderColor={isChosen ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                                      >
                                        <Checkbox.Indicator />
                                      </Checkbox.Control>
                                    </Checkbox.Root>

                                    <Box minW={0}>
                                      <Text
                                        fontSize="13px"
                                        fontWeight="600"
                                        color={UI_TOKENS.headingColor}
                                        lineHeight="1.3"
                                        truncate
                                      >
                                        {cand.nombre}
                                      </Text>
                                      <Text
                                        fontSize="11px"
                                        color={UI_TOKENS.textMuted}
                                        lineHeight="1.35"
                                        truncate
                                      >
                                        {cand.correo}
                                      </Text>
                                    </Box>
                                  </HStack>

                                  <Badge
                                    borderRadius="full"
                                    px="10px"
                                    h="22px"
                                    display="inline-flex"
                                    alignItems="center"
                                    bg="#F4F4F5"
                                    color={UI_TOKENS.textMuted}
                                    fontSize="11px"
                                    fontWeight="500"
                                    textTransform="none"
                                    flexShrink={0}
                                  >
                                    Dealer
                                  </Badge>
                                </Flex>
                              )
                            })
                          )}
                        </Stack>
                      </Box>

                      {/* 4. Datos adicionales de Unidad Unificada */}
                      {mode === 'edit-unified' && (
                        <Stack gap="18px">
                          <Checkbox.Root
                            size="sm"
                            colorPalette="orange"
                            checked={soloNombreEstacion}
                            onCheckedChange={(e) => {
                              setDirty(true)
                              setSoloNombreEstacion(Boolean(e.checked))
                            }}
                          >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control borderRadius="4px">
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                            <Checkbox.Label fontSize="13px" color={UI_TOKENS.textMuted}>
                              Aplicar este nombre solo a la estación (conservar nombre legal en Operador y Razón Social)
                            </Checkbox.Label>
                          </Checkbox.Root>

                          <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                            <Text {...FIELD_TITLE_PROPS} mb="12px">Datos de la razón social</Text>
                            <SimpleGrid columns={{ base: 1, md: 2 }} gap="12px">
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>NIT</Text>
                                <Input {...INPUT_PROPS} value={nit} onChange={(e) => { setDirty(true); setNit(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Delegados (separados por coma)</Text>
                                <Input {...INPUT_PROPS} value={delegados} onChange={(e) => { setDirty(true); setDelegados(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Departamento</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field
                                    {...SELECT_FIELD_PROPS}
                                    value={departamento}
                                    onChange={(e) => {
                                      setDirty(true)
                                      setDepartamento(e.target.value)
                                      setCiudad('')
                                    }}
                                  >
                                    {Object.keys(DEPARTAMENTOS_COLOMBIA).map((dep) => (
                                      <option key={dep} value={dep}>{dep}</option>
                                    ))}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Ciudad</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field
                                    {...SELECT_FIELD_PROPS}
                                    value={ciudad}
                                    onChange={(e) => {
                                      setDirty(true)
                                      setCiudad(e.target.value)
                                    }}
                                  >
                                    <option value="">Selecciona ciudad...</option>
                                    {editCities.map((c) => (
                                      <option key={c} value={c}>{c}</option>
                                    ))}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                            </SimpleGrid>
                          </Box>

                          <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                            <Text {...FIELD_TITLE_PROPS} mb="12px">Contacto y ubicación</Text>
                            <SimpleGrid columns={{ base: 1, md: 3 }} gap="12px">
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Código PBL</Text>
                                <Input {...INPUT_PROPS} value={pbl} onChange={(e) => { setDirty(true); setPbl(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Correo electrónico</Text>
                                <Input {...INPUT_PROPS} value={correo} onChange={(e) => { setDirty(true); setCorreo(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Teléfono</Text>
                                <Input {...INPUT_PROPS} value={telefono} onChange={(e) => { setDirty(true); setTelefono(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Dirección</Text>
                                <Input {...INPUT_PROPS} value={direccion} onChange={(e) => { setDirty(true); setDireccion(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Latitud</Text>
                                <Input {...INPUT_PROPS} type="number" step="any" value={lat} onChange={(e) => { setDirty(true); setLat(e.target.value) }} />
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Longitud</Text>
                                <Input {...INPUT_PROPS} type="number" step="any" value={lng} onChange={(e) => { setDirty(true); setLng(e.target.value) }} />
                              </Box>
                            </SimpleGrid>
                          </Box>

                          <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                            <Text {...FIELD_TITLE_PROPS} mb="12px">Estructura comercial y capacidad</Text>
                            <SimpleGrid columns={{ base: 1, md: 3 }} gap="12px">
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Área</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field {...SELECT_FIELD_PROPS} value={area} onChange={(e) => { setDirty(true); setArea(e.target.value) }}>
                                    {AREAS_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Gestor TM</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field {...SELECT_FIELD_PROPS} value={gestorCampana} onChange={(e) => { setDirty(true); setGestorCampana(e.target.value) }}>
                                    {GESTORES_TM_CATALOG.map((g) => <option key={g} value={g}>{g}</option>)}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>TM líder</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field {...SELECT_FIELD_PROPS} value={tmLider} onChange={(e) => { setDirty(true); setTmLider(e.target.value) }}>
                                    {TM_LIDERES_CATALOG.map((t) => <option key={t} value={t}>{t}</option>)}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Área del TM</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field {...SELECT_FIELD_PROPS} value={areaTm} onChange={(e) => { setDirty(true); setAreaTm(e.target.value) }}>
                                    {AREAS_TM_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <Box>
                                <Text {...SUB_LABEL_PROPS}>Área comercial</Text>
                                <NativeSelect.Root>
                                  <NativeSelect.Field {...SELECT_FIELD_PROPS} value={areaComercial} onChange={(e) => { setDirty(true); setAreaComercial(e.target.value) }}>
                                    {AREAS_COMERCIALES_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                                  </NativeSelect.Field>
                                  <NativeSelect.Indicator />
                                </NativeSelect.Root>
                              </Box>
                              <HStack gap="8px">
                                <Box flex="1">
                                  <Text {...SUB_LABEL_PROPS}>Vendedores</Text>
                                  <Input {...INPUT_PROPS} type="number" min={0} value={cantidadVendedores} onChange={(e) => { setDirty(true); setCantidadVendedores(e.target.value) }} />
                                </Box>
                                <Box flex="1">
                                  <Text {...SUB_LABEL_PROPS}>Canopies</Text>
                                  <Input {...INPUT_PROPS} type="number" min={0} value={cantidadCanopies} onChange={(e) => { setDirty(true); setCantidadCanopies(e.target.value) }} />
                                </Box>
                              </HStack>
                            </SimpleGrid>
                          </Box>
                        </Stack>
                      )}
                    </Stack>
                  </Box>

                  {/* Tarjeta Blanca Hermana: Nueva Razón Social en línea */}
                  {activeRightPanel === 'rs' && (
                    <Box {...WHITE_CARD_PROPS}>
                      <Flex justify="space-between" align="center" mb="16px">
                        <Text {...FIELD_TITLE_PROPS}>Nueva razón social</Text>
                        <IconButton
                          aria-label="Cerrar panel"
                          size="xs"
                          boxSize="30px"
                          minW="30px"
                          variant="plain"
                          borderRadius="full"
                          bg="#F4F4F5"
                          _hover={{ bg: '#E4E4E7' }}
                          onClick={() => {
                            resetInlineRsFields()
                            setActiveRightPanel(null)
                          }}
                        >
                          <LuX size={14} />
                        </IconButton>
                      </Flex>

                      <Stack gap="14px">
                        {inlineError && <ModalErrorBanner message={inlineError} />}

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Nombre de razón social</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={inlineNombre}
                            onChange={(e) => {
                              setInlineError('')
                              setInlineNombre(e.target.value)
                            }}
                            placeholder="Ej. Inversiones del Norte SAS"
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>NIT</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={inlineNit}
                            onChange={(e) => {
                              setInlineError('')
                              setInlineNit(e.target.value)
                            }}
                            placeholder="Ej. 901.445.882-1"
                          />
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Departamento</Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...SELECT_FIELD_PROPS}
                                value={inlineDep}
                                onChange={(e) => {
                                  setInlineError('')
                                  setInlineDep(e.target.value)
                                  setInlineCiudad('')
                                }}
                              >
                                <option value="">Selecciona...</option>
                                {Object.keys(DEPARTAMENTOS_COLOMBIA).map((dep) => (
                                  <option key={dep} value={dep}>{dep}</option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>

                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Ciudad</Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...SELECT_FIELD_PROPS}
                                value={inlineCiudad}
                                disabled={!inlineDep}
                                onChange={(e) => {
                                  setInlineError('')
                                  setInlineCiudad(e.target.value)
                                }}
                              >
                                <option value="">Selecciona...</option>
                                {inlineCities.map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>
                        </SimpleGrid>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Delegados adicionales (opcional)</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={inlineDelegados}
                            onChange={(e) => setInlineDelegados(e.target.value)}
                            placeholder="Separados por coma"
                          />
                        </Box>

                        <HStack justify="flex-end" pt="6px" gap="10px">
                          <Button
                            size="sm"
                            h="36px"
                            px="16px"
                            borderRadius="full"
                            variant="plain"
                            bg="#F4F4F5"
                            color={UI_TOKENS.textPrimary}
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: '#E4E4E7' }}
                            onClick={() => {
                              resetInlineRsFields()
                              setActiveRightPanel(null)
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            h="36px"
                            px="18px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrange}
                            color="white"
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                            onClick={handleCreateInlineRs}
                          >
                            Crear razón social
                          </Button>
                        </HStack>
                      </Stack>
                    </Box>
                  )}

                  {/* Tarjeta Blanca Hermana: Nuevo Dealer en línea */}
                  {activeRightPanel === 'dealer' && (
                    <Box {...WHITE_CARD_PROPS}>
                      <Flex justify="space-between" align="center" mb="16px">
                        <Text {...FIELD_TITLE_PROPS}>Nuevo dealer</Text>
                        <IconButton
                          aria-label="Cerrar panel"
                          size="xs"
                          boxSize="30px"
                          minW="30px"
                          variant="plain"
                          borderRadius="full"
                          bg="#F4F4F5"
                          _hover={{ bg: '#E4E4E7' }}
                          onClick={() => {
                            resetInlineDealerFields()
                            setActiveRightPanel(null)
                          }}
                        >
                          <LuX size={14} />
                        </IconButton>
                      </Flex>

                      <Stack gap="14px">
                        {newDealerError && <ModalErrorBanner message={newDealerError} />}

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Nombre completo</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newDealerNombre}
                            onChange={(e) => {
                              setNewDealerError('')
                              setNewDealerNombre(e.target.value)
                            }}
                            placeholder="Ej. Carlos Alberto Restrepo"
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Correo electrónico</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newDealerCorreo}
                            onChange={(e) => {
                              setNewDealerError('')
                              setNewDealerCorreo(e.target.value)
                            }}
                            placeholder="c.restrepo@empresa.co"
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Teléfono de contacto</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newDealerTelefono}
                            onChange={(e) => setNewDealerTelefono(e.target.value)}
                            placeholder="+57 310 456 7890"
                          />
                        </Box>

                        <HStack justify="flex-end" pt="6px" gap="10px">
                          <Button
                            size="sm"
                            h="36px"
                            px="16px"
                            borderRadius="full"
                            variant="plain"
                            bg="#F4F4F5"
                            color={UI_TOKENS.textPrimary}
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: '#E4E4E7' }}
                            onClick={() => {
                              resetInlineDealerFields()
                              setActiveRightPanel(null)
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            h="36px"
                            px="18px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrange}
                            color="white"
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                            onClick={handleCreateInlineDealer}
                          >
                            Asociar dealer
                          </Button>
                        </HStack>
                      </Stack>
                    </Box>
                  )}
                </Grid>
              </Stack>
            </Dialog.Body>

            <ModalShellFooter
              onBack={requestClose}
              primaryLabel={mode === 'create' ? 'Crear operador' : 'Guardar cambios'}
              onPrimary={handleSave}
              primaryDisabled={mode === 'create' && totalLinkedRsCount < 1}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function RelatedUsersDialog({
  target,
  onClose,
  onSelectUser,
}: {
  target: { title: string; users: RelatedUser[] } | null
  onClose: () => void
  onSelectUser: (user: RelatedUser) => void
}) {
  const [search, setSearch] = useState('')
  if (!target) return null

  const filtered = target.users.filter((u) => {
    if (!search.trim()) return true
    const q = normalizeSearchToken(search)
    return (
      normalizeSearchToken(u.nombre).includes(q) ||
      normalizeSearchToken(u.correo).includes(q) ||
      normalizeSearchToken(u.rol).includes(q)
    )
  })

  return (
    <Dialog.Root
      open={Boolean(target)}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
      placement="center"
      scrollBehavior="inside"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS} zIndex={1880}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="540px">
            <ModalShellHeader
              title={`Usuarios relacionados · ${target.title}`}
              onBack={onClose}
            />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Box {...WHITE_CARD_PROPS}>
                <Stack gap="14px">
                  <HStack justify="space-between">
                    <HStack gap={2}>
                      <LuUsers size={15} color={UI_TOKENS.brandOrange} />
                      <Text {...FIELD_TITLE_PROPS}>
                        {target.users.length} {target.users.length === 1 ? 'usuario vinculado' : 'usuarios vinculados'}
                      </Text>
                    </HStack>
                  </HStack>

                  {target.users.length > 0 && (
                    <Input
                      {...INPUT_PROPS}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar usuario por nombre, correo o rol..."
                    />
                  )}

                  {filtered.length === 0 ? (
                    <Text py={4} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                      {target.users.length === 0
                        ? 'No hay usuarios vinculados a este registro.'
                        : 'Sin coincidencias para la búsqueda.'}
                    </Text>
                  ) : (
                    <Stack gap="8px">
                      {filtered.map((u) => (
                        <Flex
                          key={u.id}
                          p="10px 12px"
                          borderRadius="12px"
                          bg={UI_TOKENS.subCardBg}
                          border="1px solid"
                          borderColor={UI_TOKENS.rowBorder}
                          align="center"
                          justify="space-between"
                          gap={3}
                          cursor="pointer"
                          _hover={{ borderColor: UI_TOKENS.brandOrange, bg: UI_TOKENS.brandOrangeSoft }}
                          onClick={() => {
                            onClose()
                            onSelectUser(u)
                          }}
                        >
                          <HStack gap="10px" minW={0}>
                            <Avatar.Root boxSize="34px">
                              <Avatar.Fallback
                                name={u.nombre}
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                fontSize="12px"
                                fontWeight="700"
                              />
                            </Avatar.Root>
                            <Box minW={0}>
                              <Text fontWeight="600" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                                {u.nombre}
                              </Text>
                              <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                                {u.rol} · {u.correo}
                              </Text>
                            </Box>
                          </HStack>

                          <Button
                            size="2xs"
                            h="26px"
                            px="10px"
                            borderRadius="full"
                            variant="outline"
                            bg="white"
                            borderColor={UI_TOKENS.border}
                            fontSize="11px"
                            flexShrink={0}
                            gap={1}
                            _hover={{
                              borderColor: UI_TOKENS.brandOrange,
                              color: UI_TOKENS.brandOrange,
                            }}
                            onClick={(e) => {
                              e.stopPropagation()
                              onClose()
                              onSelectUser(u)
                            }}
                          >
                            Ver perfil <LuExternalLink size={11} />
                          </Button>
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Box>
            </Dialog.Body>

            <ModalShellFooter onBack={onClose} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function PersonProfileDialog({
  profile,
  onClose,
  onSelectVinculo,
}: {
  profile: PersonProfile | null
  onClose: () => void
  onSelectVinculo?: (target: { operadorId: string; rsId: string }) => void
}) {
  if (!profile) return null

  return (
    <Dialog.Root
      open={Boolean(profile)}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
      placement="center"
      scrollBehavior="inside"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS} zIndex={1900}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="520px">
            <ModalShellHeader title="Perfil de usuario" onBack={onClose} />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Box {...WHITE_CARD_PROPS}>
                <Stack gap="18px">
                  <HStack gap="12px">
                    <Avatar.Root boxSize="44px">
                      <Avatar.Fallback
                        name={profile.nombre}
                        bg={UI_TOKENS.brandOrangeSoft}
                        color={UI_TOKENS.brandOrange}
                        fontSize="14px"
                        fontWeight="700"
                      />
                    </Avatar.Root>
                    <Box minW={0}>
                      <HStack gap={2} mb={0.5} flexWrap="wrap">
                        <Text {...FIELD_TITLE_PROPS}>{profile.nombre}</Text>
                        <StatusPill estado={profile.estado} />
                      </HStack>
                      <Text fontSize="12px" color={UI_TOKENS.textMuted} fontWeight="500">
                        {profile.rol}
                      </Text>
                    </Box>
                  </HStack>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                    <Box p="10px 12px" borderRadius="10px" bg={UI_TOKENS.subCardBg}>
                      <Text fontSize="11px" fontWeight="500" color={UI_TOKENS.textMuted} mb={1}>
                        Correo electrónico
                      </Text>
                      <HStack gap={1.5} fontSize="13px" color={UI_TOKENS.textPrimary}>
                        <LuMail size={14} color={UI_TOKENS.brandOrange} />
                        <Text truncate>{profile.correo}</Text>
                      </HStack>
                    </Box>

                    <Box p="10px 12px" borderRadius="10px" bg={UI_TOKENS.subCardBg}>
                      <Text fontSize="11px" fontWeight="500" color={UI_TOKENS.textMuted} mb={1}>
                        Teléfono
                      </Text>
                      <HStack gap={1.5} fontSize="13px" color={UI_TOKENS.textPrimary}>
                        <LuPhone size={14} color={UI_TOKENS.brandOrange} />
                        <Text>{profile.telefono}</Text>
                      </HStack>
                    </Box>
                  </SimpleGrid>

                  <Box pt="4px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                    <Text {...SUB_LABEL_PROPS} mb="10px">
                      Entidades vinculadas ({profile.vinculos.length})
                    </Text>
                    {profile.vinculos.length === 0 ? (
                      <Text py={3} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                        Sin entidades vinculadas activas.
                      </Text>
                    ) : (
                      <Stack gap="6px" maxH="220px" overflowY="auto">
                        {profile.vinculos.map((v, idx) => (
                          <Flex
                            key={v.rsId}
                            py="8px"
                            px="6px"
                            borderRadius="8px"
                            justify="space-between"
                            align="center"
                            gap={2}
                            cursor={onSelectVinculo ? 'pointer' : 'default'}
                            _hover={{ bg: UI_TOKENS.subCardBg }}
                            onClick={() => {
                              if (onSelectVinculo) {
                                onClose()
                                onSelectVinculo({ operadorId: v.operadorId, rsId: v.rsId })
                              }
                            }}
                          >
                            <HStack gap="10px" minW={0}>
                              <EntityCircleIcon index={idx} uniformBlue />
                              <Box minW={0}>
                                <Text fontWeight="500" fontSize="13px" color="#18181B" truncate>
                                  {v.rsNombre}
                                </Text>
                                <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                                  NIT {v.nit} · {v.ciudad} · {v.operadorNombre}
                                </Text>
                              </Box>
                            </HStack>
                            <Badge
                              borderRadius="full"
                              px="10px"
                              h="22px"
                              display="inline-flex"
                              alignItems="center"
                              bg="#F4F4F5"
                              color={UI_TOKENS.textMuted}
                              fontSize="11px"
                              fontWeight="500"
                              textTransform="none"
                              flexShrink={0}
                            >
                              {v.relacion}
                            </Badge>
                          </Flex>
                        ))}
                      </Stack>
                    )}
                  </Box>
                </Stack>
              </Box>
            </Dialog.Body>

            <ModalShellFooter onBack={onClose} />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export interface InlineNewEdsDraft {
  tempId: string
  nombre: string
  pbl: string
  ciudad: string
  direccion: string
  correo: string
  telefono: string
}

export interface InlineNewUserDraft {
  tempId: string
  nombre: string
  correo: string
  telefono: string
  rol: string
}

export interface RazonSocialModalPayload {
  rsData: Omit<RazonSocial, 'id' | 'estado' | 'inactivoPorHerencia'>
  selectedEdsIds: string[]
  newInlineEdsList: InlineNewEdsDraft[]
  selectedUserIds: string[]
  newInlineUsersList: InlineNewUserDraft[]
}

export function RazonSocialFormDialog({
  open,
  initialOperadorId,
  editingRs,
  store,
  onClose,
  onSubmit,
}: {
  open: boolean
  initialOperadorId: string
  editingRs?: RazonSocial
  store: OperadoresStore
  onClose: () => void
  onSubmit: (payload: RazonSocialModalPayload) => void
}) {
  const initialEdsIds = editingRs
    ? getVisibleEdsByRs(store, editingRs.id).map((e) => e.id)
    : []
  const initialUserIds = editingRs
    ? getUsersForRs(store, editingRs.id).map((u) => u.id)
    : []

  const [dirty, setDirty] = useState(false)
  const [operadorId, setOperadorId] = useState(editingRs?.operadorId ?? initialOperadorId)
  const [nombre, setNombre] = useState(editingRs?.nombre ?? '')
  const [nit, setNit] = useState(editingRs?.nit ?? '')
  const [departamento, setDepartamento] = useState(editingRs?.departamento ?? '')
  const [ciudad, setCiudad] = useState(editingRs?.ciudad ?? '')
  const [delegados, setDelegados] = useState(editingRs?.delegados.join(', ') ?? '')
  const [error, setError] = useState('')

  // Asociar o quitar EDS
  const [edsSearch, setEdsSearch] = useState('')
  const [selectedEdsIds, setSelectedEdsIds] = useState<string[]>(initialEdsIds)
  const [inlineNewEdsList, setInlineNewEdsList] = useState<InlineNewEdsDraft[]>([])

  // Asociar o quitar Usuarios
  const [userSearch, setUserSearch] = useState('')
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>(initialUserIds)
  const [inlineNewUsersList, setInlineNewUsersList] = useState<InlineNewUserDraft[]>([])

  // Panel lateral en línea ('eds' | 'user' | null)
  const [activeRightPanel, setActiveRightPanel] = useState<'eds' | 'user' | null>(null)

  const [newEdsNombre, setNewEdsNombre] = useState('')
  const [newEdsPbl, setNewEdsPbl] = useState('')
  const [newEdsCiudad, setNewEdsCiudad] = useState('')
  const [newEdsDireccion, setNewEdsDireccion] = useState('')
  const [newEdsCorreo, setNewEdsCorreo] = useState('')
  const [newEdsTelefono, setNewEdsTelefono] = useState('')
  const [newEdsError, setNewEdsError] = useState('')

  const [newUserNombre, setNewUserNombre] = useState('')
  const [newUserCorreo, setNewUserCorreo] = useState('')
  const [newUserTelefono, setNewUserTelefono] = useState('')
  const [newUserRol, setNewUserRol] = useState('Analista Operativo')
  const [newUserError, setNewUserError] = useState('')

  const cities = departamento ? (DEPARTAMENTOS_COLOMBIA[departamento] ?? []) : []
  const reassigned = Boolean(editingRs && editingRs.operadorId !== operadorId)

  const allEds = getAllVisibleEds(store)
  const rsById = new Map(getAllVisibleRs(store).map((r) => [r.id, r]))

  const filteredEds = allEds.filter((e) => {
    if (!edsSearch.trim()) return true
    const q = normalizeSearchToken(edsSearch)
    return (
      normalizeSearchToken(e.nombre).includes(q) ||
      normalizeSearchToken(e.pbl).includes(q) ||
      normalizeSearchToken(e.ciudad).includes(q)
    )
  })

  const filteredUsers = store.usuarios.filter((u) => {
    if (!userSearch.trim()) return true
    const q = normalizeSearchToken(userSearch)
    return (
      normalizeSearchToken(u.nombre).includes(q) ||
      normalizeSearchToken(u.correo).includes(q) ||
      normalizeSearchToken(u.rol).includes(q)
    )
  })

  const totalEdsSelected = selectedEdsIds.length + inlineNewEdsList.length
  const totalUsersSelected = selectedUserIds.length + inlineNewUsersList.length

  const toggleEds = (edsId: string) => {
    setDirty(true)
    setSelectedEdsIds((prev) =>
      prev.includes(edsId) ? prev.filter((id) => id !== edsId) : [...prev, edsId],
    )
  }

  const toggleUser = (userId: string) => {
    setDirty(true)
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    )
  }

  const resetInlineEds = () => {
    setNewEdsNombre('')
    setNewEdsPbl('')
    setNewEdsCiudad(ciudad || 'Bogotá')
    setNewEdsDireccion('')
    setNewEdsCorreo('')
    setNewEdsTelefono('')
    setNewEdsError('')
  }

  const resetInlineUser = () => {
    setNewUserNombre('')
    setNewUserCorreo('')
    setNewUserTelefono('')
    setNewUserRol('Analista Operativo')
    setNewUserError('')
  }

  const handleCreateInlineEds = () => {
    if (!newEdsNombre.trim() || !newEdsPbl.trim() || !newEdsDireccion.trim() || !newEdsCiudad.trim()) {
      setNewEdsError('Completa Nombre, PBL, Ciudad y Dirección.')
      return
    }
    const dupInStore = allEds.some(
      (e) => normalizeSearchToken(e.pbl) === normalizeSearchToken(newEdsPbl),
    )
    const dupInDrafts = inlineNewEdsList.some(
      (d) => normalizeSearchToken(d.pbl) === normalizeSearchToken(newEdsPbl),
    )
    if (dupInStore || dupInDrafts) {
      setNewEdsError('El código PBL ya está asignado a otra estación.')
      return
    }
    if (newEdsCorreo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEdsCorreo.trim())) {
      setNewEdsError('Ingresa un correo electrónico válido.')
      return
    }

    setDirty(true)
    setInlineNewEdsList((prev) => [
      ...prev,
      {
        tempId: `draft-eds-${Date.now()}`,
        nombre: newEdsNombre.trim(),
        pbl: newEdsPbl.trim(),
        ciudad: newEdsCiudad.trim(),
        direccion: newEdsDireccion.trim(),
        correo: newEdsCorreo.trim() || 'estacion@primax.com.co',
        telefono: newEdsTelefono.trim() || '3104558890',
      },
    ])
    resetInlineEds()
    setActiveRightPanel(null)
  }

  const handleCreateInlineUser = () => {
    if (newUserNombre.trim().length < 3) {
      setNewUserError('Ingresa el nombre completo del usuario.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUserCorreo.trim())) {
      setNewUserError('Ingresa un correo electrónico válido.')
      return
    }

    setDirty(true)
    setInlineNewUsersList((prev) => [
      ...prev,
      {
        tempId: `draft-user-${Date.now()}`,
        nombre: newUserNombre.trim(),
        correo: newUserCorreo.trim(),
        telefono: newUserTelefono.trim() || '+57 310 555 0199',
        rol: newUserRol.trim() || 'Analista Operativo',
      },
    ])
    resetInlineUser()
    setActiveRightPanel(null)
  }

  const requestClose = () => {
    if (confirmDiscardIfDirty(dirty)) onClose()
  }

  const handleSave = () => {
    if (nombre.trim().length < 3 || !nit.trim() || !departamento || !ciudad) {
      setError('Completa Nombre (mín. 3 caracteres), NIT, Departamento y Ciudad.')
      return
    }
    if (!editingRs && !operadorId) {
      setError('Selecciona el Operador padre para la nueva razón social.')
      return
    }
    const dupNit = store.razonesSociales.some(
      (r) =>
        r.estado !== 'eliminado' &&
        r.id !== editingRs?.id &&
        normalizeSearchToken(r.nit) === normalizeSearchToken(nit),
    )
    if (dupNit) {
      setError('Este NIT ya pertenece a otra razón social en Zona D.')
      return
    }
    if (
      activeRightPanel === 'eds' &&
      Boolean(newEdsNombre.trim() || newEdsPbl.trim() || newEdsDireccion.trim())
    ) {
      setError('Confirma o cierra el formulario de nueva estación en el panel derecho antes de guardar.')
      return
    }
    if (
      activeRightPanel === 'user' &&
      Boolean(newUserNombre.trim() || newUserCorreo.trim())
    ) {
      setError('Confirma o cierra el formulario de nuevo usuario en el panel derecho antes de guardar.')
      return
    }

    onSubmit({
      rsData: {
        operadorId,
        nombre: nombre.trim(),
        nit: nit.trim(),
        departamento,
        ciudad,
        delegados: delegados
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      selectedEdsIds,
      newInlineEdsList: inlineNewEdsList,
      selectedUserIds,
      newInlineUsersList: inlineNewUsersList,
    })
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => { if (!e.open) requestClose() }}
      placement="center"
      scrollBehavior="inside"
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content
            {...CENTERED_CONTENT_PROPS}
            maxW={activeRightPanel ? '1100px' : '680px'}
            transition="max-width 0.2s ease"
          >
            <ModalShellHeader
              title={editingRs ? 'Editar razón social' : 'Crear razón social'}
              onBack={requestClose}
            />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Stack gap="14px">
                {error && <ModalErrorBanner message={error} />}

                <Grid
                  templateColumns={{
                    base: '1fr',
                    lg: activeRightPanel ? '1.08fr 0.92fr' : '1fr',
                  }}
                  gap="16px"
                  alignItems="start"
                >
                  <Box {...WHITE_CARD_PROPS}>
                    <Stack gap="20px">
                      {reassigned && (
                        <Box
                          p="10px 12px"
                          borderRadius="10px"
                          bg={UI_TOKENS.warningBg}
                          color={UI_TOKENS.warningText}
                          fontSize="12px"
                          fontWeight="500"
                        >
                          Cambiar de operador recalculará las métricas y permisos de las estaciones asociadas.
                        </Box>
                      )}

                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Operador padre</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...SELECT_FIELD_PROPS}
                              value={operadorId}
                              onChange={(e) => {
                                setDirty(true)
                                setOperadorId(e.target.value)
                              }}
                            >
                              {editingRs && <option value="">Sin operador asignado</option>}
                              {getVisibleOperadores(store).map((op) => (
                                <option key={op.id} value={op.id}>{op.nombre}</option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>NIT</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={nit}
                            onChange={(e) => {
                              setDirty(true)
                              setNit(e.target.value)
                            }}
                            placeholder="900.444.221-1"
                          />
                        </Box>
                      </SimpleGrid>

                      <Box>
                        <Text {...SUB_LABEL_PROPS}>Nombre de razón social</Text>
                        <Input
                          {...INPUT_PROPS}
                          placeholder="Ej. Districar SAS"
                          value={nombre}
                          onChange={(e) => {
                            setDirty(true)
                            setNombre(e.target.value)
                          }}
                        />
                      </Box>

                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Departamento</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...SELECT_FIELD_PROPS}
                              value={departamento}
                              onChange={(e) => {
                                setDirty(true)
                                setDepartamento(e.target.value)
                                setCiudad('')
                              }}
                            >
                              <option value="">Selecciona...</option>
                              {Object.keys(DEPARTAMENTOS_COLOMBIA).map((dep) => (
                                <option key={dep} value={dep}>{dep}</option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Ciudad</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...SELECT_FIELD_PROPS}
                              disabled={!departamento}
                              value={ciudad}
                              onChange={(e) => {
                                setDirty(true)
                                setCiudad(e.target.value)
                              }}
                            >
                              <option value="">Selecciona...</option>
                              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>
                      </SimpleGrid>

                      <Box>
                        <Text {...SUB_LABEL_PROPS}>Delegados (separados por coma)</Text>
                        <Input
                          {...INPUT_PROPS}
                          placeholder="Ej. Juan Torres, Mariana Ramirez Peña"
                          value={delegados}
                          onChange={(e) => {
                            setDirty(true)
                            setDelegados(e.target.value)
                          }}
                        />
                      </Box>

                      {/* SECCIÓN: Asociar o quitar estaciones (EDS) */}
                      <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Flex justify="space-between" align="center" gap={3} mb="10px" flexWrap="wrap">
                          <HStack gap={2} align="baseline">
                            <Text {...FIELD_TITLE_PROPS}>
                              Asociar o quitar estaciones (EDS)
                            </Text>
                            {totalEdsSelected > 0 && (
                              <Text fontSize="12px" fontWeight="500" color={UI_TOKENS.brandOrange}>
                                · {formatSelectedElements(totalEdsSelected)}
                              </Text>
                            )}
                          </HStack>

                          <ModalGrayActionPill
                            label="Nueva estación"
                            active={activeRightPanel === 'eds'}
                            onClick={() => {
                              resetInlineEds()
                              setActiveRightPanel(activeRightPanel === 'eds' ? null : 'eds')
                            }}
                          />
                        </Flex>

                        {totalEdsSelected > 0 && (
                          <Flex gap="6px" flexWrap="wrap" mb="10px">
                            {inlineNewEdsList.map((draft) => (
                              <HStack
                                key={draft.tempId}
                                h="26px"
                                px="10px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                fontSize="12px"
                                fontWeight="500"
                                gap={1.5}
                              >
                                <LuFuel size={12} />
                                <Text as="span">{draft.nombre} · {draft.pbl}</Text>
                                <Box
                                  as="button"
                                  type="button"
                                  cursor="pointer"
                                  display="inline-flex"
                                  title="Quitar estación"
                                  onClick={() => {
                                    setDirty(true)
                                    setInlineNewEdsList((prev) =>
                                      prev.filter((item) => item.tempId !== draft.tempId),
                                    )
                                  }}
                                >
                                  <LuX size={12} />
                                </Box>
                              </HStack>
                            ))}

                            {selectedEdsIds.map((edsId) => {
                              const edsObj = allEds.find((e) => e.id === edsId)
                              if (!edsObj) return null
                              return (
                                <HStack
                                  key={edsObj.id}
                                  h="26px"
                                  px="10px"
                                  borderRadius="full"
                                  bg={UI_TOKENS.mutedBg}
                                  color={UI_TOKENS.headingColor}
                                  fontSize="12px"
                                  fontWeight="500"
                                  gap={1.5}
                                >
                                  <Text as="span">{edsObj.nombre} · {edsObj.pbl}</Text>
                                  <Box
                                    as="button"
                                    type="button"
                                    cursor="pointer"
                                    display="inline-flex"
                                    color={UI_TOKENS.textMuted}
                                    title="Quitar estación"
                                    onClick={() => toggleEds(edsObj.id)}
                                  >
                                    <LuX size={12} />
                                  </Box>
                                </HStack>
                              )
                            })}
                          </Flex>
                        )}

                        <Input
                          {...INPUT_PROPS}
                          value={edsSearch}
                          onChange={(e) => setEdsSearch(e.target.value)}
                          placeholder="Buscar estación por nombre, PBL o ciudad..."
                        />

                        <Stack
                          gap="2px"
                          maxH="164px"
                          overflowY="auto"
                          mt="10px"
                          pr="4px"
                        >
                          {filteredEds.length === 0 ? (
                            <Text py={3} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                              Sin estaciones encontradas. Usa "+ Nueva estación" para crear una.
                            </Text>
                          ) : (
                            filteredEds.map((eds) => {
                              const checked = selectedEdsIds.includes(eds.id)
                              const currentRs = eds.razonSocialId ? rsById.get(eds.razonSocialId) : undefined
                              return (
                                <Flex
                                  key={eds.id}
                                  py="8px"
                                  px="6px"
                                  borderRadius="8px"
                                  align="center"
                                  justify="space-between"
                                  gap={3}
                                  cursor="pointer"
                                  bg={checked ? UI_TOKENS.subCardBg : 'transparent'}
                                  _hover={{ bg: UI_TOKENS.subCardBg }}
                                  onClick={() => toggleEds(eds.id)}
                                >
                                  <HStack gap="12px" minW={0}>
                                    <Checkbox.Root
                                      size="sm"
                                      colorPalette="orange"
                                      checked={checked}
                                      onCheckedChange={() => toggleEds(eds.id)}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Checkbox.HiddenInput />
                                      <Checkbox.Control
                                        borderRadius="4px"
                                        borderColor={checked ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                                      >
                                        <Checkbox.Indicator />
                                      </Checkbox.Control>
                                    </Checkbox.Root>

                                    <Box minW={0}>
                                      <Text fontSize="13px" fontWeight="500" color="#18181B" truncate>
                                        {eds.nombre}
                                      </Text>
                                      <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                                        {eds.pbl} · {eds.ciudad}
                                        {currentRs ? ` · ${currentRs.nombre}` : ' · Sin razón social'}
                                      </Text>
                                    </Box>
                                  </HStack>

                                  <StatusPill estado={eds.estado} inactivoPorHerencia={eds.inactivoPorHerencia} />
                                </Flex>
                              )
                            })
                          )}
                        </Stack>
                      </Box>

                      {/* SECCIÓN: Asociar o quitar usuarios */}
                      <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Flex justify="space-between" align="center" gap={3} mb="10px" flexWrap="wrap">
                          <HStack gap={2} align="baseline">
                            <Text {...FIELD_TITLE_PROPS}>
                              Asociar o quitar usuarios
                            </Text>
                            {totalUsersSelected > 0 && (
                              <Text fontSize="12px" fontWeight="500" color={UI_TOKENS.brandOrange}>
                                · {formatSelectedElements(totalUsersSelected)}
                              </Text>
                            )}
                          </HStack>

                          <ModalGrayActionPill
                            label="Nuevo usuario"
                            active={activeRightPanel === 'user'}
                            onClick={() => {
                              resetInlineUser()
                              setActiveRightPanel(activeRightPanel === 'user' ? null : 'user')
                            }}
                          />
                        </Flex>

                        {totalUsersSelected > 0 && (
                          <Flex gap="6px" flexWrap="wrap" mb="10px">
                            {inlineNewUsersList.map((draft) => (
                              <HStack
                                key={draft.tempId}
                                h="26px"
                                px="10px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                fontSize="12px"
                                fontWeight="500"
                                gap={1.5}
                              >
                                <LuUser size={12} />
                                <Text as="span">{draft.nombre}</Text>
                                <Box
                                  as="button"
                                  type="button"
                                  cursor="pointer"
                                  display="inline-flex"
                                  title="Quitar usuario"
                                  onClick={() => {
                                    setDirty(true)
                                    setInlineNewUsersList((prev) =>
                                      prev.filter((item) => item.tempId !== draft.tempId),
                                    )
                                  }}
                                >
                                  <LuX size={12} />
                                </Box>
                              </HStack>
                            ))}

                            {selectedUserIds.map((uId) => {
                              const uObj = store.usuarios.find((u) => u.id === uId)
                              if (!uObj) return null
                              return (
                                <HStack
                                  key={uObj.id}
                                  h="26px"
                                  px="10px"
                                  borderRadius="full"
                                  bg={UI_TOKENS.mutedBg}
                                  color={UI_TOKENS.headingColor}
                                  fontSize="12px"
                                  fontWeight="500"
                                  gap={1.5}
                                >
                                  <Text as="span">{uObj.nombre}</Text>
                                  <Box
                                    as="button"
                                    type="button"
                                    cursor="pointer"
                                    display="inline-flex"
                                    color={UI_TOKENS.textMuted}
                                    title="Quitar usuario"
                                    onClick={() => toggleUser(uObj.id)}
                                  >
                                    <LuX size={12} />
                                  </Box>
                                </HStack>
                              )
                            })}
                          </Flex>
                        )}

                        <Input
                          {...INPUT_PROPS}
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          placeholder="Buscar usuario por nombre, correo o rol..."
                        />

                        <Stack
                          gap="2px"
                          maxH="160px"
                          overflowY="auto"
                          mt="10px"
                          pr="4px"
                        >
                          {filteredUsers.length === 0 ? (
                            <Text py={3} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                              Sin usuarios encontrados. Usa "+ Nuevo usuario" para registrarlo.
                            </Text>
                          ) : (
                            filteredUsers.map((u) => {
                              const checked = selectedUserIds.includes(u.id)
                              return (
                                <Flex
                                  key={u.id}
                                  py="8px"
                                  px="6px"
                                  borderRadius="8px"
                                  align="center"
                                  justify="space-between"
                                  gap={3}
                                  cursor="pointer"
                                  bg={checked ? UI_TOKENS.subCardBg : 'transparent'}
                                  _hover={{ bg: UI_TOKENS.subCardBg }}
                                  onClick={() => toggleUser(u.id)}
                                >
                                  <HStack gap="12px" minW={0}>
                                    <Checkbox.Root
                                      size="sm"
                                      colorPalette="orange"
                                      checked={checked}
                                      onCheckedChange={() => toggleUser(u.id)}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Checkbox.HiddenInput />
                                      <Checkbox.Control
                                        borderRadius="4px"
                                        borderColor={checked ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                                      >
                                        <Checkbox.Indicator />
                                      </Checkbox.Control>
                                    </Checkbox.Root>

                                    <Box minW={0}>
                                      <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} truncate>
                                        {u.nombre}
                                      </Text>
                                      <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                                        {u.correo}
                                      </Text>
                                    </Box>
                                  </HStack>

                                  <Badge
                                    borderRadius="full"
                                    px="10px"
                                    h="22px"
                                    display="inline-flex"
                                    alignItems="center"
                                    bg="#F4F4F5"
                                    color={UI_TOKENS.textMuted}
                                    fontSize="11px"
                                    fontWeight="500"
                                    textTransform="none"
                                    flexShrink={0}
                                  >
                                    {u.rol}
                                  </Badge>
                                </Flex>
                              )
                            })
                          )}
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>

                  {/* Panel en línea: Nueva Estación */}
                  {activeRightPanel === 'eds' && (
                    <Box {...WHITE_CARD_PROPS}>
                      <Flex justify="space-between" align="center" mb="16px">
                        <Text {...FIELD_TITLE_PROPS}>Nueva estación (EDS)</Text>
                        <IconButton
                          aria-label="Cerrar panel"
                          size="xs"
                          boxSize="30px"
                          minW="30px"
                          variant="plain"
                          borderRadius="full"
                          bg="#F4F4F5"
                          _hover={{ bg: '#E4E4E7' }}
                          onClick={() => {
                            resetInlineEds()
                            setActiveRightPanel(null)
                          }}
                        >
                          <LuX size={14} />
                        </IconButton>
                      </Flex>

                      <Stack gap="12px">
                        {newEdsError && <ModalErrorBanner message={newEdsError} />}

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Nombre de estación</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newEdsNombre}
                            onChange={(e) => {
                              setNewEdsError('')
                              setNewEdsNombre(e.target.value)
                            }}
                            placeholder="Ej. Primax Las Palmas"
                          />
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Código PBL</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newEdsPbl}
                              onChange={(e) => {
                                setNewEdsError('')
                                setNewEdsPbl(e.target.value)
                              }}
                              placeholder="Ej. PBL-60120"
                            />
                          </Box>
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Ciudad</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newEdsCiudad}
                              onChange={(e) => {
                                setNewEdsError('')
                                setNewEdsCiudad(e.target.value)
                              }}
                              placeholder="Ej. Medellín"
                            />
                          </Box>
                        </SimpleGrid>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Dirección</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newEdsDireccion}
                            onChange={(e) => {
                              setNewEdsError('')
                              setNewEdsDireccion(e.target.value)
                            }}
                            placeholder="Ej. Vía Las Palmas Km 8"
                          />
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Correo electrónico</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newEdsCorreo}
                              onChange={(e) => {
                                setNewEdsError('')
                                setNewEdsCorreo(e.target.value)
                              }}
                              placeholder="eds@primax.com.co"
                            />
                          </Box>
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Teléfono</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newEdsTelefono}
                              onChange={(e) => setNewEdsTelefono(e.target.value)}
                              placeholder="3104558890"
                            />
                          </Box>
                        </SimpleGrid>

                        <HStack justify="flex-end" pt="6px" gap="10px">
                          <Button
                            size="sm"
                            h="36px"
                            px="16px"
                            borderRadius="full"
                            variant="plain"
                            bg="#F4F4F5"
                            color={UI_TOKENS.textPrimary}
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: '#E4E4E7' }}
                            onClick={() => {
                              resetInlineEds()
                              setActiveRightPanel(null)
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            h="36px"
                            px="18px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrange}
                            color="white"
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                            onClick={handleCreateInlineEds}
                          >
                            Asociar estación
                          </Button>
                        </HStack>
                      </Stack>
                    </Box>
                  )}

                  {/* Panel en línea: Nuevo Usuario */}
                  {activeRightPanel === 'user' && (
                    <Box {...WHITE_CARD_PROPS}>
                      <Flex justify="space-between" align="center" mb="16px">
                        <Text {...FIELD_TITLE_PROPS}>Nuevo usuario</Text>
                        <IconButton
                          aria-label="Cerrar panel"
                          size="xs"
                          boxSize="30px"
                          minW="30px"
                          variant="plain"
                          borderRadius="full"
                          bg="#F4F4F5"
                          _hover={{ bg: '#E4E4E7' }}
                          onClick={() => {
                            resetInlineUser()
                            setActiveRightPanel(null)
                          }}
                        >
                          <LuX size={14} />
                        </IconButton>
                      </Flex>

                      <Stack gap="12px">
                        {newUserError && <ModalErrorBanner message={newUserError} />}

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Nombre completo</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newUserNombre}
                            onChange={(e) => {
                              setNewUserError('')
                              setNewUserNombre(e.target.value)
                            }}
                            placeholder="Ej. Valentina Montoya"
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Correo electrónico</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={newUserCorreo}
                            onChange={(e) => {
                              setNewUserError('')
                              setNewUserCorreo(e.target.value)
                            }}
                            placeholder="v.montoya@empresa.co"
                          />
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Rol</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newUserRol}
                              onChange={(e) => setNewUserRol(e.target.value)}
                              placeholder="Ej. Jefe de Operaciones"
                            />
                          </Box>
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Teléfono</Text>
                            <Input
                              {...INPUT_PROPS}
                              value={newUserTelefono}
                              onChange={(e) => setNewUserTelefono(e.target.value)}
                              placeholder="+57 310 456 7890"
                            />
                          </Box>
                        </SimpleGrid>

                        <HStack justify="flex-end" pt="6px" gap="10px">
                          <Button
                            size="sm"
                            h="36px"
                            px="16px"
                            borderRadius="full"
                            variant="plain"
                            bg="#F4F4F5"
                            color={UI_TOKENS.textPrimary}
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: '#E4E4E7' }}
                            onClick={() => {
                              resetInlineUser()
                              setActiveRightPanel(null)
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="sm"
                            h="36px"
                            px="18px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrange}
                            color="white"
                            fontSize="13px"
                            fontWeight="500"
                            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                            onClick={handleCreateInlineUser}
                          >
                            Asociar usuario
                          </Button>
                        </HStack>
                      </Stack>
                    </Box>
                  )}
                </Grid>
              </Stack>
            </Dialog.Body>

            <ModalShellFooter
              onBack={requestClose}
              primaryLabel={editingRs ? 'Guardar cambios' : 'Crear razón social'}
              onPrimary={handleSave}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function EdsFormDialog({
  open,
  initialOperadorId,
  initialRsId,
  editingEds,
  store,
  onClose,
  onSubmit,
}: {
  open: boolean
  initialOperadorId: string
  initialRsId: string
  editingEds?: Eds
  store: OperadoresStore
  onClose: () => void
  onSubmit: (
    data: Omit<Eds, 'id' | 'estado' | 'inactivoPorHerencia' | 'campanasActivas'>,
  ) => void
}) {
  const [dirty, setDirty] = useState(false)
  const [operadorId, setOperadorId] = useState(editingEds?.operadorId ?? initialOperadorId)
  const availableRs = operadorId
    ? getVisibleRsByOperador(store, operadorId)
    : getAllVisibleRs(store)
  const [razonSocialId, setRazonSocialId] = useState(
    editingEds?.razonSocialId ?? initialRsId ?? availableRs[0]?.id ?? '',
  )
  const [nombre, setNombre] = useState(editingEds?.nombre ?? '')
  const [pbl, setPbl] = useState(editingEds?.pbl ?? '')
  const [correo, setCorreo] = useState(editingEds?.correo ?? '')
  const [telefono, setTelefono] = useState(editingEds?.telefono ?? '')
  const [direccion, setDireccion] = useState(editingEds?.direccion ?? '')
  const [ciudad, setCiudad] = useState(editingEds?.ciudad ?? 'Bogotá')
  const [lat, setLat] = useState(String(editingEds?.coordenadas.lat ?? 4.65))
  const [lng, setLng] = useState(String(editingEds?.coordenadas.lng ?? -74.08))
  const [area, setArea] = useState(editingEds?.area ?? AREAS_CATALOG[0])
  const [areaTm, setAreaTm] = useState(editingEds?.areaTm ?? AREAS_TM_CATALOG[0])
  const [areaComercial, setAreaComercial] = useState(
    editingEds?.areaComercial ?? AREAS_COMERCIALES_CATALOG[0],
  )
  const [gestorCampana, setGestorCampana] = useState(
    editingEds?.gestorCampana ?? GESTORES_TM_CATALOG[0],
  )
  const [tmLider, setTmLider] = useState(editingEds?.tmLider ?? TM_LIDERES_CATALOG[0])
  const [cantidadVendedores, setCantidadVendedores] = useState(
    String(editingEds?.cantidadVendedores ?? 10),
  )
  const [cantidadCanopies, setCantidadCanopies] = useState(
    String(editingEds?.cantidadCanopies ?? 2),
  )
  const [programaId, setProgramaId] = useState(editingEds?.programasAfiliados[0]?.id ?? '')
  const [error, setError] = useState('')

  const reassignedRs = Boolean(editingEds && editingEds.razonSocialId !== razonSocialId)

  const requestClose = () => {
    if (confirmDiscardIfDirty(dirty)) onClose()
  }

  const handleSave = () => {
    if (!nombre.trim() || !pbl.trim() || !razonSocialId || !direccion.trim() || !ciudad.trim()) {
      setError('Completa Nombre, PBL, Razón Social, Dirección y Ciudad.')
      return
    }
    const dupPbl = store.estaciones.some(
      (e) =>
        e.estado !== 'eliminado' &&
        e.id !== editingEds?.id &&
        normalizeSearchToken(e.pbl) === normalizeSearchToken(pbl),
    )
    if (dupPbl) {
      setError('El código PBL ya se encuentra asignado a otra EDS.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError('Ingresa un correo electrónico válido.')
      return
    }
    const digits = telefono.replace(/\D/g, '')
    if (digits.length < 7 || digits.length > 15) {
      setError('El teléfono debe tener entre 7 y 15 dígitos.')
      return
    }
    const nLat = Number(lat)
    const nLng = Number(lng)
    if (Number.isNaN(nLat) || nLat < -90 || nLat > 90 || Number.isNaN(nLng) || nLng < -180 || nLng > 180) {
      setError('Coordenadas inválidas: Latitud [-90, 90], Longitud [-180, 180].')
      return
    }
    const chosenProg = PROGRAMAS_DISPONIBLES.find((p) => p.id === programaId)
    const chosenRs = store.razonesSociales.find((r) => r.id === razonSocialId)
    onSubmit({
      operadorId: chosenRs?.operadorId ?? operadorId,
      razonSocialId,
      nombre: nombre.trim(),
      pbl: pbl.trim(),
      correo: correo.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      ciudad: ciudad.trim(),
      coordenadas: { lat: nLat, lng: nLng },
      area,
      areaTm,
      areaComercial,
      gestorCampana,
      tmLider,
      cantidadVendedores: Math.max(0, Number(cantidadVendedores) || 0),
      cantidadCanopies: Math.max(0, Number(cantidadCanopies) || 0),
      programasAfiliados: editingEds
        ? editingEds.programasAfiliados
        : chosenProg
          ? [chosenProg]
          : [],
    })
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => { if (!e.open) requestClose() }}
      placement="center"
      scrollBehavior="inside"
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="820px">
            <ModalShellHeader
              title={editingEds ? 'Editar estación' : 'Añadir estación'}
              onBack={requestClose}
            />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Stack gap="12px">
                {error && <ModalErrorBanner message={error} />}

                <Box {...WHITE_CARD_PROPS}>
                  <Stack gap="20px">
                    {reassignedRs && (
                      <Box
                        p="10px 12px"
                        borderRadius="10px"
                        bg={UI_TOKENS.warningBg}
                        color={UI_TOKENS.warningText}
                        fontSize="12px"
                        fontWeight="500"
                      >
                        Cambiar la razón social actualizará los contadores del operador y los accesos vinculados.
                      </Box>
                    )}

                    <Box>
                      <Text {...FIELD_TITLE_PROPS} mb="12px">Identificación y relación</Text>
                      <SimpleGrid columns={{ base: 1, md: 2 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Operador</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...SELECT_FIELD_PROPS}
                              value={operadorId}
                              onChange={(e) => {
                                const nextOp = e.target.value
                                setDirty(true)
                                setOperadorId(nextOp)
                                const nextRs = nextOp
                                  ? getVisibleRsByOperador(store, nextOp)
                                  : getAllVisibleRs(store)
                                setRazonSocialId(nextRs[0]?.id ?? '')
                              }}
                            >
                              <option value="">Todos los operadores</option>
                              {getVisibleOperadores(store).map((op) => (
                                <option key={op.id} value={op.id}>{op.nombre}</option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Razón social</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...SELECT_FIELD_PROPS}
                              value={razonSocialId}
                              onChange={(e) => {
                                setDirty(true)
                                setRazonSocialId(e.target.value)
                              }}
                            >
                              <option value="">Selecciona razón social...</option>
                              {availableRs.map((r) => (
                                <option key={r.id} value={r.id}>{r.nombre} ({r.nit})</option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Nombre de estación</Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="Ej. Primax Envigado"
                            value={nombre}
                            onChange={(e) => { setDirty(true); setNombre(e.target.value) }}
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Código PBL</Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="Ej. PBL-10500"
                            value={pbl}
                            onChange={(e) => { setDirty(true); setPbl(e.target.value) }}
                          />
                        </Box>
                      </SimpleGrid>
                    </Box>

                    <Box pt="16px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                      <Text {...FIELD_TITLE_PROPS} mb="12px">Contacto y ubicación</Text>
                      <SimpleGrid columns={{ base: 1, md: 3 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Correo electrónico</Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="estacion@primax.com"
                            value={correo}
                            onChange={(e) => { setDirty(true); setCorreo(e.target.value) }}
                          />
                        </Box>
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Teléfono</Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="3104558890"
                            value={telefono}
                            onChange={(e) => { setDirty(true); setTelefono(e.target.value) }}
                          />
                        </Box>
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Ciudad</Text>
                          <Input
                            {...INPUT_PROPS}
                            value={ciudad}
                            onChange={(e) => { setDirty(true); setCiudad(e.target.value) }}
                          />
                        </Box>
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Dirección</Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="Av. El Poblado Cra. 43A # 11-40"
                            value={direccion}
                            onChange={(e) => { setDirty(true); setDireccion(e.target.value) }}
                          />
                        </Box>
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Latitud</Text>
                          <Input
                            {...INPUT_PROPS}
                            type="number"
                            step="any"
                            value={lat}
                            onChange={(e) => { setDirty(true); setLat(e.target.value) }}
                          />
                        </Box>
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Longitud</Text>
                          <Input
                            {...INPUT_PROPS}
                            type="number"
                            step="any"
                            value={lng}
                            onChange={(e) => { setDirty(true); setLng(e.target.value) }}
                          />
                        </Box>
                      </SimpleGrid>
                    </Box>

                    <Box pt="16px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                      <Text {...FIELD_TITLE_PROPS} mb="12px">Estructura comercial y capacidad</Text>
                      <SimpleGrid columns={{ base: 1, md: 3 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Área</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field {...SELECT_FIELD_PROPS} value={area} onChange={(e) => { setDirty(true); setArea(e.target.value) }}>
                              {AREAS_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Área comercial</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field {...SELECT_FIELD_PROPS} value={areaComercial} onChange={(e) => { setDirty(true); setAreaComercial(e.target.value) }}>
                              {AREAS_COMERCIALES_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Gestor TM</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field {...SELECT_FIELD_PROPS} value={gestorCampana} onChange={(e) => { setDirty(true); setGestorCampana(e.target.value) }}>
                              {GESTORES_TM_CATALOG.map((g) => <option key={g} value={g}>{g}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>TM líder</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field {...SELECT_FIELD_PROPS} value={tmLider} onChange={(e) => { setDirty(true); setTmLider(e.target.value) }}>
                              {TM_LIDERES_CATALOG.map((t) => <option key={t} value={t}>{t}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Área del TM</Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field {...SELECT_FIELD_PROPS} value={areaTm} onChange={(e) => { setDirty(true); setAreaTm(e.target.value) }}>
                              {AREAS_TM_CATALOG.map((a) => <option key={a} value={a}>{a}</option>)}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        {!editingEds && (
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Programa inicial (opcional)</Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field {...SELECT_FIELD_PROPS} value={programaId} onChange={(e) => { setDirty(true); setProgramaId(e.target.value) }}>
                                <option value="">Sin programa inicial</option>
                                {PROGRAMAS_DISPONIBLES.map((p) => (
                                  <option key={p.id} value={p.id}>{p.nombre}</option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>
                        )}

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Vendedores</Text>
                          <Input
                            {...INPUT_PROPS}
                            type="number"
                            min={0}
                            value={cantidadVendedores}
                            onChange={(e) => { setDirty(true); setCantidadVendedores(e.target.value) }}
                          />
                        </Box>

                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Canopies</Text>
                          <Input
                            {...INPUT_PROPS}
                            type="number"
                            min={0}
                            value={cantidadCanopies}
                            onChange={(e) => { setDirty(true); setCantidadCanopies(e.target.value) }}
                          />
                        </Box>
                      </SimpleGrid>
                    </Box>
                  </Stack>
                </Box>
              </Stack>
            </Dialog.Body>

            <ModalShellFooter
              onBack={requestClose}
              primaryLabel={editingEds ? 'Guardar cambios' : 'Añadir estación'}
              onPrimary={handleSave}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function StatusConfirmDialog({
  target,
  store,
  onClose,
  onConfirm,
}: {
  target: { level: 'operador' | 'rs' | 'eds'; id: string; nombre: string; currentStatus: 'activo' | 'inactivo' } | null
  store: OperadoresStore
  onClose: () => void
  onConfirm: () => void
}) {
  if (!target) return null
  const deactivating = target.currentStatus === 'activo'

  let impactText = ''
  const metrics: { label: string; value: number }[] = []

  if (target.level === 'operador') {
    const rsCount = getVisibleRsByOperador(store, target.id).length
    const edsList = getVisibleEdsByOperador(store, target.id)
    const campaigns = edsList.reduce((a, b) => a + b.campanasActivas, 0)
    metrics.push(
      { label: 'Razones sociales', value: rsCount },
      { label: 'Estaciones (EDS)', value: edsList.length },
      { label: 'Campañas activas', value: campaigns },
    )
    impactText = deactivating
      ? 'Se desactivará el operador y sus entidades activas pasarán a estado inactivo por herencia.'
      : 'Se activarán las entidades suspendidas por herencia, respetando las desactivadas manualmente.'
  } else if (target.level === 'rs') {
    const edsList = getVisibleEdsByRs(store, target.id)
    const activeEds = edsList.filter((e) => e.estado === 'activo').length
    const campaigns = edsList.reduce((a, b) => a + b.campanasActivas, 0)
    metrics.push(
      { label: 'EDS activas', value: activeEds },
      { label: 'Total EDS', value: edsList.length },
      { label: 'Campañas activas', value: campaigns },
    )
    impactText = deactivating
      ? 'Las estaciones activas vinculadas a esta razón social quedarán suspendidas por herencia.'
      : 'Se restaurarán las estaciones suspendidas por herencia en esta razón social.'
  } else {
    const eds = store.estaciones.find((e) => e.id === target.id)
    if (eds) {
      metrics.push(
        { label: 'Campañas activas', value: eds.campanasActivas },
        { label: 'Programas afiliados', value: eds.programasAfiliados.length },
      )
    }
    impactText = deactivating
      ? 'La estación pasará a estado inactivo manual sin alterar a su razón social ni al operador.'
      : 'La estación volverá a estar activa y disponible para operación inmediatamente.'
  }

  return (
    <Dialog.Root
      open={Boolean(target)}
      onOpenChange={(e) => { if (!e.open) onClose() }}
      placement="center"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="480px">
            <ModalShellHeader
              title={deactivating ? 'Desactivar registro' : 'Activar registro'}
              onBack={onClose}
            />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Box {...WHITE_CARD_PROPS}>
                <Stack gap="14px">
                  <Text {...FIELD_TITLE_PROPS}>{target.nombre}</Text>
                  <Text fontSize="13px" color={UI_TOKENS.textMuted} lineHeight="1.5">
                    {impactText}
                  </Text>

                  {metrics.length > 0 && (
                    <SimpleGrid columns={metrics.length} gap="8px" pt="2px">
                      {metrics.map((m) => (
                        <Box
                          key={m.label}
                          px="12px"
                          py="10px"
                          borderRadius="10px"
                          bg="#F4F4F5"
                        >
                          <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                            {m.label}
                          </Text>
                          <Text
                            fontSize="18px"
                            fontWeight="700"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {m.value}
                          </Text>
                        </Box>
                      ))}
                    </SimpleGrid>
                  )}
                </Stack>
              </Box>
            </Dialog.Body>

            <ModalShellFooter
              onBack={onClose}
              primaryLabel={deactivating ? 'Desactivar' : 'Activar'}
              onPrimary={onConfirm}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function DeleteConfirmDialog({
  target,
  store,
  onClose,
  onConfirm,
}: {
  target: { level: 'operador' | 'rs' | 'eds'; id: string; nombre: string } | null
  store: OperadoresStore
  onClose: () => void
  onConfirm: () => void
}) {
  const [typedName, setTypedName] = useState('')

  if (!target) return null
  const blockReason = checkDeleteBlockReason(store, target.level, target.id)
  const requiresExactName = target.level === 'operador'
  const matchesName = !requiresExactName || typedName.trim() === target.nombre.trim()

  return (
    <Dialog.Root
      open={Boolean(target)}
      onOpenChange={(e) => { if (!e.open) onClose() }}
      placement="center"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="480px">
            <ModalShellHeader title="Eliminar registro" onBack={onClose} />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Box {...WHITE_CARD_PROPS}>
                <Stack gap="14px" w="full">
                  <Text {...FIELD_TITLE_PROPS}>{target.nombre}</Text>

                  {blockReason ? (
                    <ModalErrorBanner message={blockReason} />
                  ) : (
                    <>
                      <Text fontSize="13px" color={UI_TOKENS.textMuted} lineHeight="1.5" w="full">
                        Se eliminará el registro y sus entidades asociadas. Esta acción no se puede deshacer.
                      </Text>

                      {requiresExactName && (
                        <Box w="full" pt="2px">
                          <Text {...SUB_LABEL_PROPS} w="full">
                            Escribe <b>{target.nombre}</b> para confirmar
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            w="full"
                            value={typedName}
                            onChange={(e) => setTypedName(e.target.value)}
                            placeholder={target.nombre}
                          />
                        </Box>
                      )}
                    </>
                  )}
                </Stack>
              </Box>
            </Dialog.Body>

            <ModalShellFooter
              onBack={onClose}
              primaryLabel="Eliminar"
              onPrimary={onConfirm}
              primaryDisabled={Boolean(blockReason) || !matchesName}
              danger
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export type ExportEntityType = 'operadores' | 'razones_sociales' | 'eds' | 'usuarios'

export interface ExportDialogContext {
  defaultEntity: ExportEntityType
  scopeLabel?: string
  operadorId?: string
  rsId?: string
  edsId?: string
}

interface ColumnDef<T> {
  id: string
  label: string
  getValue: (item: T) => string | number
}

export function ExportDialog({
  context,
  store,
  onClose,
}: {
  context: ExportDialogContext | null
  store: OperadoresStore
  onClose: () => void
}) {
  const [exportMode, setExportMode] = useState<'all-eds' | 'custom'>('custom')
  const [entityType, setEntityType] = useState<ExportEntityType>(
    context?.defaultEntity ?? 'operadores',
  )
  const [scopeMode, setScopeMode] = useState<'context' | 'all'>(
    context?.scopeLabel ? 'context' : 'all',
  )
  const [filterOperadorId, setFilterOperadorId] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos')

  const opsById = new Map(getVisibleOperadores(store).map((o) => [o.id, o]))
  const rsById = new Map(getAllVisibleRs(store).map((r) => [r.id, r]))

  const opColumns: ColumnDef<Operador>[] = [
    { id: 'nombre', label: 'Operador', getValue: (o) => o.nombre },
    { id: 'dealers', label: 'Dealers', getValue: (o) => getDealersForOperador(o).join(' | ') || 'Sin asignar' },
    { id: 'rs', label: 'Razones sociales', getValue: (o) => getVisibleRsByOperador(store, o.id).length },
    { id: 'eds', label: 'Estaciones (EDS)', getValue: (o) => getVisibleEdsByOperador(store, o.id).length },
    { id: 'usuarios', label: 'Usuarios únicos', getValue: (o) => getUniqueUsersForOperador(store, o.id).length },
    { id: 'creacion', label: 'Fecha de creación', getValue: (o) => formatSpanishDate(o.fechaCreacion) },
    { id: 'estado', label: 'Estado', getValue: (o) => o.estado },
  ]

  const rsColumns: ColumnDef<RazonSocial>[] = [
    { id: 'nombre', label: 'Razón social', getValue: (r) => r.nombre },
    { id: 'nit', label: 'NIT', getValue: (r) => r.nit },
    { id: 'operador', label: 'Operador', getValue: (r) => (r.operadorId ? (opsById.get(r.operadorId)?.nombre ?? 'Sin operador') : 'Sin operador') },
    { id: 'departamento', label: 'Departamento', getValue: (r) => r.departamento },
    { id: 'ciudad', label: 'Ciudad', getValue: (r) => r.ciudad },
    { id: 'delegados', label: 'Delegados', getValue: (r) => r.delegados.join(' | ') },
    { id: 'eds', label: 'Estaciones (EDS)', getValue: (r) => getVisibleEdsByRs(store, r.id).length },
    { id: 'usuarios', label: 'Usuarios', getValue: (r) => getUsersForRs(store, r.id).length },
    { id: 'estado', label: 'Estado', getValue: (r) => r.estado },
  ]

  const edsColumns: ColumnDef<Eds>[] = [
    { id: 'nombre', label: 'Estación (EDS)', getValue: (e) => e.nombre },
    { id: 'pbl', label: 'Código PBL', getValue: (e) => e.pbl },
    { id: 'estado', label: 'Estado', getValue: (e) => e.estado },
    { id: 'rs', label: 'Razón social', getValue: (e) => (e.razonSocialId ? (rsById.get(e.razonSocialId)?.nombre ?? 'Sin razón social') : 'Sin razón social') },
    { id: 'nit', label: 'NIT razón social', getValue: (e) => (e.razonSocialId ? (rsById.get(e.razonSocialId)?.nit ?? '') : '') },
    { id: 'operador', label: 'Operador', getValue: (e) => {
      const parentRs = e.razonSocialId ? rsById.get(e.razonSocialId) : undefined
      const opId = parentRs?.operadorId || e.operadorId
      return opId ? (opsById.get(opId)?.nombre ?? 'Sin operador') : 'Sin operador'
    }},
    { id: 'ciudad', label: 'Ciudad', getValue: (e) => e.ciudad },
    { id: 'direccion', label: 'Dirección', getValue: (e) => e.direccion },
    { id: 'correo', label: 'Correo', getValue: (e) => e.correo },
    { id: 'telefono', label: 'Teléfono', getValue: (e) => e.telefono },
    { id: 'area', label: 'Área', getValue: (e) => e.area },
    { id: 'areaComercial', label: 'Área comercial', getValue: (e) => e.areaComercial },
    { id: 'gestorTm', label: 'Gestor TM', getValue: (e) => e.gestorCampana },
    { id: 'tmLider', label: 'TM líder', getValue: (e) => e.tmLider },
    { id: 'areaTm', label: 'Área del TM', getValue: (e) => e.areaTm },
    { id: 'vendedores', label: 'Vendedores', getValue: (e) => e.cantidadVendedores },
    { id: 'canopies', label: 'Canopies', getValue: (e) => e.cantidadCanopies },
    { id: 'campanas', label: 'Campañas activas', getValue: (e) => e.campanasActivas },
    { id: 'programas', label: 'Programas afiliados', getValue: (e) => e.programasAfiliados.map((p) => p.nombre).join(' | ') },
  ]

  const userColumns: ColumnDef<PersonProfile>[] = [
    { id: 'nombre', label: 'Nombre', getValue: (u) => u.nombre },
    { id: 'rol', label: 'Rol', getValue: (u) => u.rol },
    { id: 'correo', label: 'Correo electrónico', getValue: (u) => u.correo },
    { id: 'telefono', label: 'Teléfono', getValue: (u) => u.telefono },
    { id: 'entidades', label: 'Razones sociales vinculadas', getValue: (u) => u.vinculos.map((v) => v.rsNombre).join(' | ') },
    { id: 'operadores', label: 'Operadores vinculados', getValue: (u) => Array.from(new Set(u.vinculos.map((v) => v.operadorNombre))).join(' | ') },
  ]

  const allColsForEntity =
    entityType === 'operadores'
      ? opColumns
      : entityType === 'razones_sociales'
        ? rsColumns
        : entityType === 'eds'
          ? edsColumns
          : userColumns

  const [excludedColIds, setExcludedColIds] = useState<Record<string, boolean>>({})

  if (!context) return null

  const activeColIds = allColsForEntity
    .map((c) => c.id)
    .filter((id) => !excludedColIds[`${entityType}:${id}`])

  const toggleColumn = (colId: string) => {
    const key = `${entityType}:${colId}`
    setExcludedColIds((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const selectAllColumns = () => {
    const next = { ...excludedColIds }
    for (const col of allColsForEntity) {
      delete next[`${entityType}:${col.id}`]
    }
    setExcludedColIds(next)
  }

  const clearAllColumns = () => {
    const next = { ...excludedColIds }
    // Keep at least first column checked so export stays valid
    allColsForEntity.forEach((col, idx) => {
      next[`${entityType}:${col.id}`] = idx > 0
    })
    setExcludedColIds(next)
  }

  // Compute target rows dynamically for live preview & export
  const buildExportPayload = (): { filename: string; headers: string[]; rows: (string | number)[][] } => {
    if (exportMode === 'all-eds') {
      const list = getAllVisibleEds(store).filter(
        (e) => statusFilter === 'todos' || e.estado === statusFilter,
      )
      return {
        filename: 'todas-las-eds-zona-d.csv',
        headers: edsColumns.map((c) => c.label),
        rows: list.map((item) => edsColumns.map((c) => c.getValue(item))),
      }
    }

    const useContextScope = scopeMode === 'context' && Boolean(context.scopeLabel)

    if (entityType === 'operadores') {
      const chosenCols = opColumns.filter((c) => activeColIds.includes(c.id))
      let list = getVisibleOperadores(store)
      if (useContextScope && context.operadorId) {
        list = list.filter((o) => o.id === context.operadorId)
      } else if (filterOperadorId) {
        list = list.filter((o) => o.id === filterOperadorId)
      }
      list = list.filter((o) => statusFilter === 'todos' || o.estado === statusFilter)
      return {
        filename: 'operadores-personalizado.csv',
        headers: chosenCols.map((c) => c.label),
        rows: list.map((item) => chosenCols.map((c) => c.getValue(item))),
      }
    }

    if (entityType === 'razones_sociales') {
      const chosenCols = rsColumns.filter((c) => activeColIds.includes(c.id))
      let list = getAllVisibleRs(store)
      if (useContextScope && context.rsId) {
        list = list.filter((r) => r.id === context.rsId)
      } else if (useContextScope && context.operadorId) {
        list = list.filter((r) => r.operadorId === context.operadorId)
      } else if (filterOperadorId) {
        list = list.filter((r) => r.operadorId === filterOperadorId)
      }
      list = list.filter((r) => statusFilter === 'todos' || r.estado === statusFilter)
      return {
        filename: 'razones-sociales-personalizado.csv',
        headers: chosenCols.map((c) => c.label),
        rows: list.map((item) => chosenCols.map((c) => c.getValue(item))),
      }
    }

    if (entityType === 'eds') {
      const chosenCols = edsColumns.filter((c) => activeColIds.includes(c.id))
      let list = getAllVisibleEds(store)
      if (useContextScope && context.edsId) {
        list = list.filter((e) => e.id === context.edsId)
      } else if (useContextScope && context.rsId) {
        list = list.filter((e) => e.razonSocialId === context.rsId)
      } else if (useContextScope && context.operadorId) {
        list = list.filter((e) => e.operadorId === context.operadorId)
      } else if (filterOperadorId) {
        list = list.filter((e) => e.operadorId === filterOperadorId)
      }
      list = list.filter((e) => statusFilter === 'todos' || e.estado === statusFilter)
      return {
        filename: 'estaciones-eds-personalizado.csv',
        headers: chosenCols.map((c) => c.label),
        rows: list.map((item) => chosenCols.map((c) => c.getValue(item))),
      }
    }

    const chosenCols = userColumns.filter((c) => activeColIds.includes(c.id))
    let list = getAllSearchablePeople(store)
    if (useContextScope && context.rsId) {
      list = list.filter((u) => u.vinculos.some((v) => v.rsId === context.rsId))
    } else if (useContextScope && context.operadorId) {
      list = list.filter((u) => u.vinculos.some((v) => v.operadorId === context.operadorId))
    } else if (filterOperadorId) {
      list = list.filter((u) => u.vinculos.some((v) => v.operadorId === filterOperadorId))
    }
    return {
      filename: 'usuarios-personalizado.csv',
      headers: chosenCols.map((c) => c.label),
      rows: list.map((item) => chosenCols.map((c) => c.getValue(item))),
    }
  }

  const preview = buildExportPayload()

  const handleDownload = () => {
    if (preview.headers.length === 0) return
    downloadCsv(preview.filename, preview.headers, preview.rows)
    toaster.create({
      title: 'Exportación completada',
      description: `Se descargaron ${preview.rows.length} registros en ${preview.filename}.`,
      type: 'success',
    })
    onClose()
  }

  return (
    <Dialog.Root
      open={Boolean(context)}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
      placement="center"
      scrollBehavior="inside"
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content {...CENTERED_CONTENT_PROPS} maxW="680px">
            <ModalShellHeader title="Exportar información" onBack={onClose} />

            <Dialog.Body {...SCROLLABLE_BODY_PROPS}>
              <Box {...WHITE_CARD_PROPS}>
                <Stack gap="18px">
                  {/* 1. Modo principal de exportación */}
                  <Box>
                    <Text {...FIELD_TITLE_PROPS} mb="10px">
                      Modo de exportación
                    </Text>
                    <SimpleGrid columns={{ base: 1, sm: 2 }} gap="10px">
                      <Box
                        p="14px"
                        borderRadius="14px"
                        border="1.5px solid"
                        borderColor={exportMode === 'custom' ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                        bg={exportMode === 'custom' ? UI_TOKENS.brandOrangeSoft : 'white'}
                        cursor="pointer"
                        onClick={() => setExportMode('custom')}
                      >
                        <HStack justify="space-between" mb="4px">
                          <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                            Exportación personalizada
                          </Text>
                          <LuUpload size={14} color={UI_TOKENS.brandOrange} />
                        </HStack>
                        <Text fontSize="11px" color={UI_TOKENS.textMuted} lineHeight="1.4">
                          Tipifica qué entidad exportar, filtra por alcance o estado y elige las columnas.
                        </Text>
                      </Box>

                      <Box
                        p="14px"
                        borderRadius="14px"
                        border="1.5px solid"
                        borderColor={exportMode === 'all-eds' ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                        bg={exportMode === 'all-eds' ? UI_TOKENS.brandOrangeSoft : 'white'}
                        cursor="pointer"
                        onClick={() => setExportMode('all-eds')}
                      >
                        <HStack justify="space-between" mb="4px">
                          <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                            Todas las EDS (global)
                          </Text>
                          <LuFuel size={14} color={UI_TOKENS.brandOrange} />
                        </HStack>
                        <Text fontSize="11px" color={UI_TOKENS.textMuted} lineHeight="1.4">
                          Exporta todas las estaciones de servicio sin importar a qué razón social pertenezcan.
                        </Text>
                      </Box>
                    </SimpleGrid>
                  </Box>

                  {exportMode === 'all-eds' ? (
                    <Box pt="12px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                      <Text {...SUB_LABEL_PROPS}>Filtrar estaciones por estado</Text>
                      <HStack gap="8px" flexWrap="wrap">
                        {(['todos', 'activo', 'inactivo'] as const).map((st) => {
                          const active = statusFilter === st
                          return (
                            <Button
                              key={st}
                              size="xs"
                              h="32px"
                              px="14px"
                              borderRadius="full"
                              variant="plain"
                              bg={active ? UI_TOKENS.darkPill : '#F4F4F5'}
                              color={active ? 'white' : UI_TOKENS.textPrimary}
                              fontSize="12px"
                              fontWeight={active ? '600' : '500'}
                              onClick={() => setStatusFilter(st)}
                            >
                              {st === 'todos' ? 'Todas las EDS' : st === 'activo' ? 'Solo activas' : 'Solo inactivas'}
                            </Button>
                          )
                        })}
                      </HStack>
                      <Text fontSize="12px" color={UI_TOKENS.textMuted} mt="12px">
                        Incluye las 19 columnas operativas, comerciales, razón social actual (o sin asignar) y programas afiliados de cada estación.
                      </Text>
                    </Box>
                  ) : (
                    <>
                      {/* 2. Tipificación de entidad */}
                      <Box pt="12px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Text {...FIELD_TITLE_PROPS} mb="10px">
                          ¿Qué deseas exportar?
                        </Text>
                        <SimpleGrid columns={{ base: 2, sm: 4 }} gap="8px">
                          {(
                            [
                              { id: 'operadores', label: 'Operadores' },
                              { id: 'razones_sociales', label: 'Razones sociales' },
                              { id: 'eds', label: 'Estaciones (EDS)' },
                              { id: 'usuarios', label: 'Usuarios' },
                            ] as const
                          ).map((opt) => {
                            const active = entityType === opt.id
                            return (
                              <Button
                                key={opt.id}
                                size="xs"
                                h="36px"
                                borderRadius="10px"
                                variant="plain"
                                bg={active ? UI_TOKENS.darkPill : '#F4F4F5'}
                                color={active ? 'white' : UI_TOKENS.textPrimary}
                                fontSize="12px"
                                fontWeight={active ? '600' : '500'}
                                _hover={{ bg: active ? UI_TOKENS.darkPillHover : '#E4E4E7' }}
                                onClick={() => setEntityType(opt.id)}
                              >
                                {opt.label}
                              </Button>
                            )
                          })}
                        </SimpleGrid>
                      </Box>

                      {/* 3. Alcance y Estado */}
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                        <Box>
                          <Text {...SUB_LABEL_PROPS}>Alcance</Text>
                          {context.scopeLabel ? (
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...SELECT_FIELD_PROPS}
                                value={scopeMode}
                                onChange={(e) => setScopeMode(e.target.value as 'context' | 'all')}
                              >
                                <option value="context">Vista actual ({context.scopeLabel})</option>
                                <option value="all">Toda la plataforma</option>
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          ) : (
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...SELECT_FIELD_PROPS}
                                value={filterOperadorId}
                                onChange={(e) => setFilterOperadorId(e.target.value)}
                              >
                                <option value="">Toda la plataforma</option>
                                {getVisibleOperadores(store).map((op) => (
                                  <option key={op.id} value={op.id}>Solo {op.nombre}</option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          )}
                        </Box>

                        {entityType !== 'usuarios' && (
                          <Box>
                            <Text {...SUB_LABEL_PROPS}>Estado</Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...SELECT_FIELD_PROPS}
                                value={statusFilter}
                                onChange={(e) =>
                                  setStatusFilter(e.target.value as 'todos' | 'activo' | 'inactivo')
                                }
                              >
                                <option value="todos">Todos los estados</option>
                                <option value="activo">Solo activos</option>
                                <option value="inactivo">Solo inactivos</option>
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>
                        )}
                      </SimpleGrid>

                      {/* 4. Selección personalizada de columnas */}
                      <Box pt="12px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Flex justify="space-between" align="center" mb="10px" gap={2} flexWrap="wrap">
                          <Text {...FIELD_TITLE_PROPS}>
                            Columnas a incluir ({activeColIds.length}/{allColsForEntity.length})
                          </Text>
                          <HStack gap="8px">
                            <Button
                              size="2xs"
                              h="24px"
                              px="10px"
                              borderRadius="full"
                              variant="plain"
                              bg="#F4F4F5"
                              fontSize="11px"
                              onClick={selectAllColumns}
                            >
                              Seleccionar todas
                            </Button>
                            <Button
                              size="2xs"
                              h="24px"
                              px="10px"
                              borderRadius="full"
                              variant="plain"
                              bg="#F4F4F5"
                              fontSize="11px"
                              onClick={clearAllColumns}
                            >
                              Mínimo
                            </Button>
                          </HStack>
                        </Flex>

                        <SimpleGrid columns={{ base: 2, sm: 3 }} gap="8px">
                          {allColsForEntity.map((col) => {
                            const checked = activeColIds.includes(col.id)
                            return (
                              <Flex
                                key={col.id}
                                px="10px"
                                py="7px"
                                borderRadius="8px"
                                bg={checked ? UI_TOKENS.subCardBg : 'white'}
                                border="1px solid"
                                borderColor={checked ? UI_TOKENS.border : UI_TOKENS.rowBorder}
                                align="center"
                                gap="8px"
                                cursor="pointer"
                                onClick={() => toggleColumn(col.id)}
                              >
                                <Checkbox.Root
                                  size="sm"
                                  colorPalette="orange"
                                  checked={checked}
                                  onCheckedChange={() => toggleColumn(col.id)}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Checkbox.HiddenInput />
                                  <Checkbox.Control borderRadius="4px">
                                    <Checkbox.Indicator />
                                  </Checkbox.Control>
                                </Checkbox.Root>
                                <Text fontSize="12px" color={UI_TOKENS.textPrimary} truncate>
                                  {col.label}
                                </Text>
                              </Flex>
                            )
                          })}
                        </SimpleGrid>
                      </Box>
                    </>
                  )}
                </Stack>
              </Box>
            </Dialog.Body>

            <ModalShellFooter
              onBack={onClose}
              primaryLabel="Exportar CSV"
              onPrimary={handleDownload}
              primaryDisabled={preview.headers.length === 0}
              leftSlot={
                <Badge
                  borderRadius="full"
                  px="12px"
                  h="28px"
                  display="inline-flex"
                  alignItems="center"
                  bg="white"
                  color={UI_TOKENS.headingColor}
                  fontSize="12px"
                  fontWeight="600"
                  boxShadow="0 2px 6px rgba(24, 24, 27, 0.05)"
                  textTransform="none"
                >
                  {preview.rows.length} {preview.rows.length === 1 ? 'registro' : 'registros'} · {preview.headers.length} columnas
                </Badge>
              }
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
