import { useState } from 'react'
import {
  Box,
  Button,
  Drawer,
  EmptyState,
  Flex,
  Grid,
  HStack,
  IconButton,
  Image,
  Menu,
  Portal,
  SimpleGrid,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuBuilding2,
  LuCircleUser,
  LuCrown,
  LuEllipsisVertical,
  LuExternalLink,
  LuFlag,
  LuFuel,
  LuIdCard,
  LuPencil,
  LuPlus,
  LuPower,
  LuTrash2,
  LuUpload,
} from 'react-icons/lu'
import programaBanner from '../../../assets/programa-afiliado.jpg'
import { Tooltip } from '../../../components/ui/tooltip'
import {
  UI_TOKENS,
  compareByType,
  getDealersForOperador,
  getUniqueDelegadosForOperador,
  getUniqueUsersForOperador,
  getUsersForRs,
  getVisibleEdsByOperador,
  getVisibleEdsByRs,
  getVisibleRsByOperador,
  nextSortState,
  type Eds,
  type Operador,
  type OperadoresStore,
  type PersonProfile,
  type RazonSocial,
  type RelatedUser,
  type SortDirection,
} from '../domain'
import {
  DelegatePill,
  EntityCircleIcon,
  MetricKpiCard,
  RowActionButtons,
  SortableColumnHeader,
  StatusFilterBar,
  StatusPill,
  TablePaginationFooter,
  UsersHoverCell,
} from './Primitives'
import type { ExportDialogContext } from './Modals'
import { GlobalSearchBar, type SearchJumpTarget } from './TopBarAndSearch'

const SIDEBAR_PAGE_SIZE = 8

type RsSortKey = 'nombre' | 'nit' | 'eds' | 'usuarios' | 'departamento' | 'ciudad' | 'estado'
type EdsSortKey = 'nombre' | 'pbl' | 'area' | 'areaComercial' | 'gestorCampana' | 'estado'

