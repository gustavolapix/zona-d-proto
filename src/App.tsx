import { Suspense, lazy, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Flex,
  HStack,
  SimpleGrid,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react'
import { LuPlus, LuUpload } from 'react-icons/lu'
import { Tooltip } from './components/ui/tooltip'
import { toaster } from './components/ui/toaster'
import {
  AREAS_CATALOG,
  AREAS_COMERCIALES_CATALOG,
  AREAS_TM_CATALOG,
  GESTORES_TM_CATALOG,
  INITIAL_STORE,
  PROGRAMAS_DISPONIBLES,
  TM_LIDERES_CATALOG,
  UI_TOKENS,
  compareByType,
  formatSpanishDate,
  getAllVisibleEds,
  getUniqueUsersForOperador,
  getVisibleEdsByOperador,
  getVisibleEdsByRs,
  getVisibleOperadores,
  getVisibleRsByOperador,
  nextSortState,
  normalizeSearchToken,
  resolvePersonProfile,
  runDomainSelfChecks,
  softDeleteEntity,
  toggleEdsStatus,
  toggleOperadorStatus,
  toggleRazonSocialStatus,
  type Eds,
  type Operador,
  type OperadoresStore,
  type PersonProfile,
  type RazonSocial,
  type RelatedUser,
  type SortDirection,
} from './features/operadores/domain'
import {
  EntityCircleIcon,
  MetricKpiCard,
  RowActionButtons,
  SortableColumnHeader,
  StatusFilterBar,
  StatusPill,
  TablePaginationFooter,
  UsersHoverCell,
} from './features/operadores/components/Primitives'
import {
  TopNavBar,
  type SearchJumpTarget,
  type ZonaDModuleId,
} from './features/operadores/components/TopBarAndSearch'
import type {
  ExportDialogContext,
  InlineDealerDraft,
  OperadorModalPayload,
  RazonSocialModalPayload,
} from './features/operadores/components/Modals'

const CampanasModule = lazy(() =>
  import('./features/campanas/components/CampanasModule').then((m) => ({
    default: m.CampanasModule,
  })),
)
const OperativeSidebar = lazy(() =>
  import('./features/operadores/components/Sidebars').then((m) => ({
    default: m.OperativeSidebar,
  })),
)
const OperadorFormDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.OperadorFormDialog,
  })),
)
const RazonSocialFormDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.RazonSocialFormDialog,
  })),
)
const EdsFormDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.EdsFormDialog,
  })),
)
const ExportDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.ExportDialog,
  })),
)
const RelatedUsersDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.RelatedUsersDialog,
  })),
)
const PersonProfileDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.PersonProfileDialog,
  })),
)
const StatusConfirmDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.StatusConfirmDialog,
  })),
)
const DeleteConfirmDialog = lazy(() =>
  import('./features/operadores/components/Modals').then((m) => ({
    default: m.DeleteConfirmDialog,
  })),
)

if (import.meta.env.DEV) {
  runDomainSelfChecks()
}

const ROOT_PAGE_SIZE = 8
type OpSortKey = 'nombre' | 'rs' | 'eds' | 'usuarios' | 'fechaCreacion' | 'estado'

function upsertDealersInUsers(
  usuarios: RelatedUser[],
  dealers: InlineDealerDraft[],
  rsIdsToLink: string[],
): RelatedUser[] {
  let nextUsers = [...usuarios]
  for (const dealer of dealers) {
    if (!dealer.nombre.trim()) continue
    const norm = normalizeSearchToken(dealer.nombre)
    const existingIdx = nextUsers.findIndex((u) => normalizeSearchToken(u.nombre) === norm)

    if (existingIdx >= 0) {
      nextUsers = nextUsers.map((u, idx) =>
        idx === existingIdx
          ? {
              ...u,
              razonSocialIds: Array.from(new Set([...u.razonSocialIds, ...rsIdsToLink])),
            }
          : u,
      )
    } else {
      nextUsers.push({
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        nombre: dealer.nombre.trim(),
        correo: dealer.correo.trim() || `${norm.slice(0, 12)}@zonad-primax.co`,
        telefono: dealer.telefono.trim() || '+57 310 555 0199',
        rol: 'Dealer',
        razonSocialIds: rsIdsToLink,
      })
    }
  }
  return nextUsers
}

