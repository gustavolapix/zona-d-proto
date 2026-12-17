import { useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  HoverCard,
  HStack,
  IconButton,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react'
import { LuArrowLeft, LuDownload } from 'react-icons/lu'
import { toaster } from '../../../components/ui/toaster'
import {
  AREAS_CATALOG,
  TM_LIDERES_CATALOG,
  UI_TOKENS,
  getAllVisibleRs,
  type OperadoresStore,
} from '../../operadores/domain'
import { MetricKpiCard, downloadCsv } from '../../operadores/components/Primitives'
import {
  GRUPOS_ESTACIONES_CATALOG,
  MEDIOS_PROMO_CATALOG,
  ORIGENES_PROMO_CATALOG,
  sortTmCouponsDesc,
  type AreaTmCouponsRow,
  type AreaTmEdsRow,
  type CampanaEntity,
  type PromoDailyPoint,
} from '../domain'

type PromoTab = 'dashboard' | 'usuarios' | 'codigos' | 'estaciones' | 'areas'

interface OrgFilterState {
  area: string
  grupo: string
  rsId: string
  tmLider: string
  campanaWave: string
  origen: string
  medio: string
}

const EMPTY_ORG_FILTER: OrgFilterState = {
  area: '',
  grupo: '',
  rsId: '',
  tmLider: '',
  campanaWave: '',
  origen: '',
  medio: '',
}

const DEFAULT_USER_DATES = {
  inicio: '2026-12-01',
  fin: '2026-12-14',
  corte: '2026-12-14 13:45 COT',
} as const

const INNER_CARD_BOX = {
  bg: 'white',
  p: '20px',
  borderRadius: '16px',
  border: '1px solid',
  borderColor: '#F4F4F5',
  boxShadow: '0 1px 3px rgba(24, 24, 27, 0.02)',
} as const

const MODAL_SELECT_PROPS = {
  h: '42px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

const MODAL_INPUT_PROPS = {
  h: '42px',
  px: '12px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  border: '1px solid',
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

function filterPromoPoints(points: PromoDailyPoint[], f: OrgFilterState): PromoDailyPoint[] {
  return points.filter((p) => {
    if (f.area && p.area !== f.area) return false
    if (f.grupo && p.grupoEstaciones !== f.grupo) return false
    if (f.rsId && p.razonSocialId !== f.rsId) return false
    if (f.tmLider && p.tmLider !== f.tmLider) return false
    if (f.origen && p.origen !== f.origen) return false
    if (f.medio && p.medio !== f.medio) return false
    return true
  })
}

function countOrgFilters(f: OrgFilterState): number {
  return Object.values(f).filter(Boolean).length
}

function KpiCardWithPctIndicator({
  label,
  value,
  percent,
  highlighted = false,
  flat = false,
}: {
  label: string
  value: string | number
  percent: number
  highlighted?: boolean
  flat?: boolean
}) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <Flex
      direction="row"
      align="center"
      justify="space-between"
      px="20px"
      h="86px"
      borderRadius="16px"
      background={
        highlighted
          ? UI_TOKENS.brandOrangeGradient
          : flat
            ? 'transparent'
            : UI_TOKENS.cardBg
      }
      color={highlighted ? 'white' : UI_TOKENS.headingColor}
      border={highlighted || flat ? 'none' : '1px solid'}
      borderColor="#F4F4F5"
      boxShadow={flat ? 'none' : UI_TOKENS.cardShadow}
      gap={3}
    >
      <Text
        fontSize="14px"
        fontWeight="500"
        lineHeight="1.2"
        color={highlighted ? 'white' : UI_TOKENS.headingColor}
      >
        {label}
      </Text>
      <HStack align="center" gap="8px" flexShrink={0}>
        <Text
          fontFamily="body"
          fontSize={{ base: '28px', md: '34px' }}
          fontWeight="700"
          lineHeight="1"
          letterSpacing="-0.02em"
          style={{ fontVariantNumeric: 'tabular-nums' }}
          color={highlighted ? 'white' : UI_TOKENS.headingColor}
        >
          {value}
        </Text>
        <Badge
          borderRadius="full"
          px="8px"
          h="22px"
          display="inline-flex"
          alignItems="center"
          bg={highlighted ? 'rgba(255, 255, 255, 0.22)' : UI_TOKENS.brandOrangeSoft}
          color={highlighted ? 'white' : UI_TOKENS.brandOrange}
          fontSize="12px"
          fontWeight="700"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {clampedPct}%
        </Badge>
      </HStack>
    </Flex>
  )
}

function SemiGaugeCard({
  title,
  percent,
  subtitle,
  color = UI_TOKENS.brandOrange,
}: {
  title: string
  percent: number
  subtitle: string
  color?: string
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const radius = 58
  const circumference = Math.PI * radius
  const strokeDashoffset = circumference - (clamped / 100) * circumference

  return (
    <Box {...INNER_CARD_BOX}>
      <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="8px">
        {title}
      </Text>
      <Flex direction="column" align="center" justify="center" pt="6px">
        <svg width="160" height="96" viewBox="0 0 160 96">
          <path
            d="M 22 82 A 58 58 0 0 1 138 82"
            fill="none"
            stroke="#F4F4F5"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 22 82 A 58 58 0 0 1 138 82"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
          <text
            x="80"
            y="74"
            textAnchor="middle"
            fontSize="18"
            fontWeight="600"
            fill={UI_TOKENS.headingColor}
          >
            {clamped}%
          </text>
        </svg>
        <Text fontSize="11px" color={UI_TOKENS.textMuted} mt="2px">
          {subtitle}
        </Text>
      </Flex>
    </Box>
  )
}

function DonutMethodsCard({ points }: { points: PromoDailyPoint[] }) {
  const palette = ['#FF6900', '#1E22AA', '#16A34A', '#F59E0B']
  const methods = ['QR en Isla', 'App Primax Go', 'Código Web', 'POS Listo!'] as const
  const totals = methods.map((m) => ({
    label: m,
    value: points.filter((p) => p.metodoCanje === m).reduce((a, b) => a + b.canjesActual, 0),
  }))
  const grandTotal = Math.max(
    1,
    totals.reduce((a, b) => a + b.value, 0),
  )
  const radius = 42
  const circ = 2 * Math.PI * radius
  let accRatio = 0

  return (
    <Box {...INNER_CARD_BOX}>
      <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="12px">
        Métodos de canje
      </Text>
      <Flex align="center" justify="space-between" gap="14px" flexWrap="wrap">
        <svg width="112" height="112" viewBox="0 0 112 112">
          <circle cx="56" cy="56" r={radius} fill="none" stroke="#F4F4F5" strokeWidth="16" />
          {totals.map((seg, idx) => {
            const ratio = seg.value / grandTotal
            const dash = ratio * circ
            const offset = -accRatio * circ
            accRatio += ratio
            return (
              <circle
                key={seg.label}
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={palette[idx % palette.length]}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={offset}
                transform="rotate(-90 56 56)"
              />
            )
          })}
        </svg>

        <Stack gap="6px" flex="1" minW="140px">
          {totals.map((seg, idx) => {
            const pct = points.length === 0 ? 0 : Math.round((seg.value / grandTotal) * 100)
            return (
              <Flex key={seg.label} justify="space-between" align="center" fontSize="12px">
                <HStack gap="6px">
                  <Box boxSize="7px" borderRadius="full" bg={palette[idx % palette.length]} />
                  <Text color={UI_TOKENS.textPrimary}>{seg.label}</Text>
                </HStack>
                <Text fontWeight="600" color={UI_TOKENS.headingColor}>
                  {pct}%
                </Text>
              </Flex>
            )
          })}
        </Stack>
      </Flex>
    </Box>
  )
}

const MONTH_SHORT_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const DAYS_IN_MONTH_2026 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

function buildMonthComparisonPoints(points: PromoDailyPoint[], scaleRatio: number) {
  if (points.length === 0 || scaleRatio <= 0) return []
  const byDate = new Map(points.map((p) => [p.fecha, p]))
  const refParts = (points[0]?.fecha ?? '2026-12-01').split('-')
  const yearNum = Number(refParts[0]) || 2026
  const monthIdx = Math.max(0, Math.min(11, (Number(refParts[1]) || 12) - 1))
  const mm = String(monthIdx + 1).padStart(2, '0')
  const isLeap = (yearNum % 4 === 0 && yearNum % 100 !== 0) || yearNum % 400 === 0
  const daysInMonth = monthIdx === 1 && isLeap ? 29 : DAYS_IN_MONTH_2026[monthIdx]
  const monthLabel = MONTH_SHORT_NAMES[monthIdx]

  const result: {
    fecha: string
    label: string
    fullDateLabel: string
    usuariosActual: number
    usuariosAnterior: number
    canjesActual: number
    canjesAnterior: number
  }[] = []

  for (let d = 1; d <= daysInMonth; d++) {
    const dd = String(d).padStart(2, '0')
    const fecha = `${yearNum}-${mm}-${dd}`
    const hit = byDate.get(fecha)
    const dayIdx = d - 1
    if (hit) {
      result.push({
        fecha,
        label: `${dd} ${monthLabel}`,
        fullDateLabel: `${dd} ${monthLabel} ${yearNum}`,
        usuariosActual: hit.usuariosActual,
        usuariosAnterior: hit.usuariosAnterior,
        canjesActual: hit.canjesActual,
        canjesAnterior: hit.canjesAnterior,
      })
    } else {
      const wave = 1 + Math.sin(dayIdx / 5) * 0.24 + (dayIdx % 5) * 0.04
      result.push({
        fecha,
        label: `${dd} ${monthLabel}`,
        fullDateLabel: `${dd} ${monthLabel} ${yearNum}`,
        usuariosActual: Math.max(1, Math.round((120 + (dayIdx * 17) % 90) * wave * scaleRatio)),
        usuariosAnterior: Math.max(1, Math.round((95 + (dayIdx * 13) % 75) * wave * scaleRatio)),
        canjesActual: Math.max(1, Math.round((190 + (dayIdx * 23) % 140) * wave * scaleRatio)),
        canjesAnterior: Math.max(1, Math.round((145 + (dayIdx * 19) % 110) * wave * scaleRatio)),
      })
    }
  }
  return result
}

function DualYoYBarCard({
  title,
  items,
}: {
  title: string
  items: { label: string; fullDateLabel?: string; current: number; previous: number }[]
}) {
  const maxVal = Math.max(1, ...items.flatMap((i) => [i.current, i.previous]))

  return (
    <Box {...INNER_CARD_BOX}>
      <Flex justify="space-between" align="center" mb="14px" gap={2} flexWrap="wrap">
        <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
          {title}
        </Text>
        <HStack gap="12px" fontSize="11px" color={UI_TOKENS.textMuted}>
          <HStack gap="5px">
            <Box boxSize="7px" borderRadius="2px" bg={UI_TOKENS.brandOrange} />
            <Text>Año en curso</Text>
          </HStack>
          <HStack gap="5px">
            <Box boxSize="7px" borderRadius="2px" bg="#D4D4D8" />
            <Text>Año anterior</Text>
          </HStack>
        </HStack>
      </Flex>

      {items.length === 0 ? (
        <Text py={6} textAlign="center" fontSize="12px" color={UI_TOKENS.textMuted}>
          Sin datos para los filtros seleccionados.
        </Text>
      ) : (
        <Box overflowX="auto" pb="6px">
          <Flex
            align="flex-end"
            justify="space-between"
            h="168px"
            gap="3px"
            pt="12px"
            minW={items.length > 16 ? '760px' : 'full'}
          >
            {items.map((it) => {
              const hCurr = Math.max(8, Math.round((it.current / maxVal) * 112))
              const hPrev = Math.max(8, Math.round((it.previous / maxVal) * 112))
              return (
                <HoverCard.Root
                  key={it.label}
                  openDelay={40}
                  closeDelay={80}
                  positioning={{ placement: 'top', flip: true, gutter: 8 }}
                >
                  <HoverCard.Trigger asChild>
                    <Flex
                      direction="column"
                      align="center"
                      gap="6px"
                      flex="1"
                      minW="22px"
                      px="2px"
                      py="4px"
                      borderRadius="8px"
                      cursor="pointer"
                      transition="background 0.12s ease"
                      _hover={{ bg: UI_TOKENS.subCardBg }}
                    >
                      <HStack align="flex-end" gap="2px" h="116px">
                        <Box
                          w="6px"
                          h={`${hPrev}px`}
                          bg="#D4D4D8"
                          borderTopRadius="3px"
                        />
                        <Box
                          w="6px"
                          h={`${hCurr}px`}
                          bg={UI_TOKENS.brandOrange}
                          borderTopRadius="3px"
                        />
                      </HStack>
                      <Text
                        fontSize="9px"
                        color={UI_TOKENS.textMuted}
                        whiteSpace="nowrap"
                      >
                        {it.label}
                      </Text>
                    </Flex>
                  </HoverCard.Trigger>

                  <Portal>
                    <HoverCard.Positioner zIndex={1850}>
                      <HoverCard.Content
                        w="215px"
                        p="12px 14px"
                        bg="white"
                        borderRadius="14px"
                        border="1px solid"
                        borderColor={UI_TOKENS.border}
                        boxShadow="0 14px 34px rgba(24, 24, 27, 0.14)"
                      >
                        <HoverCard.Arrow>
                          <HoverCard.ArrowTip bg="white" borderColor={UI_TOKENS.border} />
                        </HoverCard.Arrow>
                        <Text
                          fontSize="12px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="8px"
                        >
                          {it.fullDateLabel ?? it.label}
                        </Text>
                        <Stack gap="6px" fontSize="12px">
                          <Flex justify="space-between" align="center" gap="8px">
                            <HStack gap="6px">
                              <Box boxSize="8px" borderRadius="2px" bg={UI_TOKENS.brandOrange} />
                              <Text color={UI_TOKENS.textMuted}>Año en curso</Text>
                            </HStack>
                            <Text
                              fontWeight="700"
                              color={UI_TOKENS.headingColor}
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {it.current.toLocaleString('es-CO')}
                            </Text>
                          </Flex>
                          <Flex justify="space-between" align="center" gap="8px">
                            <HStack gap="6px">
                              <Box boxSize="8px" borderRadius="2px" bg="#D4D4D8" />
                              <Text color={UI_TOKENS.textMuted}>Año anterior</Text>
                            </HStack>
                            <Text
                              fontWeight="600"
                              color={UI_TOKENS.textPrimary}
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {it.previous.toLocaleString('es-CO')}
                            </Text>
                          </Flex>
                        </Stack>
                      </HoverCard.Content>
                    </HoverCard.Positioner>
                  </Portal>
                </HoverCard.Root>
              )
            })}
          </Flex>
        </Box>
      )}
    </Box>
  )
}

function SvgSeriesCard({
  title,
  subtitle,
  labels,
  values,
  secondaryValues,
  areaFill = false,
  color = UI_TOKENS.brandOrange,
}: {
  title: string
  subtitle?: string
  labels: string[]
  values: number[]
  secondaryValues?: number[]
  areaFill?: boolean
  color?: string
}) {
  const w = 460
  const h = 140
  const padX = 24
  const padY = 18
  const allVals = [...values, ...(secondaryValues ?? [])]
  const maxV = Math.max(1, ...allVals)

  const toCoords = (arr: number[]) =>
    arr.map((v, i) => {
      const x =
        arr.length <= 1 ? w / 2 : padX + (i / (arr.length - 1)) * (w - padX * 2)
      const y = h - padY - (v / maxV) * (h - padY * 2)
      return { x, y, v }
    })

  const pts = toCoords(values)
  const secPts = secondaryValues ? toCoords(secondaryValues) : null
  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ')
  const secPolyline = secPts ? secPts.map((p) => `${p.x},${p.y}`).join(' ') : ''
  const areaPath =
    pts.length > 0
      ? `M ${pts[0].x},${h - padY} L ${pts.map((p) => `${p.x},${p.y}`).join(' L ')} L ${
          pts[pts.length - 1].x
        },${h - padY} Z`
      : ''

  return (
    <Box {...INNER_CARD_BOX}>
      <Flex justify="space-between" align="baseline" mb="8px" gap={2}>
        <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
          {title}
        </Text>
        {subtitle && (
          <Text fontSize="11px" color={UI_TOKENS.textMuted}>
            {subtitle}
          </Text>
        )}
      </Flex>

      {values.length === 0 ? (
        <Text py={6} textAlign="center" fontSize="12px" color={UI_TOKENS.textMuted}>
          Sin registros en el rango seleccionado.
        </Text>
      ) : (
        <Box>
          <svg width="100%" height="145" viewBox={`0 0 ${w} ${h}`}>
            <line
              x1={padX}
              y1={h - padY}
              x2={w - padX}
              y2={h - padY}
              stroke="#E4E4E7"
              strokeWidth="1"
            />
            {areaFill && <path d={areaPath} fill={color} fillOpacity="0.14" />}
            {secPts && (
              <polyline
                fill="none"
                stroke="#A1A1AA"
                strokeWidth="2"
                strokeDasharray="4 4"
                points={secPolyline}
              />
            )}
            <polyline fill="none" stroke={color} strokeWidth="2.5" points={polyline} />
            {pts.map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="white" stroke={color} strokeWidth="2" />
            ))}
          </svg>
          <Flex justify="space-between" px="8px">
            {labels.map((lb, i) => (
              <Text key={`${lb}-${i}`} fontSize="10px" color={UI_TOKENS.textMuted}>
                {lb}
              </Text>
            ))}
          </Flex>
        </Box>
      )}
    </Box>
  )
}