function ActionsEllipsisMenu({
  items,
}: {
  items: {
    id: string
    label: string
    icon: React.ReactNode
    danger?: boolean
    onClick: () => void
  }[]
}) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <IconButton
          aria-label="Más acciones"
          borderRadius="full"
          boxSize="28px"
          minW="28px"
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
            {items.map((item) => (
              <Menu.Item
                key={item.id}
                value={item.id}
                borderRadius="8px"
                fontSize="13px"
                color={item.danger ? UI_TOKENS.errorText : UI_TOKENS.textPrimary}
                fontWeight="500"
                onClick={item.onClick}
              >
                {item.icon}
                {item.label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

interface OperativeSidebarProps {
  open: boolean
  operador: Operador | null
  selectedRsId: string | null
  selectedEdsId: string | null
  store: OperadoresStore
  onClose: () => void
  onSelectRs: (rsId: string | null) => void
  onSelectEds: (edsId: string | null) => void
  onSelectSearchResult: (target: SearchJumpTarget) => void
  onQuickCreateOperador: () => void
  searchFocusSignal?: number
  onOpenPersonProfile: (target: string | RelatedUser | PersonProfile) => void
  onOpenUsersModal: (target: { title: string; users: RelatedUser[] }) => void
  onOpenExport: (ctx: ExportDialogContext) => void
  onEditOperador: (op: Operador) => void
  onEditUnifiedEntity: (op: Operador, rs: RazonSocial, eds: Eds) => void
  onCreateRs: (operadorId: string) => void
  onEditRs: (rs: RazonSocial) => void
  onToggleRsStatus: (rs: RazonSocial) => void
  onDeleteRs: (rs: RazonSocial) => void
  onCreateEds: (operadorId: string, rsId: string) => void
  onEditEds: (eds: Eds) => void
  onToggleEdsStatus: (eds: Eds) => void
  onDeleteEds: (eds: Eds) => void
  onToggleOperadorStatus: (op: Operador) => void
  onDeleteOperador: (op: Operador) => void
  onAffiliateProgram: (eds: Eds) => void
}

export function OperativeSidebar({
  open,
  operador,
  selectedRsId,
  selectedEdsId,
  store,
  onClose,
  onSelectRs,
  onSelectEds,
  onSelectSearchResult,
  onQuickCreateOperador,
  searchFocusSignal = 0,
  onOpenPersonProfile,
  onOpenUsersModal,
  onOpenExport,
  onEditOperador,
  onEditUnifiedEntity,
  onCreateRs,
  onEditRs,
  onToggleRsStatus,
  onDeleteRs,
  onCreateEds,
  onEditEds,
  onToggleEdsStatus,
  onDeleteEds,
  onToggleOperadorStatus,
  onDeleteOperador,
  onAffiliateProgram,
}: OperativeSidebarProps) {
  const [rsStatusFilter, setRsStatusFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos')
  const [edsStatusFilter, setEdsStatusFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos')
  const [rsPage, setRsPage] = useState(1)
  const [edsPage, setEdsPage] = useState(1)
  const [rsSort, setRsSort] = useState<{ key: RsSortKey; dir: SortDirection } | null>(null)
  const [edsSort, setEdsSort] = useState<{ key: EdsSortKey; dir: SortDirection } | null>(null)

  const rsList = operador ? getVisibleRsByOperador(store, operador.id) : []
  const allOpEds = operador ? getVisibleEdsByOperador(store, operador.id) : []
  const opUniqueUsers = operador ? getUniqueUsersForOperador(store, operador.id) : []
  const opDealers = operador ? getDealersForOperador(operador) : []
  const opDelegados = operador ? getUniqueDelegadosForOperador(store, operador.id) : []
  const delegadoPrincipal = opDealers[0] || opDelegados[0] || ''

  const activeRs = selectedRsId
    ? rsList.find((r) => r.id === selectedRsId) ?? null
    : operador?.vistaUnificada
      ? rsList[0] ?? null
      : null

  const activeEds = selectedEdsId
    ? store.estaciones.find((e) => e.id === selectedEdsId && e.estado !== 'eliminado') ?? null
    : null

  const edsForActiveRs = activeRs ? getVisibleEdsByRs(store, activeRs.id) : []
  const rsUsers = activeRs ? getUsersForRs(store, activeRs.id) : []
  const rsDelegadoPrincipal = activeRs?.delegados[0] || delegadoPrincipal

  const resetPaging = () => {
    setRsPage(1)
    setEdsPage(1)
  }

  const handleStepBack = () => {
    resetPaging()
    if (operador?.vistaUnificada) {
      onClose()
      return
    }
    if (activeEds) {
      onSelectEds(null)
      return
    }
    if (activeRs) {
      onSelectRs(null)
      return
    }
    onClose()
  }

  const handlePrimaryCta = () => {
    if (!operador) return
    if (operador.vistaUnificada && activeRs) {
      onCreateEds(operador.id, activeRs.id)
      return
    }
    if (activeRs && !activeEds) {
      onCreateEds(operador.id, activeRs.id)
      return
    }
    onCreateRs(operador.id)
  }

  const primaryCtaLabel =
    operador?.vistaUnificada
      ? 'Añadir estación'
      : activeRs && !activeEds
        ? 'Añadir estación'
        : 'Crear razón social'

  const filteredRs = rsList.filter((r) => {
    if (rsStatusFilter !== 'todos' && r.estado !== rsStatusFilter) return false
    return true
  })

  const sortedRs = rsSort
    ? [...filteredRs].sort((a, b) => {
        switch (rsSort.key) {
          case 'nombre':
            return compareByType(a.nombre, b.nombre, rsSort.dir, 'text')
          case 'nit':
            return compareByType(a.nit, b.nit, rsSort.dir, 'number')
          case 'eds':
            return compareByType(
              getVisibleEdsByRs(store, a.id).length,
              getVisibleEdsByRs(store, b.id).length,
              rsSort.dir,
              'number',
            )
          case 'usuarios':
            return compareByType(
              getUsersForRs(store, a.id).length,
              getUsersForRs(store, b.id).length,
              rsSort.dir,
              'number',
            )
          case 'departamento':
            return compareByType(a.departamento, b.departamento, rsSort.dir, 'text')
          case 'ciudad':
            return compareByType(a.ciudad, b.ciudad, rsSort.dir, 'text')
          case 'estado':
            return compareByType(a.estado, b.estado, rsSort.dir, 'text')
        }
      })
    : filteredRs

  const safeRsPage = Math.min(rsPage, Math.max(1, Math.ceil(sortedRs.length / SIDEBAR_PAGE_SIZE)))
  const paginatedRs = sortedRs.slice((safeRsPage - 1) * SIDEBAR_PAGE_SIZE, safeRsPage * SIDEBAR_PAGE_SIZE)

  const filteredEds = edsForActiveRs.filter((e) => {
    if (edsStatusFilter !== 'todos' && e.estado !== edsStatusFilter) return false
    return true
  })

  const sortedEds = edsSort
    ? [...filteredEds].sort((a, b) => {
        switch (edsSort.key) {
          case 'nombre':
            return compareByType(a.nombre, b.nombre, edsSort.dir, 'text')
          case 'pbl':
            return compareByType(a.pbl, b.pbl, edsSort.dir, 'number')
          case 'area':
            return compareByType(a.area, b.area, edsSort.dir, 'text')
          case 'areaComercial':
            return compareByType(a.areaComercial, b.areaComercial, edsSort.dir, 'text')
          case 'gestorCampana':
            return compareByType(a.gestorCampana, b.gestorCampana, edsSort.dir, 'text')
          case 'estado':
            return compareByType(a.estado, b.estado, edsSort.dir, 'text')
        }
      })
    : filteredEds

  const safeEdsPage = Math.min(edsPage, Math.max(1, Math.ceil(sortedEds.length / SIDEBAR_PAGE_SIZE)))
  const paginatedEds = sortedEds.slice(
    (safeEdsPage - 1) * SIDEBAR_PAGE_SIZE,
    safeEdsPage * SIDEBAR_PAGE_SIZE,
  )

  const triggerRsSort = (key: RsSortKey, kind: 'text' | 'number') => {
    setRsSort((prev) => nextSortState(prev, key, kind))
    setRsPage(1)
  }

  const triggerEdsSort = (key: EdsSortKey, kind: 'text' | 'number') => {
    setEdsSort((prev) => nextSortState(prev, key, kind))
    setEdsPage(1)
  }

  const handlePanelExport = () => {
    if (!operador) return
    const targetEds = activeEds ?? (operador.vistaUnificada ? edsForActiveRs[0] : null)
    if (targetEds && activeRs) {
      onOpenExport({
        defaultEntity: 'eds',
        scopeLabel: targetEds.nombre,
        operadorId: operador.id,
        rsId: activeRs.id,
        edsId: targetEds.id,
      })
      return
    }
    if (activeRs && !operador.vistaUnificada) {
      onOpenExport({
        defaultEntity: 'eds',
        scopeLabel: activeRs.nombre,
        operadorId: operador.id,
        rsId: activeRs.id,
      })
      return
    }
    onOpenExport({
      defaultEntity: 'razones_sociales',
      scopeLabel: operador.nombre,
      operadorId: operador.id,
    })
  }

  return (
    <Drawer.Root
      open={open && Boolean(operador)}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
      placement="end"
    >
      <Portal>
        <Drawer.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Drawer.Positioner p="20px">
          <Drawer.Content
            maxW="calc(100vw - 40px)"
            w="calc(100vw - 40px)"
            h="calc(100dvh - 40px)"
            maxH="calc(100dvh - 40px)"
            borderRadius="24px"
            border="1px solid"
            borderColor="rgba(255, 255, 255, 0.7)"
            boxShadow="0 20px 50px rgba(24, 24, 27, 0.14)"
            bg="var(--zonad-canvas-bg)"
            backgroundImage="var(--zonad-canvas-gradient)"
          >
            {operador && (
              <Drawer.Body p="20px" overflowY="auto">
                {/* Barra superior contextual (36px de alto, separador · en breadcrumb y Exportar siempre disponible) */}
                <Flex
                  position="relative"
                  zIndex={40}
                  justify="space-between"
                  align="center"
                  gap={4}
                  flexWrap="wrap"
                  mb="20px"
                >
                  <HStack gap="12px" minW={0} flex="1">
                    <IconButton
                      aria-label="Volver"
                      borderRadius="full"
                      boxSize="36px"
                      minW="36px"
                      bg="white"
                      color={UI_TOKENS.textPrimary}
                      variant="plain"
                      boxShadow={UI_TOKENS.cardShadow}
                      border="1px solid"
                      borderColor="#F4F4F5"
                      flexShrink={0}
                      _hover={{ bg: UI_TOKENS.mutedBg }}
                      onClick={handleStepBack}
                    >
                      <LuArrowLeft size={16} />
                    </IconButton>

                    <HStack gap="6px" fontSize="14px" minW={0} flexWrap="wrap">
                      <Text
                        cursor={!operador.vistaUnificada && (activeRs || activeEds) ? 'pointer' : 'default'}
                        fontWeight="700"
                        color={UI_TOKENS.headingColor}
                        _hover={
                          !operador.vistaUnificada && (activeRs || activeEds)
                            ? { color: UI_TOKENS.brandOrange }
                            : undefined
                        }
                        onClick={() => {
                          if (!operador.vistaUnificada && (activeRs || activeEds)) {
                            resetPaging()
                            onSelectRs(null)
                          }
                        }}
                      >
                        {operador.nombre}
                      </Text>

                      {operador.vistaUnificada &&
                        edsForActiveRs[0] &&
                        edsForActiveRs[0].nombre !== operador.nombre && (
                          <>
                            <Text fontWeight="700" color={UI_TOKENS.headingColor}>·</Text>
                            <Text fontWeight="700" color={UI_TOKENS.headingColor}>
                              {edsForActiveRs[0].nombre}
                            </Text>
                          </>
                        )}

                      {!operador.vistaUnificada && activeRs && (
                        <>
                          <Text fontWeight="700" color={UI_TOKENS.headingColor}>·</Text>
                          <Text
                            cursor={activeEds ? 'pointer' : 'default'}
                            fontWeight="700"
                            color={UI_TOKENS.headingColor}
                            _hover={activeEds ? { color: UI_TOKENS.brandOrange } : undefined}
                            onClick={() => {
                              if (activeEds) {
                                resetPaging()
                                onSelectEds(null)
                              }
                            }}
                          >
                            {activeRs.nombre}
                          </Text>
                        </>
                      )}

                      {!operador.vistaUnificada && activeEds && (
                        <>
                          <Text fontWeight="700" color={UI_TOKENS.headingColor}>·</Text>
                          <Tooltip content={activeEds.nombre} disabled={activeEds.nombre.length < 18}>
                            <Text
                              fontWeight="700"
                              color={UI_TOKENS.headingColor}
                              maxW={{ base: '140px', md: '190px' }}
                              truncate
                            >
                              {activeEds.nombre}
                            </Text>
                          </Tooltip>
                        </>
                      )}
                    </HStack>
                  </HStack>

                  <HStack gap="10px" flexWrap="wrap" flexShrink={0}>
                    <GlobalSearchBar
                      store={store}
                      onSelectEntity={(target) => {
                        resetPaging()
                        onSelectSearchResult(target)
                      }}
                      onSelectUser={(profile) => onOpenPersonProfile(profile)}
                      onQuickCreateOperador={onQuickCreateOperador}
                      focusSignal={searchFocusSignal}
                      width={{ base: '240px', md: '340px', xl: '406px' }}
                    />

                    {!operador.vistaUnificada && (
                      <Button
                        size="xs"
                        h="36px"
                        px={2.5}
                        borderRadius="full"
                        variant="plain"
                        bg="transparent"
                        color={UI_TOKENS.textPrimary}
                        fontWeight="500"
                        fontSize="12px"
                        gap={1.5}
                        _hover={{ bg: 'rgba(24, 24, 27, 0.04)' }}
                        onClick={handlePanelExport}
                      >
                        <LuUpload size={14} />
                        Exportar
                      </Button>
                    )}

                    {(!activeEds || operador.vistaUnificada) && (
                      <Button
                        size="sm"
                        h="36px"
                        px="16px"
                        borderRadius="full"
                        bg={UI_TOKENS.brandOrange}
                        color="white"
                        fontWeight="600"
                        fontSize="12px"
                        gap={1.5}
                        _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                        onClick={handlePrimaryCta}
                      >
                        <LuPlus size={14} />
                        {primaryCtaLabel}
                      </Button>
                    )}
                  </HStack>
                </Flex>

                {/* MODO 1: ESTRUCTURA UNIFICADA */}
                {operador.vistaUnificada && activeRs && edsForActiveRs[0] ? (
                  <UnifiedEntityDetailView
                    operador={operador}
                    rs={activeRs}
                    eds={edsForActiveRs[0]}
                    uniqueUsers={opUniqueUsers}
                    onOpenPersonProfile={onOpenPersonProfile}
                    onExport={handlePanelExport}
                    onEdit={() => onEditUnifiedEntity(operador, activeRs, edsForActiveRs[0])}
                    onToggleStatus={() => onToggleOperadorStatus(operador)}
                    onDelete={() => onDeleteOperador(operador)}
                    onAddRs={() => onCreateRs(operador.id)}
                    onAddEds={() => onCreateEds(operador.id, activeRs.id)}
                    onAffiliateProgram={() => onAffiliateProgram(edsForActiveRs[0])}
                  />
                ) : activeEds && activeRs ? (
                  /* MODO 2: DETALLE DE ESTACIÓN (EXACTO A Detalle EDS.png) */
                  <EdsDetailView
                    operador={operador}
                    rs={activeRs}
                    eds={activeEds}
                    rsUsers={rsUsers}
                    onOpenPersonProfile={onOpenPersonProfile}
                    onEdit={() => onEditEds(activeEds)}
                    onToggleStatus={() => onToggleEdsStatus(activeEds)}
                    onDelete={() => onDeleteEds(activeEds)}
                    onAffiliateProgram={() => onAffiliateProgram(activeEds)}
                  />
                ) : activeRs ? (
                  /* MODO 3: DETALLE DE RAZÓN SOCIAL (EXACTO A Detalle Razón Social_2.png) */
                  <Stack gap="20px">
                    <Box
                      bg="white"
                      px="24px"
                      py="20px"
                      borderRadius="20px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Grid
                        templateColumns={{ base: '1fr', xl: '1.25fr 1fr 0.85fr' }}
                        gap="20px"
                        alignItems="center"
                      >
                        <Box>
                          <Flex align="center" justify="space-between" gap={2} pr={2}>
                            <Text
                              fontFamily="body"
                              fontSize="22px"
                              fontWeight="700"
                              color={UI_TOKENS.headingColor}
                              letterSpacing="-0.02em"
                              lineHeight="1.2"
                            >
                              {activeRs.nombre}
                            </Text>

                            <ActionsEllipsisMenu
                              items={[
                                {
                                  id: 'add-eds',
                                  label: 'Añadir estación (EDS)',
                                  icon: <LuPlus />,
                                  onClick: () => onCreateEds(operador.id, activeRs.id),
                                },
                                {
                                  id: 'edit-rs',
                                  label: 'Editar razón social',
                                  icon: <LuPencil />,
                                  onClick: () => onEditRs(activeRs),
                                },
                                {
                                  id: 'toggle-rs',
                                  label: activeRs.estado === 'activo' ? 'Desactivar razón social' : 'Activar razón social',
                                  icon: <LuPower />,
                                  onClick: () => onToggleRsStatus(activeRs),
                                },
                                {
                                  id: 'delete-rs',
                                  label: 'Eliminar razón social',
                                  icon: <LuTrash2 />,
                                  danger: true,
                                  onClick: () => onDeleteRs(activeRs),
                                },
                              ]}
                            />
                          </Flex>

                          {/* Fila 1: Estado + Delegado (Corona naranja) */}
                          <HStack gap={5} mt={3} flexWrap="wrap" fontSize="12px">
                            <HStack gap={1.5}>
                              <LuFlag size={15} color={UI_TOKENS.brandOrange} />
                              <Text color={UI_TOKENS.textMuted}>Estado</Text>
                              <Text color={UI_TOKENS.textSubtle}>·</Text>
                              <StatusPill
                                estado={activeRs.estado}
                                inactivoPorHerencia={activeRs.inactivoPorHerencia}
                              />
                            </HStack>

                            <HStack gap={1.5} flexWrap="wrap">
                              <LuCrown size={15} color={UI_TOKENS.brandOrange} />
                              <Text color={UI_TOKENS.textMuted}>Delegado</Text>
                              <Text color={UI_TOKENS.textSubtle}>·</Text>
                              {rsDelegadoPrincipal ? (
                                <DelegatePill
                                  name={rsDelegadoPrincipal}
                                  onClick={(name) => onOpenPersonProfile(name)}
                                />
                              ) : (
                                <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin asignar</Text>
                              )}
                            </HStack>
                          </HStack>

                          {/* Fila 2: Usuarios relacionados con pills clicables */}
                          <HStack gap={1.5} mt={2.5} flexWrap="wrap" fontSize="12px">
                            <LuCircleUser size={15} color={UI_TOKENS.brandOrange} />
                            <Text color={UI_TOKENS.textMuted}>Usuarios</Text>
                            <Text color={UI_TOKENS.textSubtle}>·</Text>
                            {rsUsers.length > 0 ? (
                              rsUsers.slice(0, 3).map((u) => (
                                <DelegatePill
                                  key={u.id}
                                  name={u.nombre}
                                  onClick={() => onOpenPersonProfile(u)}
                                />
                              ))
                            ) : (
                              <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin usuarios</Text>
                            )}
                            {rsUsers.length > 3 && (
                              <Text fontSize="11px" color={UI_TOKENS.textMuted} pl={1}>
                                +{rsUsers.length - 3}
                              </Text>
                            )}
                          </HStack>
                        </Box>

                        <MetricKpiCard
                          highlighted
                          label="Total de Razones Sociales"
                          value={rsList.length}
                        />

                        <MetricKpiCard
                          flat
                          label="Total de EDS"
                          value={edsForActiveRs.length}
                        />
                      </Grid>
                    </Box>

                    {/* Tarjeta Blanca Tabla "Estaciones de servicio" (7 columnas exactas a Detalle Razón Social_2.png) */}
                    <Box
                      bg="white"
                      px="18px"
                      py="16px"
                      borderRadius="20px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Flex justify="space-between" align="center" mb="14px" px="4px" gap={3} flexWrap="wrap">
                        <Text fontFamily="body" fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                          Estaciones de servicio
                        </Text>
                        <StatusFilterBar
                          value={edsStatusFilter}
                          onChange={(v) => {
                            setEdsStatusFilter(v)
                            setEdsPage(1)
                          }}
                        />
                      </Flex>

                      {edsForActiveRs.length === 0 ? (
                        <EmptyState.Root>
                          <EmptyState.Content py={8}>
                            <EmptyState.Indicator>
                              <LuFuel size={28} color={UI_TOKENS.brandOrange} />
                            </EmptyState.Indicator>
                            <EmptyState.Title fontSize="15px">Sin estaciones asignadas</EmptyState.Title>
                            <EmptyState.Description fontSize="13px">
                              Aún no hay estaciones vinculadas a esta razón social.
                            </EmptyState.Description>
                            <Button
                              mt={2}
                              size="sm"
                              h="34px"
                              px={4}
                              fontSize="12px"
                              borderRadius="full"
                              bg={UI_TOKENS.brandOrange}
                              color="white"
                              _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                              onClick={() => onCreateEds(operador.id, activeRs.id)}
                            >
                              <LuPlus size={14} />
                              Añadir estación
                            </Button>
                          </EmptyState.Content>
                        </EmptyState.Root>
                      ) : (
                        <>
                          <Table.ScrollArea>
                            <Table.Root size="sm">
                              <Table.Header>
                                <Table.Row bg="transparent">
                                  <SortableColumnHeader
                                    first
                                    label="EDS"
                                    active={edsSort?.key === 'nombre'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('nombre', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="PBL"
                                    active={edsSort?.key === 'pbl'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('pbl', 'number')}
                                  />
                                  <SortableColumnHeader
                                    label="Área"
                                    active={edsSort?.key === 'area'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('area', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="Área Comercial"
                                    active={edsSort?.key === 'areaComercial'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('areaComercial', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="TM"
                                    active={edsSort?.key === 'gestorCampana'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('gestorCampana', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="Estado"
                                    active={edsSort?.key === 'estado'}
                                    direction={edsSort?.dir}
                                    onClick={() => triggerEdsSort('estado', 'text')}
                                  />
                                  <Table.ColumnHeader
                                    h="44px"
                                    py="0"
                                    px="14px"
                                    bg="#F4F4F5"
                                    borderBottom="none"
                                    borderRightRadius="8px"
                                    color={UI_TOKENS.headingColor}
                                    fontWeight="500"
                                    fontSize="12px"
                                  >
                                    Acciones
                                  </Table.ColumnHeader>
                                </Table.Row>
                              </Table.Header>
                              <Table.Body>
                                {paginatedEds.map((eds, idx) => (
                                  <Table.Row
                                    key={eds.id}
                                    h="44px"
                                    cursor="pointer"
                                    bg="transparent"
                                    _hover={{ bg: UI_TOKENS.subCardBg }}
                                    onClick={() => onSelectEds(eds.id)}
                                  >
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                                      <HStack gap="10px">
                                        <EntityCircleIcon index={idx} uniformBlue />
                                        <Text fontWeight="400" fontSize="13px" color={UI_TOKENS.textPrimary}>
                                          {eds.nombre}
                                        </Text>
                                      </HStack>
                                    </Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{eds.pbl}</Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{eds.area}</Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{eds.areaComercial}</Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{eds.gestorCampana}</Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                                      <StatusPill estado={eds.estado} inactivoPorHerencia={eds.inactivoPorHerencia} />
                                    </Table.Cell>
                                    <Table.Cell py="8px" px="14px" borderBottom="none" onClick={(ev) => ev.stopPropagation()}>
                                      <RowActionButtons
                                        align="start"
                                        isActive={eds.estado === 'activo'}
                                        onEdit={() => onEditEds(eds)}
                                        onToggleStatus={() => onToggleEdsStatus(eds)}
                                        onDelete={() => onDeleteEds(eds)}
                                      />
                                    </Table.Cell>
                                  </Table.Row>
                                ))}
                              </Table.Body>
                            </Table.Root>
                          </Table.ScrollArea>

                          <TablePaginationFooter
                            outlinedInactive
                            totalItems={sortedEds.length}
                            pageSize={SIDEBAR_PAGE_SIZE}
                            currentPage={safeEdsPage}
                            onPageChange={setEdsPage}
                          />
                        </>
                      )}
                    </Box>
                  </Stack>
                ) : (
                  /* MODO 4: DETALLE DE OPERADOR (EXACTO A Detalle Operador_2.png) */
                  <Stack gap="20px">
                    <Box
                      bg="white"
                      px="24px"
                      py="20px"
                      borderRadius="20px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Grid
                        templateColumns={{ base: '1fr', xl: '1.25fr 1fr 0.85fr' }}
                        gap="20px"
                        alignItems="center"
                      >
                        <Box>
                          <Flex align="center" justify="space-between" gap={2} pr={2}>
                            <Text
                              fontFamily="body"
                              fontSize="22px"
                              fontWeight="700"
                              color={UI_TOKENS.headingColor}
                              letterSpacing="-0.02em"
                              lineHeight="1.2"
                            >
                              {operador.nombre}
                            </Text>

                            <ActionsEllipsisMenu
                              items={[
                                {
                                  id: 'edit-op',
                                  label: 'Editar operador',
                                  icon: <LuPencil />,
                                  onClick: () => onEditOperador(operador),
                                },
                                {
                                  id: 'toggle-op',
                                  label: operador.estado === 'activo' ? 'Desactivar operador' : 'Activar operador',
                                  icon: <LuPower />,
                                  onClick: () => onToggleOperadorStatus(operador),
                                },
                                {
                                  id: 'delete-op',
                                  label: 'Eliminar operador',
                                  icon: <LuTrash2 />,
                                  danger: true,
                                  onClick: () => onDeleteOperador(operador),
                                },
                              ]}
                            />
                          </Flex>

                          <HStack gap={5} mt={3} flexWrap="wrap" fontSize="12px">
                            <HStack gap={1.5}>
                              <LuFlag size={15} color={UI_TOKENS.brandOrange} />
                              <Text color={UI_TOKENS.textMuted}>Estado</Text>
                              <Text color={UI_TOKENS.textSubtle}>·</Text>
                              <StatusPill estado={operador.estado} />
                            </HStack>

                            <HStack gap={1.5} flexWrap="wrap">
                              <LuCrown size={15} color={UI_TOKENS.brandOrange} />
                              <Text color={UI_TOKENS.textMuted}>
                                {opDealers.length > 1 ? 'Dealers' : 'Dealer'}
                              </Text>
                              <Text color={UI_TOKENS.textSubtle}>·</Text>
                              {opDealers.length > 0 ? (
                                opDealers.map((dName) => (
                                  <DelegatePill
                                    key={dName}
                                    name={dName}
                                    onClick={(name) => onOpenPersonProfile(name)}
                                  />
                                ))
                              ) : (
                                <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin asignar</Text>
                              )}
                            </HStack>
                          </HStack>

                          <HStack gap={1.5} mt={2.5} flexWrap="wrap" fontSize="12px">
                            <LuCircleUser size={15} color={UI_TOKENS.brandOrange} />
                            <Text color={UI_TOKENS.textMuted}>Usuarios</Text>
                            <Text color={UI_TOKENS.textSubtle}>·</Text>
                            {opUniqueUsers.length > 0 ? (
                              opUniqueUsers.slice(0, 3).map((u) => (
                                <DelegatePill
                                  key={u.id}
                                  name={u.nombre}
                                  onClick={() => onOpenPersonProfile(u)}
                                />
                              ))
                            ) : (
                              <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin usuarios</Text>
                            )}
                            {opUniqueUsers.length > 3 && (
                              <Text fontSize="11px" color={UI_TOKENS.textMuted} pl={1}>
                                +{opUniqueUsers.length - 3}
                              </Text>
                            )}
                          </HStack>
                        </Box>

                        <MetricKpiCard
                          highlighted
                          label="Total de Razones Sociales"
                          value={rsList.length}
                        />

                        <MetricKpiCard
                          flat
                          label="Total de EDS"
                          value={allOpEds.length}
                        />
                      </Grid>
                    </Box>

                    {/* Tarjeta Blanca Tabla Razones Sociales */}
                    <Box
                      bg="white"
                      px="18px"
                      py="16px"
                      borderRadius="20px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Flex justify="space-between" align="center" mb="14px" px="4px" gap={3} flexWrap="wrap">
                        <Text fontFamily="body" fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                          Razones sociales
                        </Text>
                        <StatusFilterBar
                          value={rsStatusFilter}
                          onChange={(v) => {
                            setRsStatusFilter(v)
                            setRsPage(1)
                          }}
                        />
                      </Flex>

                      {rsList.length === 0 ? (
                        <EmptyState.Root>
                          <EmptyState.Content py={8}>
                            <EmptyState.Indicator>
                              <LuBuilding2 size={28} color={UI_TOKENS.brandOrange} />
                            </EmptyState.Indicator>
                            <EmptyState.Title fontSize="15px">Sin razones sociales</EmptyState.Title>
                            <EmptyState.Description fontSize="13px">
                              Registra la primera razón social de este operador.
                            </EmptyState.Description>
                            <Button
                              mt={2}
                              size="sm"
                              h="34px"
                              px={4}
                              fontSize="12px"
                              borderRadius="full"
                              bg={UI_TOKENS.brandOrange}
                              color="white"
                              onClick={() => onCreateRs(operador.id)}
                            >
                              <LuPlus size={14} />
                              Crear razón social
                            </Button>
                          </EmptyState.Content>
                        </EmptyState.Root>
                      ) : (
                        <>
                          <Table.ScrollArea>
                            <Table.Root size="sm">
                              <Table.Header>
                                <Table.Row bg="transparent">
                                  <SortableColumnHeader
                                    first
                                    label="Razón Social"
                                    active={rsSort?.key === 'nombre'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('nombre', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="NIT"
                                    active={rsSort?.key === 'nit'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('nit', 'number')}
                                  />
                                  <SortableColumnHeader
                                    label="Estaciones (EDS)"
                                    active={rsSort?.key === 'eds'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('eds', 'number')}
                                  />
                                  <SortableColumnHeader
                                    label="Usuarios"
                                    active={rsSort?.key === 'usuarios'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('usuarios', 'number')}
                                  />
                                  <SortableColumnHeader
                                    label="Departamento"
                                    active={rsSort?.key === 'departamento'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('departamento', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="Ciudad"
                                    active={rsSort?.key === 'ciudad'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('ciudad', 'text')}
                                  />
                                  <SortableColumnHeader
                                    label="Estado"
                                    active={rsSort?.key === 'estado'}
                                    direction={rsSort?.dir}
                                    onClick={() => triggerRsSort('estado', 'text')}
                                  />
                                  <Table.ColumnHeader
                                    h="44px"
                                    py="0"
                                    px="14px"
                                    bg="#F4F4F5"
                                    borderBottom="none"
                                    borderRightRadius="8px"
                                    color={UI_TOKENS.headingColor}
                                    fontWeight="500"
                                    fontSize="12px"
                                  >
                                    Acciones
                                  </Table.ColumnHeader>
                                </Table.Row>
                              </Table.Header>
                              <Table.Body>
                                {paginatedRs.map((rs, idx) => {
                                  const rsEdsCount = getVisibleEdsByRs(store, rs.id).length
                                  const rowRsUsers = getUsersForRs(store, rs.id)
                                  return (
                                    <Table.Row
                                      key={rs.id}
                                      h="44px"
                                      cursor="pointer"
                                      bg="transparent"
                                      _hover={{ bg: UI_TOKENS.subCardBg }}
                                      onClick={() => {
                                        resetPaging()
                                        onSelectRs(rs.id)
                                      }}
                                    >
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                                        <HStack gap="10px">
                                          <EntityCircleIcon index={idx} uniformBlue />
                                          <Text fontWeight="400" fontSize="13px" color={UI_TOKENS.textPrimary}>
                                            {rs.nombre}
                                          </Text>
                                        </HStack>
                                      </Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{rs.nit}</Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{rsEdsCount}</Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" onClick={(ev) => ev.stopPropagation()}>
                                        <UsersHoverCell
                                          users={rowRsUsers}
                                          onSelectUser={(user) => onOpenPersonProfile(user)}
                                          onOpenModal={() =>
                                            onOpenUsersModal({ title: rs.nombre, users: rowRsUsers })
                                          }
                                        />
                                      </Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{rs.departamento}</Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>{rs.ciudad}</Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                                        <StatusPill estado={rs.estado} inactivoPorHerencia={rs.inactivoPorHerencia} />
                                      </Table.Cell>
                                      <Table.Cell py="8px" px="14px" borderBottom="none" onClick={(ev) => ev.stopPropagation()}>
                                        <RowActionButtons
                                          align="start"
                                          isActive={rs.estado === 'activo'}
                                          onEdit={() => onEditRs(rs)}
                                          onToggleStatus={() => onToggleRsStatus(rs)}
                                          onDelete={() => onDeleteRs(rs)}
                                        />
                                      </Table.Cell>
                                    </Table.Row>
                                  )
                                })}
                              </Table.Body>
                            </Table.Root>
                          </Table.ScrollArea>

                          <TablePaginationFooter
                            outlinedInactive
                            totalItems={sortedRs.length}
                            pageSize={SIDEBAR_PAGE_SIZE}
                            currentPage={safeRsPage}
                            onPageChange={setRsPage}
                          />
                        </>
                      )}
                    </Box>
                  </Stack>
                )}
              </Drawer.Body>
            )}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

function StationInfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Flex
      h="44px"
      px="4px"
      align="center"
      justify="space-between"
      gap={3}
    >
      <Text fontSize="13px" color={UI_TOKENS.textMuted} flexShrink={0}>
        {label}
      </Text>
      <Text
        fontSize="13px"
        fontWeight="500"
        color={UI_TOKENS.headingColor}
        textAlign="end"
        truncate
      >
        {value}
      </Text>
    </Flex>
  )
}

function StationInfoColumnHeader({ title }: { title: string }) {
  return (
    <Flex
      h="44px"
      px="14px"
      mb="8px"
      bg="#F4F4F5"
      borderRadius="8px"
      align="center"
    >
      <Text fontSize="12px" fontWeight="500" color={UI_TOKENS.headingColor}>
        {title}
      </Text>
    </Flex>
  )
}

function EdsAttributesGrid({
  eds,
  rs,
  operador,
  showNit = false,
}: {
  eds: Eds
  rs: RazonSocial
  operador: Operador
  showNit?: boolean
}) {
  return (
    <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap="14px">
      <Box minW={0}>
        <StationInfoColumnHeader title="Contacto y ubicación" />
        <Stack gap={0}>
          <StationInfoRow label="Correo" value={eds.correo} />
          <StationInfoRow label="Teléfono" value={eds.telefono} />
          <StationInfoRow label="Dirección" value={eds.direccion} />
          <Tooltip content={`Coordenadas: ${eds.coordenadas.lat}, ${eds.coordenadas.lng}`}>
            <Box>
              <StationInfoRow label="Ciudad" value={eds.ciudad} />
            </Box>
          </Tooltip>
        </Stack>
      </Box>

      <Box minW={0}>
        <StationInfoColumnHeader title="Estructura comercial" />
        <Stack gap={0}>
          <StationInfoRow label="Área" value={eds.area} />
          <StationInfoRow label="Área comercial" value={eds.areaComercial} />
          <StationInfoRow label="Gestor TM" value={eds.gestorCampana} />
          <StationInfoRow label="TM líder" value={`${eds.tmLider} · ${eds.areaTm}`} />
        </Stack>
      </Box>

      <Box minW={0}>
        <StationInfoColumnHeader title="Capacidad y relación" />
        <Stack gap={0}>
          {showNit ? (
            <StationInfoRow label="NIT" value={rs.nit} />
          ) : (
            <StationInfoRow label="Operador" value={operador.nombre} />
          )}
          <StationInfoRow label="Razón social" value={rs.nombre} />
          <StationInfoRow label="Vendedores" value={eds.cantidadVendedores} />
          <StationInfoRow label="Canopies" value={eds.cantidadCanopies} />
        </Stack>
      </Box>
    </Grid>
  )
}

function AffiliatedProgramsCard({
  eds,
  onAffiliate,
}: {
  eds: Eds
  onAffiliate: () => void
}) {
  return (
    <Box
      bg="white"
      px="18px"
      py="16px"
      borderRadius="20px"
      border="1px solid"
      borderColor="#F4F4F5"
      boxShadow={UI_TOKENS.cardShadow}
    >
      <Flex justify="space-between" align="center" mb="16px" px="4px" gap={3} flexWrap="wrap">
        <Text fontFamily="body" fontWeight="700" fontSize="15px" color={UI_TOKENS.headingColor}>
          Programas afiliados
        </Text>
        <Button
          size="sm"
          h="35px"
          px="16px"
          borderRadius="full"
          bg={UI_TOKENS.brandOrange}
          color="white"
          fontSize="12px"
          fontWeight="600"
          gap={1.5}
          _hover={{ bg: UI_TOKENS.brandOrangeHover }}
          onClick={onAffiliate}
        >
          <LuPlus size={14} />
          Afiliar programa
        </Button>
      </Flex>

      {eds.programasAfiliados.length === 0 ? (
        <EmptyState.Root>
          <EmptyState.Content py={6}>
            <EmptyState.Title fontSize="14px">Sin programas afiliados</EmptyState.Title>
            <EmptyState.Description fontSize="12px">
              Vincula esta estación a un programa del ecosistema Primax.
            </EmptyState.Description>
          </EmptyState.Content>
        </EmptyState.Root>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="14px" px="4px">
          {eds.programasAfiliados.map((prog) => (
            <Box key={prog.id} minW={0}>
              <Image
                src={programaBanner}
                alt={prog.nombre}
                w="full"
                h="170px"
                objectFit="cover"
                borderRadius="14px"
                display="block"
              />
              <Flex pt="12px" px="2px" align="center" justify="space-between" gap={3}>
                <Text
                  fontWeight="500"
                  fontSize="14px"
                  color={UI_TOKENS.headingColor}
                  truncate
                >
                  {prog.nombre}
                </Text>
                <Button
                  asChild
                  size="xs"
                  h="34px"
                  px="14px"
                  borderRadius="full"
                  variant="plain"
                  bg={UI_TOKENS.mutedBg}
                  color={UI_TOKENS.textPrimary}
                  fontSize="12px"
                  fontWeight="500"
                  gap={1.5}
                  flexShrink={0}
                  _hover={{ bg: '#E4E4E7' }}
                >
                  <a href={prog.url} target="_blank" rel="noopener noreferrer">
                    Abrir <LuExternalLink size={13} />
                  </a>
                </Button>
              </Flex>
            </Box>
          ))}
        </SimpleGrid>
      )}
    </Box>
  )
}

function EdsDetailView({
  operador,
  rs,
  eds,
  rsUsers,
  onOpenPersonProfile,
  onEdit,
  onToggleStatus,
  onDelete,
  onAffiliateProgram,
}: {
  operador: Operador
  rs: RazonSocial
  eds: Eds
  rsUsers: RelatedUser[]
  onOpenPersonProfile: (target: string | RelatedUser) => void
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
  onAffiliateProgram: () => void
}) {
  return (
    <Stack gap="20px">
      {/* Card 1: Cabecera de Estación (Estado, PBL, Usuarios + Campañas activas + Programas afiliados) */}
      <Box
        bg="white"
        px="24px"
        py="20px"
        borderRadius="20px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Grid templateColumns={{ base: '1fr', xl: '1.25fr 1fr 0.85fr' }} gap="20px" alignItems="center">
          <Box>
            <Flex align="center" justify="space-between" gap={2} pr={2}>
              <Text
                fontFamily="body"
                fontSize="22px"
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
                lineHeight="1.2"
              >
                {eds.nombre}
              </Text>
              <ActionsEllipsisMenu
                items={[
                  { id: 'edit-eds', label: 'Editar estación', icon: <LuPencil />, onClick: onEdit },
                  {
                    id: 'toggle-eds',
                    label: eds.estado === 'activo' ? 'Desactivar estación' : 'Activar estación',
                    icon: <LuPower />,
                    onClick: onToggleStatus,
                  },
                  {
                    id: 'delete-eds',
                    label: 'Eliminar estación',
                    icon: <LuTrash2 />,
                    danger: true,
                    onClick: onDelete,
                  },
                ]}
              />
            </Flex>

            <HStack gap={5} mt={3} flexWrap="wrap" fontSize="12px">
              <HStack gap={1.5}>
                <LuFlag size={15} color={UI_TOKENS.brandOrange} />
                <Text color={UI_TOKENS.textMuted}>Estado</Text>
                <Text color={UI_TOKENS.textSubtle}>·</Text>
                <StatusPill estado={eds.estado} inactivoPorHerencia={eds.inactivoPorHerencia} />
              </HStack>

              <HStack gap={1.5}>
                <LuIdCard size={15} color={UI_TOKENS.brandOrange} />
                <Text fontWeight="600" color={UI_TOKENS.headingColor}>PBL</Text>
                <Text color={UI_TOKENS.textSubtle}>·</Text>
                <Text color={UI_TOKENS.textMuted}>{eds.pbl}</Text>
              </HStack>
            </HStack>

            <HStack gap={1.5} mt={2.5} flexWrap="wrap" fontSize="12px">
              <LuCircleUser size={15} color={UI_TOKENS.brandOrange} />
              <Text color={UI_TOKENS.textMuted}>Usuarios</Text>
              <Text color={UI_TOKENS.textSubtle}>·</Text>
              {rsUsers.length > 0 ? (
                rsUsers.slice(0, 3).map((u) => (
                  <DelegatePill
                    key={u.id}
                    name={u.nombre}
                    onClick={() => onOpenPersonProfile(u)}
                  />
                ))
              ) : (
                <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin usuarios</Text>
              )}
              {rsUsers.length > 3 && (
                <Text fontSize="11px" color={UI_TOKENS.textMuted} pl={1}>
                  +{rsUsers.length - 3}
                </Text>
              )}
            </HStack>
          </Box>

          <MetricKpiCard highlighted label="Campañas activas" value={eds.campanasActivas} />
          <MetricKpiCard flat label="Programas afiliados" value={eds.programasAfiliados.length} />
        </Grid>
      </Box>

      {/* Card 2: Información de la estación con las 3 franjas grises redondeadas */}
      <Box
        bg="white"
        px="18px"
        py="16px"
        borderRadius="20px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Text fontFamily="body" fontWeight="700" fontSize="15px" color={UI_TOKENS.headingColor} mb="14px" px="4px">
          Información de la estación
        </Text>
        <Box px="4px">
          <EdsAttributesGrid eds={eds} rs={rs} operador={operador} />
        </Box>
      </Box>

      {/* Card 3: Programas afiliados con tarjetas visuales y botón Abrir */}
      <AffiliatedProgramsCard eds={eds} onAffiliate={onAffiliateProgram} />
    </Stack>
  )
}

function UnifiedEntityDetailView({
  operador,
  rs,
  eds,
  uniqueUsers,
  onOpenPersonProfile,
  onExport,
  onEdit,
  onToggleStatus,
  onDelete,
  onAddRs,
  onAddEds,
  onAffiliateProgram,
}: {
  operador: Operador
  rs: RazonSocial
  eds: Eds
  uniqueUsers: RelatedUser[]
  onOpenPersonProfile: (target: string | RelatedUser) => void
  onExport: () => void
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
  onAddRs: () => void
  onAddEds: () => void
  onAffiliateProgram: () => void
}) {
  const dealers = getDealersForOperador(operador)

  return (
    <Stack gap="20px">
      {/* Card 1: Cabecera Unificada (Estado · Delegado · PBL en fila 1, Usuarios en fila 2, Campañas activas y Programas afiliados) */}
      <Box
        bg="white"
        px="24px"
        py="20px"
        borderRadius="20px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Grid
          templateColumns={{ base: '1fr', xl: '1.65fr 0.95fr 0.8fr' }}
          gap="20px"
          alignItems="center"
        >
          <Box minW={0}>
            <Flex align="center" justify="space-between" gap={2} pr={2}>
              <Text
                fontFamily="body"
                fontSize="22px"
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
                lineHeight="1.2"
                truncate
              >
                {eds.nombre || operador.nombre}
              </Text>
              <ActionsEllipsisMenu
                items={[
                  { id: 'edit-u', label: 'Editar operador y estación', icon: <LuPencil />, onClick: onEdit },
                  { id: 'export-u', label: 'Exportar información', icon: <LuUpload />, onClick: onExport },
                  { id: 'add-eds', label: 'Añadir otra estación (EDS)', icon: <LuPlus />, onClick: onAddEds },
                  { id: 'add-rs', label: 'Añadir otra razón social', icon: <LuPlus />, onClick: onAddRs },
                  {
                    id: 'toggle-u',
                    label: operador.estado === 'activo' ? 'Desactivar operador' : 'Activar operador',
                    icon: <LuPower />,
                    onClick: onToggleStatus,
                  },
                  { id: 'delete-u', label: 'Eliminar operador', icon: <LuTrash2 />, danger: true, onClick: onDelete },
                ]}
              />
            </Flex>

            {/* Fila 1: Estado · Delegado · PBL */}
            <HStack gap={5} mt={3} flexWrap="wrap" fontSize="12px">
              <HStack gap={1.5}>
                <LuFlag size={15} color={UI_TOKENS.brandOrange} />
                <Text color={UI_TOKENS.textMuted}>Estado</Text>
                <Text color={UI_TOKENS.textSubtle}>·</Text>
                <StatusPill estado={operador.estado} />
              </HStack>

              <HStack gap={1.5} flexWrap="wrap">
                <LuCrown size={15} color={UI_TOKENS.brandOrange} />
                <Text color={UI_TOKENS.textMuted}>
                  {dealers.length > 1 ? 'Dealers' : 'Dealer'}
                </Text>
                <Text color={UI_TOKENS.textSubtle}>·</Text>
                {dealers.length > 0 ? (
                  dealers.map((dName) => (
                    <DelegatePill key={dName} name={dName} onClick={(n) => onOpenPersonProfile(n)} />
                  ))
                ) : (
                  <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin asignar</Text>
                )}
              </HStack>

              <HStack gap={1.5}>
                <LuIdCard size={15} color={UI_TOKENS.brandOrange} />
                <Text fontWeight="600" color={UI_TOKENS.headingColor}>PBL</Text>
                <Text color={UI_TOKENS.textSubtle}>·</Text>
                <Text color={UI_TOKENS.textMuted}>{eds.pbl}</Text>
              </HStack>
            </HStack>

            {/* Fila 2: Usuarios relacionados */}
            <HStack gap={1.5} mt={2.5} flexWrap="wrap" fontSize="12px">
              <LuCircleUser size={15} color={UI_TOKENS.brandOrange} />
              <Text color={UI_TOKENS.textMuted}>Usuarios</Text>
              <Text color={UI_TOKENS.textSubtle}>·</Text>
              {uniqueUsers.length > 0 ? (
                uniqueUsers.slice(0, 3).map((u) => (
                  <DelegatePill key={u.id} name={u.nombre} onClick={() => onOpenPersonProfile(u)} />
                ))
              ) : (
                <Text fontSize="11px" color={UI_TOKENS.textMuted}>Sin usuarios</Text>
              )}
              {uniqueUsers.length > 3 && (
                <Text fontSize="11px" color={UI_TOKENS.textMuted} pl={1}>
                  +{uniqueUsers.length - 3}
                </Text>
              )}
            </HStack>
          </Box>

          <MetricKpiCard highlighted label="Campañas activas" value={eds.campanasActivas} />
          <MetricKpiCard flat label="Programas afiliados" value={eds.programasAfiliados.length} />
        </Grid>
      </Box>

      {/* Card 2: Información de la estación */}
      <Box bg="white" px="18px" py="16px" borderRadius="20px" border="1px solid" borderColor="#F4F4F5" boxShadow={UI_TOKENS.cardShadow}>
        <Text fontFamily="body" fontWeight="700" fontSize="15px" color={UI_TOKENS.headingColor} mb="14px" px="4px">
          Información de la estación
        </Text>
        <Box px="4px">
          <EdsAttributesGrid eds={eds} rs={rs} operador={operador} showNit />
        </Box>
      </Box>

      {/* Card 3: Programas afiliados */}
      <AffiliatedProgramsCard eds={eds} onAffiliate={onAffiliateProgram} />
    </Stack>
  )
}