export default function App() {
  const [store, setStore] = useState<OperadoresStore>(INITIAL_STORE)
  const [activeModule, setActiveModule] = useState<ZonaDModuleId>('campanas')
  const [campanasResetTick, setCampanasResetTick] = useState(0)
  const [statusFilter, setStatusFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos')
  const [currentPage, setCurrentPage] = useState(1)
  const [opSort, setOpSort] = useState<{ key: OpSortKey; dir: SortDirection } | null>(null)

  const [searchFocusTick, setSearchFocusTick] = useState(0)
  const [sidebarOpId, setSidebarOpId] = useState<string | null>(null)
  const [sidebarRsId, setSidebarRsId] = useState<string | null>(null)
  const [sidebarEdsId, setSidebarEdsId] = useState<string | null>(null)

  const [selectedPersonProfile, setSelectedPersonProfile] = useState<PersonProfile | null>(null)
  const [relatedUsersTarget, setRelatedUsersTarget] = useState<{
    title: string
    users: RelatedUser[]
  } | null>(null)
  const [exportContext, setExportContext] = useState<ExportDialogContext | null>(null)

  const [opModal, setOpModal] = useState<{
    mode: 'create' | 'edit' | 'edit-unified'
    operador?: Operador
    rs?: RazonSocial
    eds?: Eds
  } | null>(null)
  const [rsModal, setRsModal] = useState<{ operadorId: string; editingRs?: RazonSocial } | null>(null)
  const [edsModal, setEdsModal] = useState<{
    operadorId: string
    rsId: string
    editingEds?: Eds
  } | null>(null)
  const [statusTarget, setStatusTarget] = useState<{
    level: 'operador' | 'rs' | 'eds'
    id: string
    nombre: string
    currentStatus: 'activo' | 'inactivo'
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{
    level: 'operador' | 'rs' | 'eds'
    id: string
    nombre: string
  } | null>(null)

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault()
        setSearchFocusTick((t) => t + 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const allOperadores = getVisibleOperadores(store)
  const allRs = store.razonesSociales.filter(
    (r) =>
      r.estado !== 'eliminado' &&
      (!r.operadorId || allOperadores.some((o) => o.id === r.operadorId)),
  )
  const allEds = getAllVisibleEds(store).filter(
    (e) => !e.razonSocialId || allRs.some((r) => r.id === e.razonSocialId),
  )

  const filteredOperadores = allOperadores.filter((op) => {
    if (statusFilter !== 'todos' && op.estado !== statusFilter) return false
    return true
  })

  const sortedOperadores = opSort
    ? [...filteredOperadores].sort((a, b) => {
        switch (opSort.key) {
          case 'nombre':
            return compareByType(a.nombre, b.nombre, opSort.dir, 'text')
          case 'rs':
            return compareByType(
              getVisibleRsByOperador(store, a.id).length,
              getVisibleRsByOperador(store, b.id).length,
              opSort.dir,
              'number',
            )
          case 'eds':
            return compareByType(
              getVisibleEdsByOperador(store, a.id).length,
              getVisibleEdsByOperador(store, b.id).length,
              opSort.dir,
              'number',
            )
          case 'usuarios':
            return compareByType(
              getUniqueUsersForOperador(store, a.id).length,
              getUniqueUsersForOperador(store, b.id).length,
              opSort.dir,
              'number',
            )
          case 'fechaCreacion':
            return compareByType(
              Date.parse(a.fechaCreacion) || 0,
              Date.parse(b.fechaCreacion) || 0,
              opSort.dir,
              'number',
            )
          case 'estado':
            return compareByType(a.estado, b.estado, opSort.dir, 'text')
        }
      })
    : filteredOperadores

  const paginatedOperadores = sortedOperadores.slice(
    (currentPage - 1) * ROOT_PAGE_SIZE,
    currentPage * ROOT_PAGE_SIZE,
  )

  const triggerOpSort = (key: OpSortKey, kind: 'text' | 'number') => {
    setOpSort((prev) => nextSortState(prev, key, kind))
    setCurrentPage(1)
  }

  const sidebarOperador = sidebarOpId
    ? allOperadores.find((o) => o.id === sidebarOpId) ?? null
    : null

  const handleOpenPersonProfile = (target: string | RelatedUser | PersonProfile) => {
    if (typeof target !== 'string' && 'vinculos' in target) {
      setSelectedPersonProfile(target)
      return
    }
    setSelectedPersonProfile(resolvePersonProfile(store, target))
  }

  const handleGlobalSearchJump = ({ operadorId, rsId, edsId }: SearchJumpTarget) => {
    if (!operadorId) {
      toaster.create({
        title: 'Entidad sin operador asignado',
        description: 'Asóciala desde el formulario de edición de un operador o razón social.',
        type: 'info',
      })
      return
    }
    setActiveModule('operadores')
    setSidebarOpId(operadorId)
    setSidebarRsId(rsId ?? null)
    setSidebarEdsId(edsId ?? null)
  }

  const handleOperadorSubmit = (payload: OperadorModalPayload) => {
    if (!opModal) return
    const stamp = Date.now()
    const dealerNames = payload.dealers.map((d) => d.nombre.trim()).filter(Boolean)

    if (opModal.mode === 'create') {
      const newOpId = `op-${stamp}`
      const newOp: Operador = {
        id: newOpId,
        nombre: payload.nombre,
        estado: 'activo',
        fechaCreacion: new Date().toISOString().slice(0, 10),
        vistaUnificada: false,
        representanteLegal: dealerNames[0],
        dealers: dealerNames,
      }

      const createdInlineRsRecords: RazonSocial[] = payload.newInlineRsList.map((draft, idx) => ({
        id: `rs-${stamp}-${idx}`,
        operadorId: newOpId,
        nombre: draft.nombre,
        nit: draft.nit,
        estado: 'activo',
        departamento: draft.departamento,
        ciudad: draft.ciudad,
        delegados: Array.from(new Set([...dealerNames, ...draft.delegados])),
      }))

      const existingSelectedSet = new Set(payload.existingRsIds)
      const allLinkedRsIds = [
        ...createdInlineRsRecords.map((r) => r.id),
        ...payload.existingRsIds,
      ]

      setStore((prev) => ({
        ...prev,
        operadores: [newOp, ...prev.operadores],
        razonesSociales: [
          ...createdInlineRsRecords,
          ...prev.razonesSociales.map((r) =>
            existingSelectedSet.has(r.id) ? { ...r, operadorId: newOpId } : r,
          ),
        ],
        estaciones: prev.estaciones.map((e) =>
          existingSelectedSet.has(e.razonSocialId) ? { ...e, operadorId: newOpId } : e,
        ),
        usuarios: upsertDealersInUsers(prev.usuarios, payload.dealers, allLinkedRsIds),
      }))

      setOpModal(null)
      setSidebarOpId(newOpId)
      setSidebarRsId(null)
      setSidebarEdsId(null)

      toaster.create({
        title: 'Operador creado',
        description: `"${payload.nombre}" se creó con ${allLinkedRsIds.length} razón(es) social(es).`,
        type: 'success',
      })
      return
    }

    if ((opModal.mode === 'edit' || opModal.mode === 'edit-unified') && opModal.operador) {
      const targetOpId = opModal.operador.id
      const createdInlineRsRecords: RazonSocial[] = payload.newInlineRsList.map((draft, idx) => ({
        id: `rs-${stamp}-${idx}`,
        operadorId: targetOpId,
        nombre: draft.nombre,
        nit: draft.nit,
        estado: 'activo',
        departamento: draft.departamento,
        ciudad: draft.ciudad,
        delegados: Array.from(new Set([...dealerNames, ...draft.delegados])),
      }))

      const selectedSet = new Set(payload.existingRsIds)
      const finalRsIdsForOp = [
        ...createdInlineRsRecords.map((r) => r.id),
        ...payload.existingRsIds,
      ]
      const finalRsSet = new Set(finalRsIdsForOp)
      const keepUnified =
        opModal.operador.vistaUnificada && finalRsIdsForOp.length === 1

      setStore((prev) => ({
        ...prev,
        operadores: prev.operadores.map((o) =>
          o.id === targetOpId
            ? {
                ...o,
                nombre:
                  opModal.mode === 'edit-unified' && payload.soloNombreEstacion
                    ? o.nombre
                    : payload.nombre,
                representanteLegal: dealerNames[0],
                dealers: dealerNames,
                vistaUnificada: keepUnified,
              }
            : o,
        ),
        razonesSociales: [
          ...createdInlineRsRecords,
          ...prev.razonesSociales.map((r) => {
            let nextR = r
            if (opModal.mode === 'edit-unified' && opModal.rs && r.id === opModal.rs.id) {
              nextR = {
                ...nextR,
                nombre: payload.soloNombreEstacion ? nextR.nombre : payload.nombre,
                nit: payload.nit ?? nextR.nit,
                departamento: payload.departamento ?? nextR.departamento,
                ciudad: payload.ciudad ?? nextR.ciudad,
                delegados: (payload.delegados ?? '')
                  .split(',')
                  .map((d) => d.trim())
                  .filter(Boolean),
              }
            }
            if (selectedSet.has(nextR.id)) {
              return { ...nextR, operadorId: targetOpId }
            }
            if (nextR.operadorId === targetOpId) {
              return { ...nextR, operadorId: '' }
            }
            return nextR
          }),
        ],
        estaciones: prev.estaciones.map((e) => {
          let nextE = e
          if (opModal.mode === 'edit-unified' && opModal.eds && e.id === opModal.eds.id) {
            nextE = {
              ...nextE,
              nombre: payload.nombre,
              pbl: payload.pbl ?? nextE.pbl,
              correo: payload.correo ?? nextE.correo,
              telefono: payload.telefono ?? nextE.telefono,
              direccion: payload.direccion ?? nextE.direccion,
              ciudad: payload.ciudad ?? nextE.ciudad,
              coordenadas: {
                lat: payload.lat ?? nextE.coordenadas.lat,
                lng: payload.lng ?? nextE.coordenadas.lng,
              },
              area: payload.area ?? nextE.area,
              areaTm: payload.areaTm ?? nextE.areaTm,
              areaComercial: payload.areaComercial ?? nextE.areaComercial,
              gestorCampana: payload.gestorCampana ?? nextE.gestorCampana,
              tmLider: payload.tmLider ?? nextE.tmLider,
              cantidadVendedores: payload.cantidadVendedores ?? nextE.cantidadVendedores,
              cantidadCanopies: payload.cantidadCanopies ?? nextE.cantidadCanopies,
            }
          }
          if (finalRsSet.has(nextE.razonSocialId)) {
            return { ...nextE, operadorId: targetOpId }
          }
          if (nextE.operadorId === targetOpId) {
            return { ...nextE, operadorId: '' }
          }
          return nextE
        }),
        usuarios: upsertDealersInUsers(prev.usuarios, payload.dealers, finalRsIdsForOp),
      }))

      toaster.create({
        title: 'Operador actualizado',
        description: `Se guardaron las razones sociales y dealers de "${payload.nombre}".`,
        type: 'success',
      })
    }

    setOpModal(null)
  }

  const handleRazonSocialSubmit = (payload: RazonSocialModalPayload) => {
    if (!rsModal) return
    const stamp = Date.now()
    const targetRsId = rsModal.editingRs ? rsModal.editingRs.id : `rs-${stamp}`
    const targetOpId = payload.rsData.operadorId

    const createdInlineEds: Eds[] = payload.newInlineEdsList.map((draft, idx) => ({
      id: `eds-${stamp}-${idx}`,
      razonSocialId: targetRsId,
      operadorId: targetOpId,
      nombre: draft.nombre,
      pbl: draft.pbl,
      correo: draft.correo,
      telefono: draft.telefono,
      direccion: draft.direccion,
      ciudad: draft.ciudad,
      coordenadas: { lat: 4.65, lng: -74.08 },
      area: AREAS_CATALOG[0],
      areaTm: AREAS_TM_CATALOG[0],
      areaComercial: AREAS_COMERCIALES_CATALOG[0],
      gestorCampana: GESTORES_TM_CATALOG[0],
      tmLider: TM_LIDERES_CATALOG[0],
      cantidadVendedores: 10,
      cantidadCanopies: 2,
      estado: 'activo',
      campanasActivas: 0,
      programasAfiliados: [],
    }))

    const createdInlineUsers: RelatedUser[] = payload.newInlineUsersList.map((draft, idx) => ({
      id: `u-${stamp}-${idx}`,
      nombre: draft.nombre,
      correo: draft.correo,
      telefono: draft.telefono,
      rol: draft.rol,
      razonSocialIds: [targetRsId],
    }))

    const selectedEdsSet = new Set(payload.selectedEdsIds)
    const selectedUsersSet = new Set(payload.selectedUserIds)
    const totalEdsCountForRs = payload.selectedEdsIds.length + createdInlineEds.length

    setStore((prev) => {
      const nextRazonesSociales = rsModal.editingRs
        ? prev.razonesSociales.map((r) =>
            r.id === targetRsId ? { ...r, ...payload.rsData } : r,
          )
        : [
            ...prev.razonesSociales,
            { id: targetRsId, estado: 'activo' as const, ...payload.rsData },
          ]

      const nextEstaciones = [
        ...createdInlineEds,
        ...prev.estaciones.map((e) => {
          if (selectedEdsSet.has(e.id)) {
            return { ...e, razonSocialId: targetRsId, operadorId: targetOpId }
          }
          if (rsModal.editingRs && e.razonSocialId === targetRsId) {
            return { ...e, razonSocialId: '', operadorId: '' }
          }
          return e
        }),
      ]

      const nextUsuarios = [
        ...prev.usuarios.map((u) => {
          const hasRs = u.razonSocialIds.includes(targetRsId)
          if (selectedUsersSet.has(u.id)) {
            return hasRs
              ? u
              : { ...u, razonSocialIds: [...u.razonSocialIds, targetRsId] }
          }
          return hasRs
            ? { ...u, razonSocialIds: u.razonSocialIds.filter((rid) => rid !== targetRsId) }
            : u
        }),
        ...createdInlineUsers,
      ]

      const nextOperadores = prev.operadores.map((o) => {
        if (o.id === targetOpId && (!rsModal.editingRs || totalEdsCountForRs > 1)) {
          return { ...o, vistaUnificada: false }
        }
        return o
      })

      return {
        ...prev,
        operadores: nextOperadores,
        razonesSociales: nextRazonesSociales,
        estaciones: nextEstaciones,
        usuarios: nextUsuarios,
      }
    })

    if (!rsModal.editingRs) {
      setSidebarRsId(targetRsId)
    }

    toaster.create({
      title: rsModal.editingRs ? 'Razón social actualizada' : 'Razón social creada',
      description: `Se actualizaron las estaciones y usuarios asociados a "${payload.rsData.nombre}".`,
      type: 'success',
    })
    setRsModal(null)
  }

  return (
    <Flex direction="column" minH="100dvh" w="full" p="20px">
      <TopNavBar
        store={store}
        activeModule={activeModule}
        onSelectModule={(mod) => {
          setActiveModule(mod)
          setSidebarOpId(null)
          setSidebarRsId(null)
          setSidebarEdsId(null)
        }}
        onSelectSearchResult={handleGlobalSearchJump}
        onSelectSearchUser={handleOpenPersonProfile}
        onQuickCreateOperador={() => {
          setActiveModule('operadores')
          setOpModal({ mode: 'create' })
        }}
        searchFocusSignal={sidebarOperador ? 0 : searchFocusTick}
        onGoRoot={() => {
          setSidebarOpId(null)
          setSidebarRsId(null)
          setSidebarEdsId(null)
          if (activeModule === 'campanas') setCampanasResetTick((t) => t + 1)
        }}
      />

      {activeModule === 'campanas' ? (
        <Suspense fallback={null}>
          <CampanasModule
            operadoresStore={store}
            resetSignal={campanasResetTick}
          />
        </Suspense>
      ) : (
      <Box w="full" pt="24px">
        <Flex
          justify="space-between"
          align="center"
          mb="20px"
          gap={4}
          flexWrap="wrap"
        >
          <Text
            fontFamily="body"
            fontSize="22px"
            fontWeight="700"
            color={UI_TOKENS.headingColor}
            letterSpacing="-0.02em"
            lineHeight="1.2"
          >
            Operadores
          </Text>

          <HStack gap="16px">
            <Button
              size="xs"
              h="35px"
              px={2.5}
              borderRadius="full"
              variant="plain"
              bg="transparent"
              color={UI_TOKENS.textPrimary}
              fontWeight="500"
              fontSize="12px"
              gap={1.5}
              _hover={{ bg: 'rgba(24, 24, 27, 0.04)' }}
              onClick={() => setExportContext({ defaultEntity: 'operadores' })}
            >
              <LuUpload size={14} />
              Exportar
            </Button>

            <Button
              size="sm"
              h="35px"
              px="16px"
              borderRadius="full"
              bg={UI_TOKENS.brandOrange}
              color="white"
              fontWeight="600"
              fontSize="12px"
              gap={1.5}
              _hover={{ bg: UI_TOKENS.brandOrangeHover }}
              onClick={() => setOpModal({ mode: 'create' })}
            >
              <LuPlus size={14} />
              Crear operador
            </Button>
          </HStack>
        </Flex>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="20px" mb="20px">
          <MetricKpiCard
            highlighted
            label="Total de operadores"
            value={allOperadores.length}
          />
          <MetricKpiCard
            label="Total de razones sociales"
            value={allRs.length}
          />
          <MetricKpiCard
            label="Total de EDS"
            value={allEds.length}
          />
        </SimpleGrid>

        <Box
          bg="white"
          px="16px"
          py="14px"
          borderRadius="16px"
          border="1px solid"
          borderColor="#F4F4F5"
          boxShadow={UI_TOKENS.cardShadow}
        >
          <Box mb="12px" px="4px">
            <StatusFilterBar
              value={statusFilter}
              onChange={(next) => {
                setStatusFilter(next)
                setCurrentPage(1)
              }}
            />
          </Box>

          <Table.ScrollArea>
            <Table.Root size="sm">
              <Table.Header>
                <Table.Row bg="transparent">
                  <SortableColumnHeader
                    first
                    label="Operador"
                    active={opSort?.key === 'nombre'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('nombre', 'text')}
                  />
                  <SortableColumnHeader
                    label="Razones sociales"
                    active={opSort?.key === 'rs'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('rs', 'number')}
                  />
                  <SortableColumnHeader
                    label="Estaciones (EDS)"
                    active={opSort?.key === 'eds'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('eds', 'number')}
                  />
                  <SortableColumnHeader
                    label="Usuarios"
                    active={opSort?.key === 'usuarios'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('usuarios', 'number')}
                  />
                  <SortableColumnHeader
                    label="Creación"
                    active={opSort?.key === 'fechaCreacion'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('fechaCreacion', 'number')}
                  />
                  <SortableColumnHeader
                    label="Estado"
                    active={opSort?.key === 'estado'}
                    direction={opSort?.dir}
                    onClick={() => triggerOpSort('estado', 'text')}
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
                {paginatedOperadores.map((op, idx) => {
                  const rsCount = getVisibleRsByOperador(store, op.id).length
                  const edsCount = getVisibleEdsByOperador(store, op.id).length
                  const uniqueUsers = getUniqueUsersForOperador(store, op.id)

                  return (
                    <Table.Row
                      key={op.id}
                      h="44px"
                      cursor="pointer"
                      bg="transparent"
                      _hover={{ bg: UI_TOKENS.subCardBg }}
                      onClick={() => {
                        setSidebarOpId(op.id)
                        setSidebarRsId(null)
                        setSidebarEdsId(null)
                      }}
                    >
                      <Table.Cell maxW="300px" py="8px" px="14px" borderBottom="none" fontSize="13px">
                        <HStack gap="10px">
                          <EntityCircleIcon index={idx} uniformBlue />
                          <Box minW={0}>
                            <Tooltip content={op.nombre} disabled={op.nombre.length < 34}>
                              <Text fontWeight="400" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                                {op.nombre}
                              </Text>
                            </Tooltip>
                          </Box>
                        </HStack>
                      </Table.Cell>

                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                        {rsCount}
                      </Table.Cell>

                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                        {edsCount}
                      </Table.Cell>

                      <Table.Cell
                        py="8px"
                        px="14px"
                        borderBottom="none"
                        fontSize="13px"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UsersHoverCell
                          users={uniqueUsers}
                          onSelectUser={(u) => handleOpenPersonProfile(u)}
                          onOpenModal={() =>
                            setRelatedUsersTarget({ title: op.nombre, users: uniqueUsers })
                          }
                        />
                      </Table.Cell>

                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                        {formatSpanishDate(op.fechaCreacion)}
                      </Table.Cell>

                      <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                        <StatusPill estado={op.estado} />
                      </Table.Cell>

                      <Table.Cell py="8px" px="14px" borderBottom="none" onClick={(e) => e.stopPropagation()}>
                        <RowActionButtons
                          align="start"
                          isActive={op.estado === 'activo'}
                          onEdit={() => {
                            if (op.vistaUnificada) {
                              const rs = getVisibleRsByOperador(store, op.id)[0]
                              const eds = rs ? getVisibleEdsByRs(store, rs.id)[0] : undefined
                              if (rs && eds) {
                                setOpModal({ mode: 'edit-unified', operador: op, rs, eds })
                                return
                              }
                            }
                            setOpModal({ mode: 'edit', operador: op })
                          }}
                          onToggleStatus={() =>
                            setStatusTarget({
                              level: 'operador',
                              id: op.id,
                              nombre: op.nombre,
                              currentStatus: op.estado === 'activo' ? 'activo' : 'inactivo',
                            })
                          }
                          onDelete={() =>
                            setDeleteTarget({ level: 'operador', id: op.id, nombre: op.nombre })
                          }
                        />
                      </Table.Cell>
                    </Table.Row>
                  )
                })}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>

          {sortedOperadores.length === 0 ? (
            <Stack py={8} align="center" gap={2}>
              <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
                No hay operadores en estado "{statusFilter}"
              </Text>
              <Button
                size="xs"
                borderRadius="full"
                variant="outline"
                onClick={() => {
                  setStatusFilter('todos')
                  setCurrentPage(1)
                }}
              >
                Mostrar todos
              </Button>
            </Stack>
          ) : (
            <TablePaginationFooter
              totalItems={sortedOperadores.length}
              pageSize={ROOT_PAGE_SIZE}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          )}
        </Box>
      </Box>
      )}

      <Suspense fallback={null}>
        {sidebarOperador && (
          <OperativeSidebar
        open={Boolean(sidebarOperador)}
        operador={sidebarOperador}
        selectedRsId={sidebarRsId}
        selectedEdsId={sidebarEdsId}
        store={store}
        onClose={() => {
          setSidebarOpId(null)
          setSidebarRsId(null)
          setSidebarEdsId(null)
        }}
        onSelectRs={(id) => {
          setSidebarRsId(id)
          setSidebarEdsId(null)
        }}
        onSelectEds={(id) => setSidebarEdsId(id)}
        onSelectSearchResult={handleGlobalSearchJump}
        onQuickCreateOperador={() => setOpModal({ mode: 'create' })}
        searchFocusSignal={sidebarOperador ? searchFocusTick : 0}
        onOpenPersonProfile={handleOpenPersonProfile}
        onOpenUsersModal={(target) => setRelatedUsersTarget(target)}
        onOpenExport={(ctx) => setExportContext(ctx)}
        onEditOperador={(op) => setOpModal({ mode: 'edit', operador: op })}
        onEditUnifiedEntity={(op, rs, eds) =>
          setOpModal({ mode: 'edit-unified', operador: op, rs, eds })
        }
        onCreateRs={(operadorId) => setRsModal({ operadorId })}
        onEditRs={(rs) => setRsModal({ operadorId: rs.operadorId, editingRs: rs })}
        onToggleRsStatus={(rs) => {
          const parentOp = store.operadores.find((o) => o.id === rs.operadorId)
          if (rs.estado === 'inactivo' && parentOp && parentOp.estado !== 'activo') {
            toaster.create({
              title: 'Acción bloqueada',
              description: 'Activa primero el Operador padre antes de activar esta razón social.',
              type: 'error',
            })
            return
          }
          setStatusTarget({
            level: 'rs',
            id: rs.id,
            nombre: rs.nombre,
            currentStatus: rs.estado === 'activo' ? 'activo' : 'inactivo',
          })
        }}
        onDeleteRs={(rs) => setDeleteTarget({ level: 'rs', id: rs.id, nombre: rs.nombre })}
        onCreateEds={(operadorId, rsId) => setEdsModal({ operadorId, rsId })}
        onEditEds={(eds) =>
          setEdsModal({ operadorId: eds.operadorId, rsId: eds.razonSocialId, editingEds: eds })
        }
        onToggleEdsStatus={(eds) =>
          setStatusTarget({
            level: 'eds',
            id: eds.id,
            nombre: eds.nombre,
            currentStatus: eds.estado === 'activo' ? 'activo' : 'inactivo',
          })
        }
        onDeleteEds={(eds) => setDeleteTarget({ level: 'eds', id: eds.id, nombre: eds.nombre })}
        onToggleOperadorStatus={(op) =>
          setStatusTarget({
            level: 'operador',
            id: op.id,
            nombre: op.nombre,
            currentStatus: op.estado === 'activo' ? 'activo' : 'inactivo',
          })
        }
        onDeleteOperador={(op) =>
          setDeleteTarget({ level: 'operador', id: op.id, nombre: op.nombre })
        }
        onAffiliateProgram={(eds) => {
          const nextProg = PROGRAMAS_DISPONIBLES.find(
            (p) => !eds.programasAfiliados.some((ap) => ap.id === p.id),
          )
          if (!nextProg) {
            toaster.create({
              title: 'Catálogo completo',
              description: 'Esta estación ya está afiliada a todos los programas disponibles.',
              type: 'info',
            })
            return
          }
          setStore((prev) => ({
            ...prev,
            estaciones: prev.estaciones.map((e) =>
              e.id === eds.id
                ? { ...e, programasAfiliados: [...e.programasAfiliados, nextProg] }
                : e,
            ),
          }))
          toaster.create({
            title: 'Programa afiliado',
            description: `${nextProg.nombre} vinculado a ${eds.nombre}.`,
            type: 'success',
          })
        }}
          />
        )}

        {relatedUsersTarget && (
          <RelatedUsersDialog
        target={relatedUsersTarget}
        onClose={() => setRelatedUsersTarget(null)}
            onSelectUser={(u) => handleOpenPersonProfile(u)}
          />
        )}

        {selectedPersonProfile && (
          <PersonProfileDialog
        profile={selectedPersonProfile}
        onClose={() => setSelectedPersonProfile(null)}
            onSelectVinculo={({ operadorId, rsId }) =>
              handleGlobalSearchJump({ operadorId, rsId })
            }
          />
        )}

      {exportContext && (
        <ExportDialog
          key={`${exportContext.defaultEntity}-${exportContext.scopeLabel ?? 'root'}`}
          context={exportContext}
          store={store}
          onClose={() => setExportContext(null)}
        />
      )}

      {opModal && (
        <OperadorFormDialog
          key={`${opModal.mode}-${opModal.operador?.id ?? 'new'}`}
          open={Boolean(opModal)}
          mode={opModal.mode}
          operador={opModal.operador}
          unifiedRs={opModal.rs}
          unifiedEds={opModal.eds}
          store={store}
          onClose={() => setOpModal(null)}
          onSubmit={handleOperadorSubmit}
        />
      )}

      {rsModal && (
        <RazonSocialFormDialog
          key={rsModal.editingRs?.id ?? 'new-rs'}
          open={Boolean(rsModal)}
          initialOperadorId={rsModal.operadorId}
          editingRs={rsModal.editingRs}
          store={store}
          onClose={() => setRsModal(null)}
          onSubmit={handleRazonSocialSubmit}
        />
      )}

      {edsModal && (
        <EdsFormDialog
          key={edsModal.editingEds?.id ?? 'new-eds'}
          open={Boolean(edsModal)}
          initialOperadorId={edsModal.operadorId}
          initialRsId={edsModal.rsId}
          editingEds={edsModal.editingEds}
          store={store}
          onClose={() => setEdsModal(null)}
          onSubmit={(data) => {
            if (edsModal.editingEds) {
              setStore((prev) => ({
                ...prev,
                estaciones: prev.estaciones.map((e) =>
                  e.id === edsModal.editingEds?.id ? { ...e, ...data } : e,
                ),
              }))
              toaster.create({ title: 'EDS actualizada', type: 'success' })
            } else {
              setStore((prev) => ({
                ...prev,
                operadores: prev.operadores.map((o) =>
                  o.id === data.operadorId ? { ...o, vistaUnificada: false } : o,
                ),
                estaciones: [
                  ...prev.estaciones,
                  { id: `eds-${Date.now()}`, estado: 'activo', campanasActivas: 0, ...data },
                ],
              }))
              setSidebarRsId(data.razonSocialId)
              toaster.create({ title: 'Estación añadida', type: 'success' })
            }
            setEdsModal(null)
          }}
        />
      )}

        {statusTarget && (
          <StatusConfirmDialog
        target={statusTarget}
        store={store}
        onClose={() => setStatusTarget(null)}
        onConfirm={() => {
          if (!statusTarget) return
          if (statusTarget.level === 'operador') {
            setStore((prev) => toggleOperadorStatus(prev, statusTarget.id))
            toaster.create({ title: 'Estado del operador actualizado', type: 'success' })
          } else if (statusTarget.level === 'rs') {
            setStore((prev) => toggleRazonSocialStatus(prev, statusTarget.id))
            toaster.create({ title: 'Estado de razón social actualizado', type: 'success' })
          } else {
            const res = toggleEdsStatus(store, statusTarget.id)
            if (res.error) {
              toaster.create({ title: 'No permitido', description: res.error, type: 'error' })
            } else {
              setStore(res.store)
              toaster.create({ title: 'Estado de EDS actualizado', type: 'success' })
            }
          }
              setStatusTarget(null)
            }}
          />
        )}

      {deleteTarget && (
        <DeleteConfirmDialog
          key={deleteTarget.id}
          target={deleteTarget}
          store={store}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            setStore((prev) => softDeleteEntity(prev, deleteTarget.level, deleteTarget.id))
            if (deleteTarget.level === 'operador') {
              setSidebarOpId(null)
            }
            if (deleteTarget.level === 'rs') setSidebarRsId(null)
            if (deleteTarget.level === 'eds') setSidebarEdsId(null)
            setDeleteTarget(null)
            toaster.create({ title: `${deleteTarget.nombre} eliminado`, type: 'warning' })
          }}
        />
      )}
      </Suspense>
    </Flex>
  )
}