function OrgFilterFieldsGrid({
  draft,
  onChange,
  operadoresStore,
  campanaNombre,
}: {
  draft: OrgFilterState
  onChange: (next: OrgFilterState) => void
  operadoresStore: OperadoresStore
  campanaNombre: string
}) {
  const rsList = getAllVisibleRs(operadoresStore)

  return (
    <SimpleGrid columns={{ base: 1, sm: 2 }} gap="14px">
      <Box>
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          Área
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.area}
            onChange={(e) => onChange({ ...draft, area: e.target.value })}
          >
            <option value="">Todas las áreas</option>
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
          Grupo de estaciones
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.grupo}
            onChange={(e) => onChange({ ...draft, grupo: e.target.value })}
          >
            <option value="">Todos los grupos</option>
            {GRUPOS_ESTACIONES_CATALOG.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>

      <Box>
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          Razón social
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.rsId}
            onChange={(e) => onChange({ ...draft, rsId: e.target.value })}
          >
            <option value="">Todas las razones sociales</option>
            {rsList.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>

      <Box>
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          TM líder
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.tmLider}
            onChange={(e) => onChange({ ...draft, tmLider: e.target.value })}
          >
            <option value="">Todos los líderes TM</option>
            {TM_LIDERES_CATALOG.map((tm) => (
              <option key={tm} value={tm}>
                {tm}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>

      <Box>
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          Campaña
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.campanaWave}
            onChange={(e) => onChange({ ...draft, campanaWave: e.target.value })}
          >
            <option value="">{campanaNombre} (Todas)</option>
            <option value="Ola Principal Q4">Ola Principal Q4</option>
            <option value="Bonus Fin de Semana">Bonus Fin de Semana</option>
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>

      <Box>
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          Origen
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.origen}
            onChange={(e) => onChange({ ...draft, origen: e.target.value })}
          >
            <option value="">Todos los orígenes</option>
            {ORIGENES_PROMO_CATALOG.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>

      <Box gridColumn="1 / -1">
        <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
          Medio
        </Text>
        <NativeSelect.Root>
          <NativeSelect.Field
            {...MODAL_SELECT_PROPS}
            value={draft.medio}
            onChange={(e) => onChange({ ...draft, medio: e.target.value })}
          >
            <option value="">Todos los medios</option>
            {MEDIOS_PROMO_CATALOG.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Box>
    </SimpleGrid>
  )
}

export function PromocionesSubmodule({
  campana,
  operadoresStore,
}: {
  campana: CampanaEntity
  operadoresStore: OperadoresStore
}) {
  const [subTab, setSubTab] = useState<PromoTab>('dashboard')
  const [filterModalOpen, setFilterModalOpen] = useState(false)

  // 1. Filtros Dashboard Promociones
  const [dashDraft, setDashDraft] = useState<OrgFilterState>(EMPTY_ORG_FILTER)
  const [dashApplied, setDashApplied] = useState<OrgFilterState>(EMPTY_ORG_FILTER)

  // 2. Filtros Usuarios Promociones
  const [fechaInicioDraft, setFechaInicioDraft] = useState<string>(DEFAULT_USER_DATES.inicio)
  const [fechaFinDraft, setFechaFinDraft] = useState<string>(DEFAULT_USER_DATES.fin)
  const [corteDraft, setCorteDraft] = useState<string>(DEFAULT_USER_DATES.corte)
  const [userRangeApplied, setUserRangeApplied] = useState<{
    inicio: string
    fin: string
    corte: string
  }>({
    inicio: DEFAULT_USER_DATES.inicio,
    fin: DEFAULT_USER_DATES.fin,
    corte: DEFAULT_USER_DATES.corte,
  })

  const [attrDraft, setAttrDraft] = useState({ campana: '', origen: '', medio: '' })
  const [attrApplied, setAttrApplied] = useState({ campana: '', origen: '', medio: '' })

  // 3. Filtros Códigos Promociones
  const [codeDraft, setCodeDraft] = useState<OrgFilterState>(EMPTY_ORG_FILTER)
  const [codeApplied, setCodeApplied] = useState<OrgFilterState>(EMPTY_ORG_FILTER)

  // 4. Filtros Estaciones Promociones
  const emptyStationFilter = {
    pbl: '',
    grupo: '',
    razonSocialId: '',
    tmLider: '',
    area: '',
    campana: '',
    origen: '',
    medio: '',
  }
  const [stationDraft, setStationDraft] = useState(emptyStationFilter)
  const [stationApplied, setStationApplied] = useState(emptyStationFilter)

  // 5. Filtros Áreas Promociones
  const [areaDraft, setAreaDraft] = useState<OrgFilterState>(EMPTY_ORG_FILTER)
  const [areaApplied, setAreaApplied] = useState<OrgFilterState>(EMPTY_ORG_FILTER)

  // Conteo de filtros activos por pestaña
  const dashFilterCount = countOrgFilters(dashApplied)
  const userFilterCount =
    (userRangeApplied.inicio !== DEFAULT_USER_DATES.inicio ||
    userRangeApplied.fin !== DEFAULT_USER_DATES.fin
      ? 1
      : 0) +
    (attrApplied.campana ? 1 : 0) +
    (attrApplied.origen ? 1 : 0) +
    (attrApplied.medio ? 1 : 0)
  const codeFilterCount = countOrgFilters(codeApplied)
  const stationFilterCount = Object.values(stationApplied).filter(Boolean).length
  const areaFilterCount = countOrgFilters(areaApplied)

  const activeTabFilterCount =
    subTab === 'dashboard'
      ? dashFilterCount
      : subTab === 'usuarios'
        ? userFilterCount
        : subTab === 'codigos'
          ? codeFilterCount
          : subTab === 'estaciones'
            ? stationFilterCount
            : areaFilterCount

  const openFiltersForCurrentTab = () => {
    if (subTab === 'dashboard') {
      setDashDraft(dashApplied)
    } else if (subTab === 'usuarios') {
      setFechaInicioDraft(userRangeApplied.inicio)
      setFechaFinDraft(userRangeApplied.fin)
      setCorteDraft(userRangeApplied.corte)
      setAttrDraft(attrApplied)
    } else if (subTab === 'codigos') {
      setCodeDraft(codeApplied)
    } else if (subTab === 'estaciones') {
      setStationDraft(stationApplied)
    } else {
      setAreaDraft(areaApplied)
    }
    setFilterModalOpen(true)
  }

  const applyModalFilters = () => {
    if (subTab === 'dashboard') {
      setDashApplied(dashDraft)
    } else if (subTab === 'usuarios') {
      setUserRangeApplied({
        inicio: fechaInicioDraft,
        fin: fechaFinDraft,
        corte: corteDraft,
      })
      setAttrApplied(attrDraft)
    } else if (subTab === 'codigos') {
      setCodeApplied(codeDraft)
    } else if (subTab === 'estaciones') {
      setStationApplied(stationDraft)
    } else {
      setAreaApplied(areaDraft)
    }
    setFilterModalOpen(false)
    toaster.create({ title: 'Filtros aplicados', type: 'success' })
  }

  const clearModalFilters = () => {
    if (subTab === 'dashboard') {
      setDashDraft(EMPTY_ORG_FILTER)
      setDashApplied(EMPTY_ORG_FILTER)
    } else if (subTab === 'usuarios') {
      setFechaInicioDraft(DEFAULT_USER_DATES.inicio)
      setFechaFinDraft(DEFAULT_USER_DATES.fin)
      setCorteDraft(DEFAULT_USER_DATES.corte)
      setUserRangeApplied({ ...DEFAULT_USER_DATES })
      setAttrDraft({ campana: '', origen: '', medio: '' })
      setAttrApplied({ campana: '', origen: '', medio: '' })
    } else if (subTab === 'codigos') {
      setCodeDraft(EMPTY_ORG_FILTER)
      setCodeApplied(EMPTY_ORG_FILTER)
    } else if (subTab === 'estaciones') {
      setStationDraft(emptyStationFilter)
      setStationApplied(emptyStationFilter)
    } else {
      setAreaDraft(EMPTY_ORG_FILTER)
      setAreaApplied(EMPTY_ORG_FILTER)
    }
    setFilterModalOpen(false)
  }

  // Cálculos Dashboard
  const dashPoints = filterPromoPoints(campana.promoSeries, dashApplied)
  const totalUsuariosDash = dashPoints.reduce((a, b) => a + b.usuariosActual, 0)
  const totalCanjesDash = dashPoints.reduce((a, b) => a + b.canjesActual, 0)
  const totalEntregadosDash = Math.max(
    1,
    dashPoints.reduce((a, b) => a + b.codigosEntregados, 0),
  )
  const ratioFilters =
    campana.promoSeries.length > 0 ? dashPoints.length / campana.promoSeries.length : 0
  const edsConCanjes = Math.round(
    Math.max(campana.edsConCanjesBase, campana.estacionesInscritasIds.length) * ratioFilters,
  )
  const pctCanjeados = Math.round((totalCanjesDash / totalEntregadosDash) * 100)
  const monthDashPoints = buildMonthComparisonPoints(dashPoints, ratioFilters)

  // Cálculos Usuarios
  const userPoints = campana.promoSeries.filter(
    (p) => p.fecha >= userRangeApplied.inicio && p.fecha <= userRangeApplied.fin,
  )
  const uNuevos = userPoints.reduce((a, b) => a + b.nuevosUsuarios, 0)
  const uRecurrentes = userPoints.reduce((a, b) => a + b.antiguosUsuarios, 0)
  const uTotal = uNuevos + uRecurrentes
  const uSinCodigos = userPoints.reduce((a, b) => a + b.usuariosSinCodigos, 0)

  const filteredAttributions = campana.atribuciones.filter((row) => {
    if (attrApplied.campana && row.campanaWave !== attrApplied.campana) return false
    if (attrApplied.origen && row.origen !== attrApplied.origen) return false
    if (attrApplied.medio && row.medio !== attrApplied.medio) return false
    return true
  })

  // Cálculos Códigos
  const codePoints = filterPromoPoints(campana.promoSeries, codeApplied)
  const codEntregados = codePoints.reduce((a, b) => a + b.codigosEntregados, 0)
  const codCanjeados = codePoints.reduce((a, b) => a + b.canjesActual, 0)
  const codSinCanjear = Math.max(0, codEntregados - codCanjeados)
  const picoDiario = codePoints.reduce((max, p) => Math.max(max, p.canjesActual), 0)
  const usuariosCod = Math.max(
    1,
    codePoints.reduce((a, b) => a + b.usuariosActual, 0),
  )
  const codigosPorPersona =
    codePoints.length === 0 ? '0.0' : (codCanjeados / usuariosCod).toFixed(1)

  const filteredTopUsers = campana.topUsuarios.filter((u) => {
    if (codeApplied.area && u.area !== codeApplied.area) return false
    if (codeApplied.grupo && u.grupoEstaciones !== codeApplied.grupo) return false
    if (codeApplied.rsId && u.razonSocialId !== codeApplied.rsId) return false
    if (codeApplied.tmLider && u.tm !== codeApplied.tmLider) return false
    if (codeApplied.origen && u.origen !== codeApplied.origen) return false
    if (codeApplied.medio && u.medio !== codeApplied.medio) return false
    return true
  })
  const avgTop =
    filteredTopUsers.length > 0
      ? filteredTopUsers.reduce((a, b) => a + b.codigos, 0) / filteredTopUsers.length
      : 0
  const usuariosSobrePromedio = filteredTopUsers.filter((u) => u.codigos > avgTop).length

  let accCanjes = 0
  const canjesAcumulados = codePoints.map((p) => {
    accCanjes += p.canjesActual
    return accCanjes
  })
  let accEntregas = 0
  const entregasAcumuladas = codePoints.map((p) => {
    accEntregas += p.codigosEntregados
    return accEntregas
  })

  // Datos y métricas del apartado Estaciones
  const allStationRows = operadoresStore.estaciones
    .filter((eds) => eds.estado !== 'eliminado')
    .map((eds, idx) => {
      const rs = operadoresStore.razonesSociales.find((r) => r.id === eds.razonSocialId)
      const hasCanje = eds.estado === 'activo' && (campana.estacionesInscritasIds.includes(eds.id) || idx % 2 === 0)
      const cuponesRegistrados = hasCanje ? 42 + ((idx * 37) % 190) : 0
      const grupo = GRUPOS_ESTACIONES_CATALOG[idx % GRUPOS_ESTACIONES_CATALOG.length]
      const origen = ORIGENES_PROMO_CATALOG[idx % ORIGENES_PROMO_CATALOG.length]
      const medio = MEDIOS_PROMO_CATALOG[idx % MEDIOS_PROMO_CATALOG.length]
      const campanaLabel = idx % 2 === 0 ? campana.nombre : 'Ola General 2026'
      return {
        id: eds.id,
        pbl: eds.pbl,
        nombre: eds.nombre,
        ciudad: eds.ciudad,
        area: eds.area,
        tm: eds.gestorCampana,
        tmLider: eds.tmLider,
        razonSocialId: eds.razonSocialId,
        razonSocial: rs?.nombre ?? 'Sin Razón Social',
        grupo,
        campana: campanaLabel,
        origen,
        medio,
        hasCanje,
        cuponesRegistrados,
      }
    })

  const filteredStationRows = allStationRows.filter((row) => {
    if (
      stationApplied.pbl &&
      !row.pbl.toLowerCase().includes(stationApplied.pbl.toLowerCase()) &&
      !row.nombre.toLowerCase().includes(stationApplied.pbl.toLowerCase())
    ) {
      return false
    }
    if (stationApplied.grupo && row.grupo !== stationApplied.grupo) return false
    if (stationApplied.razonSocialId && row.razonSocialId !== stationApplied.razonSocialId) return false
    if (stationApplied.tmLider && row.tmLider !== stationApplied.tmLider) return false
    if (stationApplied.area && row.area !== stationApplied.area) return false
    if (stationApplied.campana && row.campana !== stationApplied.campana) return false
    if (stationApplied.origen && row.origen !== stationApplied.origen) return false
    if (stationApplied.medio && row.medio !== stationApplied.medio) return false
    return true
  })

  const totalStationsCount = filteredStationRows.length
  const stationsWithCanjeCount = filteredStationRows.filter((r) => r.hasCanje).length
  const stationsWithCanjePct =
    totalStationsCount > 0 ? Math.round((stationsWithCanjeCount / totalStationsCount) * 100) : 0
  const totalCuponesEstaciones = filteredStationRows.reduce((acc, r) => acc + r.cuponesRegistrados, 0)
  const totalEntregadosRef = Math.max(1, totalCuponesEstaciones, campana.metaCodigos)
  const cuponesEstacionesPct =
    totalCuponesEstaciones > 0
      ? Math.min(100, Math.round((totalCuponesEstaciones / totalEntregadosRef) * 100))
      : 0

  // Datos y métricas del apartado Áreas
  const areaFilteredStations = allStationRows.filter((row) => {
    if (areaApplied.area && row.area !== areaApplied.area) return false
    if (areaApplied.grupo && row.grupo !== areaApplied.grupo) return false
    if (areaApplied.rsId && row.razonSocialId !== areaApplied.rsId) return false
    if (areaApplied.tmLider && row.tmLider !== areaApplied.tmLider) return false
    if (areaApplied.campanaWave && row.campana !== areaApplied.campanaWave) return false
    if (areaApplied.origen && row.origen !== areaApplied.origen) return false
    if (areaApplied.medio && row.medio !== areaApplied.medio) return false
    return true
  })

  const areaInscribedStations = areaFilteredStations.filter((row) =>
    campana.estacionesInscritasIds.includes(row.id),
  )
  const areasEdsInscritasCount = areaInscribedStations.length
  const areasEdsInscritasPct =
    areaFilteredStations.length > 0
      ? Math.round((areasEdsInscritasCount / areaFilteredStations.length) * 100)
      : 0

  const areaPromoPoints = filterPromoPoints(campana.promoSeries, areaApplied)
  const areasCuponesEntregadosBase = areaPromoPoints.reduce((acc, p) => acc + p.codigosEntregados, 0)
  const areasCuponesCanjeadosBase = areaPromoPoints.reduce((acc, p) => acc + p.canjesActual, 0)

  // Agrupación por TM Líder (Lista 1: TM Líder + EDS, Lista 2: Cupones por TM Líder ordenada desc por canjeados)
  const tmCatalogList = Array.from(
    new Set([
      ...TM_LIDERES_CATALOG,
      ...allStationRows.map((r) => r.tmLider),
    ]),
  ).filter((tm) => !areaApplied.tmLider || tm === areaApplied.tmLider)

  const tmLiderEdsRows: AreaTmEdsRow[] = tmCatalogList
    .map((tm) => {
      const edsForTm = areaInscribedStations.filter((r) => r.tmLider === tm).length
      return { tmLider: tm, edsCount: edsForTm }
    })
    .filter((row) => row.edsCount > 0 || !countOrgFilters(areaApplied))

  const totalTmLiderCount = tmLiderEdsRows.length
  const totalEdsInTmList = tmLiderEdsRows.reduce((acc, r) => acc + r.edsCount, 0)

  const tmLiderCouponsRows: AreaTmCouponsRow[] = sortTmCouponsDesc(
    tmLiderEdsRows.map((tmRow, idx) => {
      const ptsForTm = areaPromoPoints.filter((p) => p.tmLider === tmRow.tmLider)
      const stationCouponsFallback = areaFilteredStations
        .filter((s) => s.tmLider === tmRow.tmLider)
        .reduce((acc, s) => acc + s.cuponesRegistrados, 0)
      const entregados =
        ptsForTm.length > 0
          ? ptsForTm.reduce((acc, p) => acc + p.codigosEntregados, 0)
          : stationCouponsFallback > 0
            ? Math.round(stationCouponsFallback * 1.28)
            : 320 + idx * 110
      const canjeados =
        ptsForTm.length > 0
          ? ptsForTm.reduce((acc, p) => acc + p.canjesActual, 0)
          : stationCouponsFallback > 0
            ? stationCouponsFallback
            : Math.round(entregados * 0.74)
      const safeEntregados = Math.max(canjeados, entregados)
      const pct = safeEntregados > 0 ? Math.round((canjeados / safeEntregados) * 100) : 0
      return {
        tmLider: tmRow.tmLider,
        codigosCanjeados: canjeados,
        codigosEntregados: safeEntregados,
        completacionPct: pct,
      }
    }),
  )

  const areasCuponesRegistroCount =
    areasCuponesCanjeadosBase > 0
      ? areasCuponesCanjeadosBase
      : tmLiderCouponsRows.reduce((acc, r) => acc + r.codigosCanjeados, 0)
  const areasCuponesMetaRef =
    areasCuponesEntregadosBase > 0
      ? areasCuponesEntregadosBase
      : Math.max(1, tmLiderCouponsRows.reduce((acc, r) => acc + r.codigosEntregados, 0))
  const areasCuponesRegistroPct =
    areasCuponesMetaRef > 0
      ? Math.min(100, Math.round((areasCuponesRegistroCount / areasCuponesMetaRef) * 100))
      : 0

  const navPills: { id: PromoTab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'usuarios', label: 'Usuarios' },
    { id: 'codigos', label: 'Códigos' },
    { id: 'estaciones', label: 'Estaciones' },
    { id: 'areas', label: 'Áreas' },
  ]

  const modalTitle =
    subTab === 'dashboard'
      ? 'Filtros · Dashboard Promociones'
      : subTab === 'usuarios'
        ? 'Filtros · Usuarios Promociones'
        : subTab === 'codigos'
          ? 'Filtros · Códigos Promociones'
          : subTab === 'estaciones'
            ? 'Filtros · Estaciones Promociones'
            : 'Filtros · Áreas Promociones'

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
          {/* Barra superior del contenedor: Tabs segmentadas a la izquierda + Botón Filtros a la derecha */}
          <Flex justify="space-between" align="center" gap="12px" flexWrap="wrap">
            <HStack
              bg="#F4F4F5"
              p="4px"
              borderRadius="full"
              gap="2px"
              display="inline-flex"
            >
              {navPills.map((pill) => {
                const active = subTab === pill.id
                return (
                  <Button
                    key={pill.id}
                    size="xs"
                    h="34px"
                    px="18px"
                    borderRadius="full"
                    variant="plain"
                    bg={active ? UI_TOKENS.darkPill : 'transparent'}
                    color={active ? 'white' : UI_TOKENS.textMuted}
                    fontWeight={active ? '600' : '500'}
                    fontSize="13px"
                    _hover={{
                      bg: active ? UI_TOKENS.darkPillHover : 'transparent',
                      color: active ? 'white' : UI_TOKENS.textPrimary,
                    }}
                    onClick={() => setSubTab(pill.id)}
                  >
                    {pill.label}
                  </Button>
                )
              })}
            </HStack>

            <HStack gap="8px" align="center" flexWrap="wrap">
              {activeTabFilterCount > 0 && (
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
                  onClick={clearModalFilters}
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
                onClick={openFiltersForCurrentTab}
              >
                <FunnelIcon />
                <Text as="span">Filtros</Text>
                {activeTabFilterCount > 0 && (
                  <Badge
                    borderRadius="full"
                    px="6px"
                    h="18px"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="10px"
                    fontWeight="700"
                  >
                    {activeTabFilterCount}
                  </Badge>
                )}
              </Button>
            </HStack>
          </Flex>

          {/* 1. DASHBOARD PROMOCIONES */}
          {subTab === 'dashboard' && (
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="18px">
                <MetricKpiCard highlighted label="EDS con canjes" value={edsConCanjes} />
                <MetricKpiCard flat label="Usuarios registrados" value={totalUsuariosDash} />
                <MetricKpiCard flat label="Cupones canjeados" value={totalCanjesDash} />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, lg: 3 }} gap="16px">
                <SemiGaugeCard
                  title="Porcentaje de canjeados"
                  percent={dashPoints.length === 0 ? 0 : pctCanjeados}
                  subtitle={`${totalCanjesDash.toLocaleString('en-US')} de ${
                    dashPoints.length === 0 ? 0 : totalEntregadosDash.toLocaleString('en-US')
                  } emitidos`}
                />
                <SemiGaugeCard
                  title="EDS activas"
                  percent={dashPoints.length === 0 ? 0 : campana.edsActivasRatio}
                  subtitle="Cobertura operativa con redención activa"
                  color={UI_TOKENS.brandBlue}
                />
                <DonutMethodsCard points={dashPoints} />
              </SimpleGrid>

              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="14px" gap={3} flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Comparativo diario vs. año anterior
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
                        `comparativo-promocional-${campana.id}.csv`,
                        ['Fecha', 'Usuarios 2026', 'Usuarios 2025', 'Canjes 2026', 'Canjes 2025'],
                        monthDashPoints.map((p) => [
                          p.fecha,
                          p.usuariosActual,
                          p.usuariosAnterior,
                          p.canjesActual,
                          p.canjesAnterior,
                        ]),
                      )
                      toaster.create({ title: 'Archivo Excel (CSV) descargado', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                <Stack gap="16px">
                  <DualYoYBarCard
                    title="Usuarios diarios vs. año anterior"
                    items={monthDashPoints.map((p) => ({
                      label: p.label,
                      fullDateLabel: p.fullDateLabel,
                      current: p.usuariosActual,
                      previous: p.usuariosAnterior,
                    }))}
                  />
                  <DualYoYBarCard
                    title="Canjes diarios vs. año anterior"
                    items={monthDashPoints.map((p) => ({
                      label: p.label,
                      fullDateLabel: p.fullDateLabel,
                      current: p.canjesActual,
                      previous: p.canjesAnterior,
                    }))}
                  />
                </Stack>
              </Box>
            </Stack>
          )}

          {/* 2. USUARIOS PROMOCIONES */}
          {subTab === 'usuarios' && (
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="16px">
                <MetricKpiCard highlighted label="Total de Usuarios" value={uTotal} />
                <MetricKpiCard flat label="Nuevos usuarios" value={uNuevos} />
                <MetricKpiCard flat label="Usuarios recurrentes" value={uRecurrentes} />
                <MetricKpiCard flat label="Usuarios sin códigos" value={uSinCodigos} />
              </SimpleGrid>

              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="14px" gap={3} flexWrap="wrap">
                  <Box>
                    <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Origen de usuarios registrados
                    </Text>
                    <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                      Registros diarios por canal de origen · Corte: {userRangeApplied.corte}
                    </Text>
                  </Box>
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
                        `registros-por-origen-${campana.id}.csv`,
                        ['Fecha', 'Origen', 'Medio', 'Nuevos Usuarios', 'Usuarios Recurrentes', 'Total'],
                        userPoints.map((p) => [
                          p.fecha,
                          p.origen,
                          p.medio,
                          p.nuevosUsuarios,
                          p.antiguosUsuarios,
                          p.usuariosActual,
                        ]),
                      )
                      toaster.create({ title: 'Reporte de orígenes exportado', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap="12px">
                  {ORIGENES_PROMO_CATALOG.map((orig) => {
                    const count = userPoints
                      .filter((p) => p.origen === orig)
                      .reduce((a, b) => a + b.usuariosActual, 0)
                    const pct = uTotal > 0 ? Math.round((count / uTotal) * 100) : 0
                    return (
                      <Box key={orig} p="14px" borderRadius="12px" bg={UI_TOKENS.subCardBg}>
                        <Flex justify="space-between" align="center" mb="6px">
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor}>
                            {orig}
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
                        <Text fontSize="22px" fontWeight="700" color={UI_TOKENS.headingColor} mb="8px">
                          {count.toLocaleString('en-US')}
                        </Text>
                        <Box h="6px" w="full" bg="#E4E4E7" borderRadius="full" overflow="hidden">
                          <Box h="full" w={`${pct}%`} bg={UI_TOKENS.brandOrange} borderRadius="full" />
                        </Box>
                      </Box>
                    )
                  })}
                </SimpleGrid>
              </Box>

              <Box {...INNER_CARD_BOX}>
                <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor} mb="14px">
                  Lista de atribuciones
                </Text>

                <Table.ScrollArea>
                  <Table.Root size="sm">
                    <Table.Header>
                      <Table.Row bg="transparent">
                        {['Canal', 'Registros', 'Con canje', 'Canjes', 'Canjes / usuario', 'Activación (%)'].map(
                          (col, i, arr) => (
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
                          ),
                        )}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {filteredAttributions.map((r) => {
                        const ratio = r.conCanje > 0 ? (r.canjes / r.conCanje).toFixed(1) : '0.0'
                        const act = r.registros > 0 ? Math.round((r.conCanje / r.registros) * 100) : 0
                        return (
                          <Table.Row key={r.id} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                              {r.canal}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary} style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {r.registros.toLocaleString('es-CO')}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary} style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {r.conCanje.toLocaleString('es-CO')}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary} style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {r.canjes.toLocaleString('es-CO')}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary} style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {ratio}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px">
                              <Badge
                                borderRadius="4px"
                                px="8px"
                                h="20px"
                                display="inline-flex"
                                alignItems="center"
                                bg={UI_TOKENS.successBg}
                                color={UI_TOKENS.successText}
                                fontSize="11px"
                                fontWeight="500"
                                textTransform="none"
                              >
                                {act}%
                              </Badge>
                            </Table.Cell>
                          </Table.Row>
                        )
                      })}
                    </Table.Body>
                  </Table.Root>
                </Table.ScrollArea>
              </Box>
            </Stack>
          )}

          {/* 3. CÓDIGOS PROMOCIONES */}
          {subTab === 'codigos' && (
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="16px">
                <MetricKpiCard highlighted label="Códigos entregados" value={codEntregados} />
                <MetricKpiCard flat label="Códigos canjeados" value={codCanjeados} />
                <MetricKpiCard flat label="Códigos sin canjear" value={codSinCanjear} />
                <MetricKpiCard flat label="Pico diario de códigos" value={picoDiario} />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, lg: 3 }} gap="16px">
                <SvgSeriesCard
                  title="Canjes por día"
                  subtitle="Evolución diaria"
                  labels={codePoints.map((p) => p.label)}
                  values={codePoints.map((p) => p.canjesActual)}
                  areaFill
                />
                <SvgSeriesCard
                  title="Canjes acumulados"
                  subtitle="Curva acumulada real"
                  labels={codePoints.map((p) => p.label)}
                  values={canjesAcumulados}
                  color={UI_TOKENS.brandBlue}
                />
                <SvgSeriesCard
                  title="Canjes vs. entregas acumuladas"
                  subtitle="Línea punteada: entregas"
                  labels={codePoints.map((p) => p.label)}
                  values={canjesAcumulados}
                  secondaryValues={entregasAcumuladas}
                  color="#16A34A"
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="16px">
                <MetricKpiCard label="Intensidad · Códigos por persona" value={codigosPorPersona} />
                <MetricKpiCard
                  label="Intensidad · Usuarios sobre el promedio"
                  value={usuariosSobrePromedio}
                />
              </SimpleGrid>

              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="12px" gap={3} flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Usuarios Top (Usuarios con más canjes)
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
                        `usuarios-top-codigos-${campana.id}.csv`,
                        ['Posición (#)', 'Nombre', 'Documento', 'EDS asociada', 'TM', 'Códigos'],
                        filteredTopUsers.map((u, idx) => [
                          idx + 1,
                          u.nombre,
                          u.documento,
                          u.edsAsociada,
                          u.tm,
                          u.codigos,
                        ]),
                      )
                      toaster.create({ title: 'Ranking exportado a Excel (CSV)', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                <Table.ScrollArea>
                  <Table.Root size="sm">
                    <Table.Header>
                      <Table.Row bg="transparent">
                        {['Posición (#)', 'Nombre', 'Documento', 'EDS asociada', 'TM', 'Códigos'].map(
                          (col, i, arr) => (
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
                          ),
                        )}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {filteredTopUsers.map((u, idx) => (
                        <Table.Row key={u.id} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} style={{ fontVariantNumeric: 'tabular-nums' }}>
                            #{idx + 1}
                          </Table.Cell>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                            {u.nombre}
                          </Table.Cell>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textMuted} style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {u.documento}
                          </Table.Cell>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                            {u.edsAsociada}
                          </Table.Cell>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                            {u.tm}
                          </Table.Cell>
                          <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {u.codigos.toLocaleString('es-CO')}
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </Table.ScrollArea>
              </Box>
            </Stack>
          )}
          {/* 4. ESTACIONES PROMOCIONES */}
          {subTab === 'estaciones' && (
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="18px">
                <KpiCardWithPctIndicator
                  highlighted
                  label="Estaciones con canjes"
                  value={stationsWithCanjeCount.toLocaleString('es-CO')}
                  percent={stationsWithCanjePct}
                />
                <KpiCardWithPctIndicator
                  flat
                  label="Cupones registrados"
                  value={totalCuponesEstaciones.toLocaleString('es-CO')}
                  percent={cuponesEstacionesPct}
                />
              </SimpleGrid>

              <Box {...INNER_CARD_BOX}>
                <Flex justify="space-between" align="center" mb="14px" gap={3} flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Lista de estaciones ({filteredStationRows.length})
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
                        `estaciones-promocional-${campana.id}.csv`,
                        ['PBL', 'Nombre', 'Ciudad', 'Área', 'TM', 'TM Líder', 'Razón Social', 'Cupones'],
                        filteredStationRows.map((r) => [
                          r.pbl,
                          r.nombre,
                          r.ciudad,
                          r.area,
                          r.tm,
                          r.tmLider,
                          r.razonSocial,
                          r.cuponesRegistrados,
                        ]),
                      )
                      toaster.create({ title: 'Lista de estaciones exportada', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                {filteredStationRows.length === 0 ? (
                  <Text py={8} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                    No hay estaciones que coincidan con los filtros seleccionados.
                  </Text>
                ) : (
                  <Table.ScrollArea>
                    <Table.Root size="sm">
                      <Table.Header>
                        <Table.Row bg="transparent">
                          {['PBL', 'Nombre', 'Ciudad', 'Área', 'TM', 'TM Líder', 'Razón Social'].map(
                            (col, i, arr) => (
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
                            ),
                          )}
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {filteredStationRows.map((row) => (
                          <Table.Row key={row.id} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.headingColor}>
                              {row.pbl}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                              {row.nombre}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                              {row.ciudad}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                              {row.area}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                              {row.tm}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                              {row.tmLider}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" color={UI_TOKENS.textPrimary}>
                              {row.razonSocial}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Table.ScrollArea>
                )}
              </Box>
            </Stack>
          )}

          {/* 5. ÁREAS PROMOCIONES */}
          {subTab === 'areas' && (
            <Stack gap="18px">
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="18px">
                <KpiCardWithPctIndicator
                  highlighted
                  label="EDS inscritas"
                  value={areasEdsInscritasCount.toLocaleString('es-CO')}
                  percent={areasEdsInscritasPct}
                />
                <KpiCardWithPctIndicator
                  flat
                  label="Cupones de registro"
                  value={areasCuponesRegistroCount.toLocaleString('es-CO')}
                  percent={areasCuponesRegistroPct}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, lg: 2 }} gap="18px" alignItems="start">
              {/* Lista 1: TM Líder y EDS con fila final de suma */}
              <Box {...INNER_CARD_BOX} minW={0}>
                <Flex justify="space-between" align="center" mb="14px" gap={3} flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Lista de TM Líder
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
                        `areas-tm-lider-eds-${campana.id}.csv`,
                        ['TM Líder', 'EDS'],
                        [
                          ...tmLiderEdsRows.map((r) => [r.tmLider, r.edsCount]),
                          [`Total (${totalTmLiderCount} TM Líder)`, totalEdsInTmList],
                        ],
                      )
                      toaster.create({ title: 'Lista de TM Líder exportada', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                {tmLiderEdsRows.length === 0 ? (
                  <Text py={8} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                    No hay registros de TM Líder para los filtros seleccionados.
                  </Text>
                ) : (
                  <Table.ScrollArea>
                    <Table.Root size="sm">
                      <Table.Header>
                        <Table.Row bg="transparent">
                          <Table.ColumnHeader
                            h="44px"
                            py="0"
                            px="14px"
                            bg="#F4F4F5"
                            borderBottom="none"
                            borderLeftRadius="8px"
                            fontSize="12px"
                            fontWeight="500"
                            color={UI_TOKENS.headingColor}
                          >
                            TM Líder
                          </Table.ColumnHeader>
                          <Table.ColumnHeader
                            h="44px"
                            py="0"
                            px="14px"
                            bg="#F4F4F5"
                            borderBottom="none"
                            borderRightRadius="8px"
                            fontSize="12px"
                            fontWeight="500"
                            color={UI_TOKENS.headingColor}
                            textAlign="right"
                          >
                            EDS
                          </Table.ColumnHeader>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {tmLiderEdsRows.map((row) => (
                          <Table.Row key={row.tmLider} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                              {row.tmLider}
                            </Table.Cell>
                            <Table.Cell
                              py="8px"
                              px="14px"
                              borderBottom="none"
                              fontSize="13px"
                              fontWeight="500"
                              color={UI_TOKENS.textPrimary}
                              textAlign="right"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {row.edsCount.toLocaleString('es-CO')}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                        <Table.Row h="44px" bg="transparent">
                          <Table.Cell
                            py="8px"
                            px="14px"
                            bg="#F4F4F5"
                            borderBottom="none"
                            borderLeftRadius="8px"
                            fontSize="13px"
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                          >
                            Total ({totalTmLiderCount.toLocaleString('es-CO')} TM Líder)
                          </Table.Cell>
                          <Table.Cell
                            py="8px"
                            px="14px"
                            bg="#F4F4F5"
                            borderBottom="none"
                            borderRightRadius="8px"
                            fontSize="13px"
                            fontWeight="700"
                            color={UI_TOKENS.headingColor}
                            textAlign="right"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {totalEdsInTmList.toLocaleString('es-CO')}
                          </Table.Cell>
                        </Table.Row>
                      </Table.Body>
                    </Table.Root>
                  </Table.ScrollArea>
                )}
              </Box>

              {/* Lista 2: Cupones por TM Líder ordenada de mayor a menor según Códigos canjeados */}
              <Box {...INNER_CARD_BOX} minW={0}>
                <Flex justify="space-between" align="center" mb="14px" gap={3} flexWrap="wrap">
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Cupones por TM Líder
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
                        `areas-cupones-tm-lider-${campana.id}.csv`,
                        ['TM Líder', 'Códigos canjeados', 'Códigos entregados', 'Porcentaje de completación'],
                        tmLiderCouponsRows.map((r) => [
                          r.tmLider,
                          r.codigosCanjeados,
                          r.codigosEntregados,
                          `${r.completacionPct}%`,
                        ]),
                      )
                      toaster.create({ title: 'Cupones por TM Líder exportados', type: 'success' })
                    }}
                  >
                    <LuDownload size={13} />
                    Exportar
                  </Button>
                </Flex>

                {tmLiderCouponsRows.length === 0 ? (
                  <Text py={8} textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                    No hay cupones registrados para los filtros seleccionados.
                  </Text>
                ) : (
                  <Table.ScrollArea>
                    <Table.Root size="sm">
                      <Table.Header>
                        <Table.Row bg="transparent">
                          {[
                            { label: 'TM Líder', align: 'left' as const },
                            { label: 'Códigos canjeados ↓', align: 'right' as const },
                            { label: 'Códigos entregados', align: 'right' as const },
                            { label: 'Porcentaje de completación', align: 'right' as const },
                          ].map((col, i, arr) => (
                            <Table.ColumnHeader
                              key={col.label}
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
                              textAlign={col.align}
                            >
                              {col.label}
                            </Table.ColumnHeader>
                          ))}
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {tmLiderCouponsRows.map((row) => (
                          <Table.Row key={row.tmLider} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell py="8px" px="14px" borderBottom="none" fontSize="13px" fontWeight="500" color={UI_TOKENS.textPrimary}>
                              {row.tmLider}
                            </Table.Cell>
                            <Table.Cell
                              py="8px"
                              px="14px"
                              borderBottom="none"
                              fontSize="13px"
                              fontWeight="600"
                              color={UI_TOKENS.headingColor}
                              textAlign="right"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {row.codigosCanjeados.toLocaleString('es-CO')}
                            </Table.Cell>
                            <Table.Cell
                              py="8px"
                              px="14px"
                              borderBottom="none"
                              fontSize="13px"
                              color={UI_TOKENS.textPrimary}
                              textAlign="right"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {row.codigosEntregados.toLocaleString('es-CO')}
                            </Table.Cell>
                            <Table.Cell py="8px" px="14px" borderBottom="none" textAlign="right">
                              <Badge
                                borderRadius="4px"
                                px="8px"
                                h="20px"
                                display="inline-flex"
                                alignItems="center"
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                fontSize="11px"
                                fontWeight="600"
                                textTransform="none"
                                style={{ fontVariantNumeric: 'tabular-nums' }}
                              >
                                {row.completacionPct}%
                              </Badge>
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Table.ScrollArea>
                )}
              </Box>
              </SimpleGrid>
            </Stack>
          )}

        </Stack>
      </Box>

      {/* MODAL DE FILTROS CONTEXTUAL A CADA SECCIÓN (Dashboard / Usuarios / Códigos) */}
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
              maxW="620px"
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
                  {modalTitle}
                </Dialog.Title>
              </Flex>

              <Dialog.Body p="0" flex="1" minH="0" overflowY="auto">
                <Box
                  bg="white"
                  borderRadius="20px"
                  p="20px"
                  boxShadow="0 2px 12px rgba(24, 24, 27, 0.03)"
                >
                  {subTab === 'dashboard' && (
                    <OrgFilterFieldsGrid
                      draft={dashDraft}
                      onChange={setDashDraft}
                      operadoresStore={operadoresStore}
                      campanaNombre={campana.nombre}
                    />
                  )}

                  {subTab === 'usuarios' && (
                    <Stack gap="18px">
                      <Box>
                        <Text
                          fontSize="14px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="12px"
                        >
                          Rango de fechas y corte
                        </Text>
                        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                          <Box>
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Fecha inicial
                            </Text>
                            <Input
                              {...MODAL_INPUT_PROPS}
                              type="date"
                              value={fechaInicioDraft}
                              onChange={(e) => setFechaInicioDraft(e.target.value)}
                            />
                          </Box>
                          <Box>
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Fecha final
                            </Text>
                            <Input
                              {...MODAL_INPUT_PROPS}
                              type="date"
                              value={fechaFinDraft}
                              onChange={(e) => setFechaFinDraft(e.target.value)}
                            />
                          </Box>
                          <Box gridColumn="1 / -1">
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Fecha y hora de corte
                            </Text>
                            <Input
                              {...MODAL_INPUT_PROPS}
                              value={corteDraft}
                              onChange={(e) => setCorteDraft(e.target.value)}
                            />
                          </Box>
                        </SimpleGrid>
                      </Box>

                      <Box pt="14px" borderTop="1px solid" borderColor={UI_TOKENS.rowBorder}>
                        <Text
                          fontSize="14px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="12px"
                        >
                          Filtros · Atribución
                        </Text>
                        <SimpleGrid columns={{ base: 1, sm: 3 }} gap="12px">
                          <Box>
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Campaña
                            </Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...MODAL_SELECT_PROPS}
                                value={attrDraft.campana}
                                onChange={(e) =>
                                  setAttrDraft({ ...attrDraft, campana: e.target.value })
                                }
                              >
                                <option value="">Todas las olas</option>
                                <option value="Ola Principal Q4">Ola Principal Q4</option>
                                <option value="Bonus Fin de Semana">Bonus Fin de Semana</option>
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>

                          <Box>
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Origen
                            </Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...MODAL_SELECT_PROPS}
                                value={attrDraft.origen}
                                onChange={(e) =>
                                  setAttrDraft({ ...attrDraft, origen: e.target.value })
                                }
                              >
                                <option value="">Todos</option>
                                {ORIGENES_PROMO_CATALOG.map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>

                          <Box>
                            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                              Medio
                            </Text>
                            <NativeSelect.Root>
                              <NativeSelect.Field
                                {...MODAL_SELECT_PROPS}
                                value={attrDraft.medio}
                                onChange={(e) =>
                                  setAttrDraft({ ...attrDraft, medio: e.target.value })
                                }
                              >
                                <option value="">Todos</option>
                                {MEDIOS_PROMO_CATALOG.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </NativeSelect.Field>
                              <NativeSelect.Indicator />
                            </NativeSelect.Root>
                          </Box>
                        </SimpleGrid>
                      </Box>
                    </Stack>
                  )}

                  {subTab === 'codigos' && (
                    <OrgFilterFieldsGrid
                      draft={codeDraft}
                      onChange={setCodeDraft}
                      operadoresStore={operadoresStore}
                      campanaNombre={campana.nombre}
                    />
                  )}

                  {subTab === 'areas' && (
                    <OrgFilterFieldsGrid
                      draft={areaDraft}
                      onChange={setAreaDraft}
                      operadoresStore={operadoresStore}
                      campanaNombre={campana.nombre}
                    />
                  )}

                  {subTab === 'estaciones' && (
                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        PBL
                      </Text>
                      <Input
                        {...MODAL_INPUT_PROPS}
                        placeholder="Ej. PBL 10201 o nombre"
                        value={stationDraft.pbl}
                        onChange={(e) => setStationDraft({ ...stationDraft, pbl: e.target.value })}
                      />
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Grupo
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.grupo}
                          onChange={(e) => setStationDraft({ ...stationDraft, grupo: e.target.value })}
                        >
                          <option value="">Todos los grupos</option>
                          {GRUPOS_ESTACIONES_CATALOG.map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Razón Social
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.razonSocialId}
                          onChange={(e) => setStationDraft({ ...stationDraft, razonSocialId: e.target.value })}
                        >
                          <option value="">Todas las razones sociales</option>
                          {operadoresStore.razonesSociales
                            .filter((r) => r.estado !== 'eliminado')
                            .map((r) => (
                              <option key={r.id} value={r.id}>{r.nombre}</option>
                            ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        TM Líder
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.tmLider}
                          onChange={(e) => setStationDraft({ ...stationDraft, tmLider: e.target.value })}
                        >
                          <option value="">Todos los TM Líder</option>
                          {Array.from(new Set(allStationRows.map((r) => r.tmLider))).map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Área
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.area}
                          onChange={(e) => setStationDraft({ ...stationDraft, area: e.target.value })}
                        >
                          <option value="">Todas las áreas</option>
                          {Array.from(new Set(allStationRows.map((r) => r.area))).map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Campaña
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.campana}
                          onChange={(e) => setStationDraft({ ...stationDraft, campana: e.target.value })}
                        >
                          <option value="">Todas las campañas</option>
                          {Array.from(new Set(allStationRows.map((r) => r.campana))).map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Origen
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.origen}
                          onChange={(e) => setStationDraft({ ...stationDraft, origen: e.target.value })}
                        >
                          <option value="">Todos los orígenes</option>
                          {ORIGENES_PROMO_CATALOG.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                    <Box>
                      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="6px">
                        Medio
                      </Text>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          {...MODAL_SELECT_PROPS}
                          value={stationDraft.medio}
                          onChange={(e) => setStationDraft({ ...stationDraft, medio: e.target.value })}
                        >
                          <option value="">Todos los medios</option>
                          {MEDIOS_PROMO_CATALOG.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Box>
                  </SimpleGrid>
                  )}
                </Box>
              </Dialog.Body>

              <Flex justify="space-between" align="center" gap="10px" mt="16px" flexWrap="wrap" flexShrink={0}>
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
                  onClick={clearModalFilters}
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
                    onClick={applyModalFilters}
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
