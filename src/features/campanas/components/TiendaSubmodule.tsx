import { useEffect, useRef, useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Dialog,
  Flex,
  Grid,
  GridItem,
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
  LuChevronLeft,
  LuChevronRight,
  LuDownload,
  LuMinus,
  LuPencil,
  LuPlus,
  LuShieldAlert,
  LuShoppingCart,
  LuStar,
  LuTrash2,
  LuUpload,
  LuX,
} from 'react-icons/lu'
import programaBanner from '../../../assets/programa-afiliado.jpg'
import saboresCardBg from '../../../assets/sabores-colombia-card.svg'
import { toaster } from '../../../components/ui/toaster'
import {
  DEPARTAMENTOS_COLOMBIA,
  UI_TOKENS,
  formatSpanishDate,
  normalizeSearchToken,
} from '../../operadores/domain'
import {
  MetricKpiCard,
  RowActionButtons,
  StatusPill,
  downloadCsv,
} from '../../operadores/components/Primitives'
import {
  ORDER_STATUS_CATALOG,
  ORDER_STATUS_STYLE,
  checkProductDeleteBlock,
  computeOrderTotals,
  formatCop,
  getFeaturedProductImageUrl,
  resolveAutomaticShipping,
  getInitialOrderComments,
  getInitialOrderStatusHistory,
  type CampanaEntity,
  type OrderComment,
  type OrderStatus,
  type OrderStatusHistoryItem,
  type ProductImage,
  type ProductStatus,
  type StoreOrder,
  type StoreOrderItem,
  type StoreProduct,
  type StoreShippingOption,
} from '../domain'

export type TiendaTab =
  | 'dashboard'
  | 'ordenes'
  | 'inventario'
  | 'envios'
  | 'front'
  | 'producto'
  | 'carrito'
  | 'formulario'
  | 'resumen'

const INNER_CARD_BOX = {
  bg: 'white',
  p: '20px',
  borderRadius: '16px',
  border: '1px solid',
  borderColor: '#F4F4F5',
  boxShadow: '0 1px 3px rgba(24, 24, 27, 0.02)',
} as const

const INPUT_PROPS = {
  h: '42px',
  px: '12px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  border: '1px solid',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

const MODAL_SELECT_PROPS = {
  h: '42px',
  fontSize: '13px',
  borderRadius: '8px',
  bg: 'white',
  borderColor: UI_TOKENS.border,
  color: UI_TOKENS.textPrimary,
} as const

const CENTERED_POSITIONER_PROPS = {
  p: '20px',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  overflow: 'hidden',
}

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

function EyeIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EmptyCartIllustration() {
  return (
    <svg width="210" height="175" viewBox="0 0 210 175" fill="none">
      {/* Estelas punteadas de aire */}
      <path
        d="M96 48C86 48 86 35 98 35C108 35 108 24 120 24"
        stroke="#E4E4E7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="2 6"
      />
      <path
        d="M124 54C124 40 146 46 146 31C146 20 132 18 126 22"
        stroke="#E4E4E7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="2 6"
      />
      {/* Hojitas azules flotando */}
      <path
        d="M112 20C118 16 125 18 126 22C121 25 114 24 112 20Z"
        stroke="#1E22AA"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M136 27C140 20 147 16 151 17C150 23 143 28 136 27Z"
        stroke="#1E22AA"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Destellos junto al mango */}
      <line x1="72" y1="24" x2="72" y2="30" stroke="#1E22AA" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="81" y1="28" x2="77" y2="33" stroke="#1E22AA" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="84" y1="38" x2="79" y2="39" stroke="#1E22AA" strokeWidth="2.4" strokeLinecap="round" />

      {/* Mango del carrito */}
      <rect x="40" y="38" width="32" height="7" rx="3.5" fill="#1E22AA" />
      {/* Estructura principal del carrito */}
      <path
        d="M58 45L76 122H144"
        stroke="#1E22AA"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M61 55L156 64L148 112H73"
        stroke="#1E22AA"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <line x1="84" y1="57" x2="91" y2="122" stroke="#1E22AA" strokeWidth="2.2" />

      {/* Barras verticales lavanda internas */}
      <rect x="98" y="69" width="7" height="34" rx="3.5" transform="rotate(-3 98 69)" fill="#C9CBF6" />
      <rect x="119" y="70" width="7" height="33" rx="3.5" transform="rotate(2 119 70)" fill="#C9CBF6" />
      <rect x="139" y="73" width="7" height="29" rx="3.5" transform="rotate(4 139 73)" fill="#C9CBF6" />

      {/* Burbujas decorativas izquierda */}
      <circle cx="62" cy="116" r="3" stroke="#1E22AA" strokeWidth="2" />
      <circle cx="52" cy="126" r="4.2" stroke="#1E22AA" strokeWidth="2" />

      {/* Piso y ruedas */}
      <line x1="44" y1="149" x2="146" y2="149" stroke="#1E22AA" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="73" cy="142" r="6" fill="white" stroke="#1E22AA" strokeWidth="4" />
      <circle cx="92" cy="142" r="6" fill="white" stroke="#1E22AA" strokeWidth="4" />
      <circle cx="127" cy="142" r="6" fill="white" stroke="#1E22AA" strokeWidth="4" />
      <circle cx="145" cy="142" r="6" fill="white" stroke="#1E22AA" strokeWidth="4" />

      {/* Círculo con X naranja */}
      <circle cx="158" cy="112" r="22" fill="white" stroke="#1E22AA" strokeWidth="2.6" />
      <path
        d="M150 104L166 120M166 104L150 120"
        stroke="#FF6900"
        strokeWidth="6.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

function extractProductSubtitle(prod?: StoreProduct): string {
  if (!prod) return 'Caja promocional'
  const match = prod.nombre.match(/\(([^)]+)\)/)
  const base = match ? `Caja ${match[1]}` : prod.sku ? `Caja institucional · ${prod.sku}` : 'Caja x 50 unidades'
  return prod.variantLabel ? `${base} · ${prod.variantLabel}` : base
}

function OrderStatusPill({ estado }: { estado: OrderStatus }) {
  const st = ORDER_STATUS_STYLE[estado]
  return (
    <Badge
      borderRadius="6px"
      px="10px"
      h="22px"
      display="inline-flex"
      alignItems="center"
      bg={st.bg}
      color={st.color}
      fontWeight="500"
      fontSize="11px"
      textTransform="none"
    >
      {estado}
    </Badge>
  )
}

function ProductStatusBadge({ estado }: { estado: ProductStatus }) {
  if (estado === 'borrador') {
    return (
      <Badge
        borderRadius="4px"
        px="8px"
        h="20px"
        display="inline-flex"
        alignItems="center"
        bg="#F4F4F5"
        color="#52525B"
        fontWeight="500"
        fontSize="11px"
        textTransform="none"
      >
        Borrador
      </Badge>
    )
  }
  return <StatusPill estado={estado} />
}

function StoreDualBarCard({
  title,
  items,
  formatTooltip,
}: {
  title: string
  items: { label: string; current: number; previous: number }[]
  formatTooltip?: (v: number) => string
}) {
  const maxVal = Math.max(1, ...items.flatMap((i) => [i.current, i.previous]))
  const fmt = formatTooltip ?? ((v: number) => v.toLocaleString('es-CO'))

  return (
    <Box {...INNER_CARD_BOX}>
      <Flex justify="space-between" align="center" mb="14px" gap={2} flexWrap="wrap">
        <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
          {title}
        </Text>
        <HStack gap="12px" fontSize="11px" color={UI_TOKENS.textMuted}>
          <HStack gap="5px">
            <Box boxSize="7px" borderRadius="2px" bg={UI_TOKENS.brandOrange} />
            <Text>Actual (2026)</Text>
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
        <Flex align="flex-end" justify="space-around" h="152px" gap="10px" pt="12px">
          {items.map((it) => {
            const hCurr = Math.max(8, Math.round((it.current / maxVal) * 112))
            const hPrev = Math.max(8, Math.round((it.previous / maxVal) * 112))
            return (
              <Flex key={it.label} direction="column" align="center" gap="8px">
                <HStack align="flex-end" gap="5px" h="116px">
                  <Box
                    w="10px"
                    h={`${hPrev}px`}
                    bg="#D4D4D8"
                    borderTopRadius="6px"
                    title={`Año anterior: ${fmt(it.previous)}`}
                  />
                  <Box
                    w="10px"
                    h={`${hCurr}px`}
                    bg={UI_TOKENS.brandOrange}
                    borderTopRadius="6px"
                    title={`Actual: ${fmt(it.current)}`}
                  />
                </HStack>
                <Text fontSize="11px" color={UI_TOKENS.textMuted}>
                  {it.label}
                </Text>
              </Flex>
            )
          })}
        </Flex>
      )}
    </Box>
  )
}

function ProductGalleryUploader({
  images,
  featuredId,
  onAddImages,
  onSelectFeatured,
  onRemoveImage,
}: {
  images: ProductImage[]
  featuredId: string
  onAddImages: (newImages: ProductImage[]) => void
  onSelectFeatured: (id: string) => void
  onRemoveImage: (id: string) => void
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleFilesSelected = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = ev.target.files
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        toaster.create({
          title: 'Archivo omitido',
          description: `"${file.name}" no es una imagen válida.`,
          type: 'error',
        })
        return false
      }
      if (file.size > 6 * 1024 * 1024) {
        toaster.create({
          title: 'Imagen muy pesada',
          description: `"${file.name}" supera el límite de 6 MB.`,
          type: 'error',
        })
        return false
      }
      return true
    })

    if (validFiles.length === 0) {
      ev.target.value = ''
      return
    }

    Promise.all(
      validFiles.map(
        (file, idx) =>
          new Promise<ProductImage | null>((resolve) => {
            const reader = new FileReader()
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve({
                  id: `pimg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                  url: reader.result,
                  nombre: file.name,
                })
              } else {
                resolve(null)
              }
            }
            reader.onerror = () => resolve(null)
            reader.readAsDataURL(file)
          }),
      ),
    ).then((loaded) => {
      const clean = loaded.filter((x): x is ProductImage => Boolean(x))
      if (clean.length > 0) {
        onAddImages(clean)
      }
    })

    ev.target.value = ''
  }

  return (
    <Box
      p="14px"
      borderRadius="14px"
      border="1.5px dashed"
      borderColor={images.length > 0 ? UI_TOKENS.brandOrange : '#D4D4D8'}
      bg={images.length > 0 ? UI_TOKENS.brandOrangeSoft : UI_TOKENS.subCardBg}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleFilesSelected}
      />

      <Flex justify="space-between" align="center" gap="10px" mb={images.length > 0 ? '12px' : '0'} flexWrap="wrap">
        <Box minW={0}>
          <Text fontSize="12px" fontWeight="700" color={UI_TOKENS.headingColor}>
            Imágenes del producto ({images.length})
          </Text>
          <Text fontSize="11px" color={UI_TOKENS.textMuted}>
            Sube una o varias imágenes y haz clic en una para marcarla como destacada en el Front Store.
          </Text>
        </Box>

        <Button
          size="xs"
          h="32px"
          px="14px"
          borderRadius="full"
          variant="plain"
          bg="white"
          color={UI_TOKENS.headingColor}
          border="1px solid"
          borderColor={UI_TOKENS.border}
          fontSize="12px"
          fontWeight="600"
          gap="6px"
          flexShrink={0}
          _hover={{ borderColor: UI_TOKENS.brandOrange, color: UI_TOKENS.brandOrange }}
          onClick={() => inputRef.current?.click()}
        >
          <LuUpload size={13} />
          Subir imágenes
        </Button>
      </Flex>

      {images.length > 0 && (
        <SimpleGrid columns={{ base: 2, sm: 3 }} gap="10px">
          {images.map((img) => {
            const isFeatured = img.id === featuredId
            return (
              <Box
                key={img.id}
                position="relative"
                borderRadius="12px"
                overflow="hidden"
                bg="white"
                border="2px solid"
                borderColor={isFeatured ? UI_TOKENS.brandOrange : '#E4E4E7'}
                boxShadow={isFeatured ? '0 4px 12px rgba(255, 105, 0, 0.18)' : 'none'}
                cursor="pointer"
                transition="all 0.15s ease"
                onClick={() => onSelectFeatured(img.id)}
              >
                <Box h="84px" w="full" bg="#FAF4EC">
                  <Image src={img.url} alt={img.nombre} w="full" h="full" objectFit="cover" />
                </Box>

                <IconButton
                  aria-label="Eliminar imagen"
                  size="2xs"
                  boxSize="22px"
                  minW="22px"
                  position="absolute"
                  top="6px"
                  right="6px"
                  borderRadius="full"
                  variant="plain"
                  bg="rgba(24, 24, 27, 0.72)"
                  color="white"
                  _hover={{ bg: UI_TOKENS.errorText }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveImage(img.id)
                  }}
                >
                  <LuX size={11} />
                </IconButton>

                <Flex
                  px="8px"
                  py="5px"
                  align="center"
                  justify="space-between"
                  gap="4px"
                  bg={isFeatured ? UI_TOKENS.brandOrange : 'white'}
                  color={isFeatured ? 'white' : UI_TOKENS.textMuted}
                >
                  <HStack gap="4px" minW={0}>
                    <LuStar size={11} />
                    <Text fontSize="10px" fontWeight="700" truncate>
                      {isFeatured ? 'Destacada · Front' : 'Usar en Front'}
                    </Text>
                  </HStack>
                </Flex>
              </Box>
            )
          })}
        </SimpleGrid>
      )}
    </Box>
  )
}

function StoreModalShell({
  open,
  title,
  onClose,
  primaryLabel,
  onPrimary,
  onClear,
  danger = false,
  maxW = '560px',
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  primaryLabel?: string
  onPrimary?: () => void
  onClear?: () => void
  danger?: boolean
  maxW?: string
  children: React.ReactNode
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.24)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content
            w="full"
            maxW={maxW}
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
                onClick={onClose}
              >
                <LuArrowLeft size={16} />
              </IconButton>
              <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                {title}
              </Dialog.Title>
            </Flex>

            <Dialog.Body p="0" flex="1" minH="0" overflowY="auto">
              <Box bg="white" borderRadius="20px" p="20px" boxShadow="0 2px 12px rgba(24, 24, 27, 0.03)">
                {children}
              </Box>
            </Dialog.Body>

            <Flex
              justify={onClear ? 'space-between' : 'flex-end'}
              align="center"
              gap="10px"
              mt="16px"
              flexWrap="wrap"
              flexShrink={0}
            >
              {onClear && (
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
                  onClick={onClear}
                >
                  Limpiar filtros
                </Button>
              )}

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
                  onClick={onClose}
                >
                  Cancelar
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
                    fontWeight="600"
                    _hover={{ bg: danger ? '#B91C1C' : UI_TOKENS.brandOrangeHover }}
                    onClick={onPrimary}
                  >
                    {primaryLabel}
                  </Button>
                )}
              </HStack>
            </Flex>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

function OrderDetailField({
  label,
  value,
  truncateText = false,
}: {
  label: string
  value: string
  truncateText?: boolean
}) {
  return (
    <Box minW={0}>
      <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="2px">
        {label}
      </Text>
      <Text
        fontSize="13px"
        color={UI_TOKENS.textSubtle}
        lineHeight="1.38"
        truncate={truncateText}
        title={truncateText ? value : undefined}
      >
        {value || '—'}
      </Text>
    </Box>
  )
}

function nowDateAndTime(): { fecha: string; hora: string } {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const yyyy = now.getFullYear()
  let hours = now.getHours()
  const mins = String(now.getMinutes()).padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12 || 12
  return {
    fecha: `${dd}/${mm}/${yyyy}`,
    hora: `${String(hours).padStart(2, '0')}:${mins} ${ampm}`,
  }
}

function OrderDetailModal({
  order,
  productos,
  onClose,
  onSaveOrder,
}: {
  order: StoreOrder
  productos: StoreProduct[]
  onClose: () => void
  onSaveOrder: (updated: StoreOrder) => void
}) {
  const [historyTab, setHistoryTab] = useState<'comentarios' | 'estados'>('comentarios')
  const [comments, setComments] = useState<OrderComment[]>(() => getInitialOrderComments(order))
  const [statusHistory, setStatusHistory] = useState<OrderStatusHistoryItem[]>(() =>
    getInitialOrderStatusHistory(order),
  )
  const [draftStatus, setDraftStatus] = useState<OrderStatus>(order.estado)
  const [addingComment, setAddingComment] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [nextStatusPick, setNextStatusPick] = useState<OrderStatus>(order.estado)
  const [dirty, setDirty] = useState(false)

  const displayCode = order.codigo.startsWith('#') ? order.codigo : `#${order.codigo}`

  const handleCloseSafely = () => {
    if (
      dirty &&
      !window.confirm('Tienes cambios sin guardar en esta orden. ¿Deseas salir y descartarlos?')
    ) {
      return
    }
    onClose()
  }

  const handleAppendComment = () => {
    const clean = commentText.trim()
    if (!clean) return
    const stamp = nowDateAndTime()
    const newEntry: OrderComment = {
      id: `cmt-${Date.now()}`,
      fecha: stamp.fecha,
      hora: stamp.hora,
      autor: 'Mariana Ramirez',
      texto: clean,
    }
    setComments((prev) => [newEntry, ...prev])
    setCommentText('')
    setAddingComment(false)
    setDirty(true)
  }

  const handleAppendStatusChange = () => {
    if (nextStatusPick === draftStatus) return
    const stamp = nowDateAndTime()
    const newStatusEntry: OrderStatusHistoryItem = {
      id: `sth-${Date.now()}`,
      fecha: stamp.fecha,
      hora: stamp.hora,
      autor: 'Mariana Ramirez',
      estado: nextStatusPick,
      nota: `Cambio de estado de ${draftStatus} a ${nextStatusPick}.`,
    }
    setDraftStatus(nextStatusPick)
    setStatusHistory((prev) => [newStatusEntry, ...prev])
    setDirty(true)
  }

  const handleSave = () => {
    let finalComments = comments
    if (addingComment && commentText.trim()) {
      const stamp = nowDateAndTime()
      finalComments = [
        {
          id: `cmt-${Date.now()}`,
          fecha: stamp.fecha,
          hora: stamp.hora,
          autor: 'Mariana Ramirez',
          texto: commentText.trim(),
        },
        ...comments,
      ]
    }
    onSaveOrder({
      ...order,
      estado: draftStatus,
      comentarios: finalComments,
      historialEstados: statusHistory,
    })
  }

  const sectionHeaderBarProps = {
    bg: '#F4F4F5',
    borderRadius: '8px',
    px: '14px',
    py: '8px',
    mb: '16px',
  } as const

  const cardShellProps = {
    bg: 'white',
    borderRadius: '18px',
    p: '18px',
    boxShadow: '0 2px 12px rgba(24, 24, 27, 0.03)',
  } as const

  return (
    <Dialog.Root
      open
      onOpenChange={(e) => {
        if (!e.open) handleCloseSafely()
      }}
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.28)" backdropFilter="blur(6px)" />
        <Dialog.Positioner {...CENTERED_POSITIONER_PROPS}>
          <Dialog.Content
            w="full"
            maxW="980px"
            p={{ base: '16px', md: '22px' }}
            my="0"
            display="flex"
            flexDirection="column"
            maxH="calc(100dvh - 40px)"
            overflow="hidden"
            borderRadius="24px"
            border="1px solid"
            borderColor="rgba(255, 255, 255, 0.85)"
            boxShadow="0 24px 60px rgba(24, 24, 27, 0.16)"
            bg="var(--zonad-canvas-bg)"
            backgroundImage="var(--zonad-canvas-gradient)"
          >
            <Flex justify="space-between" align="center" gap="12px" mb="16px" flexWrap="wrap" flexShrink={0}>
              <HStack gap="12px">
                <IconButton
                  aria-label="Volver"
                  borderRadius="full"
                  boxSize="34px"
                  minW="34px"
                  bg="white"
                  color={UI_TOKENS.textPrimary}
                  variant="plain"
                  boxShadow="0 2px 8px rgba(24, 24, 27, 0.06)"
                  _hover={{ bg: UI_TOKENS.mutedBg }}
                  onClick={handleCloseSafely}
                >
                  <LuArrowLeft size={15} />
                </IconButton>
                <Dialog.Title
                  fontSize="16px"
                  fontWeight="700"
                  color={UI_TOKENS.headingColor}
                  letterSpacing="-0.01em"
                >
                  Orden {displayCode}
                </Dialog.Title>
              </HStack>

              <OrderStatusPill estado={draftStatus} />
            </Flex>

            <Dialog.Body p="0" flex="1" minH="0" overflowY="auto">
              <SimpleGrid columns={{ base: 1, lg: 2 }} gap="16px">
                <Box {...cardShellProps}>
                  <Box {...sectionHeaderBarProps}>
                    <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Datos de facturación
                    </Text>
                  </Box>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="24px" rowGap="14px">
                    <OrderDetailField label="Nombre Completo" value={order.nombreCompleto} />
                    <OrderDetailField label="Celular" value={order.celular} />
                    <OrderDetailField
                      label="Razón Social"
                      value={order.razonSocial || order.edsNombre}
                    />
                    <OrderDetailField label="Dirección" value={order.direccion} truncateText />
                    <OrderDetailField label="NIT" value={order.nit} />
                    <OrderDetailField label="Ciudad" value={order.ciudad} />
                    <OrderDetailField
                      label="Correo electrónico"
                      value={order.correo}
                      truncateText
                    />
                    <OrderDetailField label="Departamento" value={order.departamento} />
                  </SimpleGrid>
                </Box>

                <Box {...cardShellProps}>
                  <Box {...sectionHeaderBarProps}>
                    <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Datos de envío
                    </Text>
                  </Box>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="24px" rowGap="14px">
                    <OrderDetailField label="Nombre Completo" value={order.nombreCompleto} />
                    <OrderDetailField
                      label="Ciudad"
                      value={order.envioCiudad || order.ciudad}
                    />
                    <OrderDetailField
                      label="Correo electrónico"
                      value={order.envioCorreo || order.correo}
                      truncateText
                    />
                    <OrderDetailField
                      label="Departamento"
                      value={order.envioDepartamento || order.departamento}
                    />
                    <OrderDetailField
                      label="Celular"
                      value={order.envioCelular || order.celular}
                    />
                    <OrderDetailField
                      label="Notas de envío"
                      value={order.observaciones || 'Sin notas'}
                      truncateText
                    />
                    <OrderDetailField
                      label="Dirección"
                      value={order.envioDireccion || order.direccion}
                      truncateText
                    />
                  </SimpleGrid>
                </Box>

                <Flex {...cardShellProps} direction="column" justify="space-between">
                  <Box>
                    <HStack gap="8px" mb="12px">
                      <Button
                        size="xs"
                        flex="1"
                        h="32px"
                        borderRadius="full"
                        variant="plain"
                        bg={
                          historyTab === 'comentarios' ? UI_TOKENS.brandOrange : 'transparent'
                        }
                        color={
                          historyTab === 'comentarios' ? 'white' : UI_TOKENS.headingColor
                        }
                        fontWeight="600"
                        fontSize="12px"
                        _hover={{
                          bg:
                            historyTab === 'comentarios'
                              ? UI_TOKENS.brandOrangeHover
                              : UI_TOKENS.mutedBg,
                        }}
                        onClick={() => setHistoryTab('comentarios')}
                      >
                        Histórico de comentarios
                      </Button>

                      <Button
                        size="xs"
                        flex="1"
                        h="32px"
                        borderRadius="full"
                        variant="plain"
                        bg={historyTab === 'estados' ? UI_TOKENS.brandOrange : 'transparent'}
                        color={historyTab === 'estados' ? 'white' : UI_TOKENS.headingColor}
                        fontWeight="600"
                        fontSize="12px"
                        _hover={{
                          bg:
                            historyTab === 'estados'
                              ? UI_TOKENS.brandOrangeHover
                              : UI_TOKENS.mutedBg,
                        }}
                        onClick={() => setHistoryTab('estados')}
                      >
                        Histórico de estados
                      </Button>
                    </HStack>

                    <Box {...sectionHeaderBarProps} mb="14px">
                      <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                        {historyTab === 'comentarios' ? 'Comentarios' : 'Estados'}
                      </Text>
                    </Box>

                    {historyTab === 'comentarios' ? (
                      <Stack gap="0" maxH="228px" overflowY="auto" pr="4px" mb="14px">
                        {comments.map((cmt) => (
                          <Flex key={cmt.id} gap="12px" align="stretch">
                            <Flex direction="column" align="center" flexShrink={0} w="12px">
                              <Box
                                boxSize="10px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrange}
                                mt="3px"
                                flexShrink={0}
                              />
                              <Box w="2px" flex="1" minH="16px" bg="#FF8E3F" />
                            </Flex>

                            <Box flex="1" pb="14px" minW={0}>
                              <Flex
                                justify="space-between"
                                align="center"
                                mb="3px"
                                gap="8px"
                              >
                                <Text fontSize="11px" color={UI_TOKENS.textSubtle}>
                                  {cmt.fecha}
                                </Text>
                                <Text
                                  fontSize="11px"
                                  fontWeight="500"
                                  color={UI_TOKENS.textMuted}
                                >
                                  {cmt.hora}
                                </Text>
                              </Flex>
                              <Text fontSize="12px" color="#A1A1AA" lineHeight="1.45">
                                <Text
                                  as="span"
                                  fontWeight="600"
                                  color={UI_TOKENS.headingColor}
                                >
                                  {cmt.autor}
                                </Text>
                                {' - '}
                                {cmt.texto}
                              </Text>
                            </Box>
                          </Flex>
                        ))}
                      </Stack>
                    ) : (
                      <Stack gap="0" maxH="228px" overflowY="auto" pr="4px" mb="14px">
                        {statusHistory.map((sth) => (
                          <Flex key={sth.id} gap="12px" align="stretch">
                            <Flex direction="column" align="center" flexShrink={0} w="12px">
                              <Box
                                boxSize="10px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrange}
                                mt="3px"
                                flexShrink={0}
                              />
                              <Box w="2px" flex="1" minH="16px" bg="#FF8E3F" />
                            </Flex>

                            <Box flex="1" pb="14px" minW={0}>
                              <Flex
                                justify="space-between"
                                align="center"
                                mb="4px"
                                gap="8px"
                              >
                                <Text fontSize="11px" color={UI_TOKENS.textSubtle}>
                                  {sth.fecha}
                                </Text>
                                <Text
                                  fontSize="11px"
                                  fontWeight="500"
                                  color={UI_TOKENS.textMuted}
                                >
                                  {sth.hora}
                                </Text>
                              </Flex>
                              <HStack gap="8px" mb="3px" flexWrap="wrap">
                                <Text
                                  fontSize="12px"
                                  fontWeight="600"
                                  color={UI_TOKENS.headingColor}
                                >
                                  {sth.autor}
                                </Text>
                                <OrderStatusPill estado={sth.estado} />
                              </HStack>
                              <Text fontSize="12px" color="#A1A1AA" lineHeight="1.4">
                                {sth.nota}
                              </Text>
                            </Box>
                          </Flex>
                        ))}
                      </Stack>
                    )}
                  </Box>

                  {historyTab === 'comentarios' ? (
                    addingComment ? (
                      <Stack gap="8px">
                        <Input
                          {...INPUT_PROPS}
                          h="38px"
                          autoFocus
                          placeholder="Escribe un comentario operativo..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleAppendComment()
                            }
                            if (e.key === 'Escape') {
                              setAddingComment(false)
                              setCommentText('')
                            }
                          }}
                        />
                        <HStack justify="flex-end" gap="8px">
                          <Button
                            size="2xs"
                            h="28px"
                            px="12px"
                            borderRadius="full"
                            variant="plain"
                            bg={UI_TOKENS.mutedBg}
                            color={UI_TOKENS.textPrimary}
                            fontSize="11px"
                            onClick={() => {
                              setAddingComment(false)
                              setCommentText('')
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            size="2xs"
                            h="28px"
                            px="14px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrange}
                            color="white"
                            fontSize="11px"
                            fontWeight="600"
                            _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                            onClick={handleAppendComment}
                          >
                            Agregar
                          </Button>
                        </HStack>
                      </Stack>
                    ) : (
                      <Button
                        w="full"
                        h="38px"
                        borderRadius="8px"
                        variant="plain"
                        bg="#F4F4F5"
                        color={UI_TOKENS.headingColor}
                        fontSize="12px"
                        fontWeight="600"
                        _hover={{ bg: '#E4E4E7' }}
                        onClick={() => setAddingComment(true)}
                      >
                        Añadir comentarios
                      </Button>
                    )
                  ) : (
                    <HStack gap="8px" bg="#F4F4F5" p="6px" borderRadius="8px">
                      <Box flex="1">
                        <NativeSelect.Root>
                          <NativeSelect.Field
                            h="32px"
                            fontSize="12px"
                            borderRadius="6px"
                            bg="white"
                            borderColor={UI_TOKENS.border}
                            value={nextStatusPick}
                            onChange={(e) =>
                              setNextStatusPick(e.target.value as OrderStatus)
                            }
                          >
                            {ORDER_STATUS_CATALOG.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </NativeSelect.Field>
                          <NativeSelect.Indicator />
                        </NativeSelect.Root>
                      </Box>
                      <Button
                        size="xs"
                        h="32px"
                        px="12px"
                        borderRadius="6px"
                        bg={UI_TOKENS.darkPill}
                        color="white"
                        fontSize="11px"
                        fontWeight="600"
                        disabled={nextStatusPick === draftStatus}
                        _hover={{ bg: UI_TOKENS.darkPillHover }}
                        onClick={handleAppendStatusChange}
                      >
                        Actualizar estado
                      </Button>
                    </HStack>
                  )}
                </Flex>

                <Flex {...cardShellProps} direction="column" justify="space-between">
                  <Box>
                    <Box {...sectionHeaderBarProps}>
                      <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                        Tu orden
                      </Text>
                    </Box>

                    <Stack gap="14px">
                      {order.items.map((it) => {
                        const matchedProd = productos.find((p) => p.id === it.productId)
                        return (
                          <Flex
                            key={it.productId}
                            justify="space-between"
                            align="center"
                            gap="12px"
                          >
                            <HStack gap="14px" align="center" minW={0}>
                              <Box
                                boxSize="64px"
                                borderRadius="12px"
                                overflow="hidden"
                                flexShrink={0}
                                bg="#FAF4EC"
                                border="1px solid"
                                borderColor="#F4F4F5"
                              >
                                <Image
                                  src={getFeaturedProductImageUrl(matchedProd, saboresCardBg)}
                                  alt={it.nombre}
                                  w="full"
                                  h="full"
                                  objectFit="cover"
                                />
                              </Box>

                              <Box minW={0}>
                                <Text
                                  fontSize="14px"
                                  fontWeight="700"
                                  color={UI_TOKENS.headingColor}
                                  lineHeight="1.25"
                                >
                                  {it.nombre}
                                </Text>
                                <Text fontSize="11px" color={UI_TOKENS.textMuted} mt="2px">
                                  {extractProductSubtitle(matchedProd)}
                                </Text>
                                <Text fontSize="12px" color={UI_TOKENS.textMuted} mt="8px">
                                  Cantidad:
                                  <Text
                                    as="span"
                                    color={UI_TOKENS.headingColor}
                                    fontWeight="500"
                                    ml="8px"
                                  >
                                    {it.cantidad}
                                  </Text>
                                </Text>
                              </Box>
                            </HStack>

                            <Text
                              fontSize="16px"
                              fontWeight="700"
                              color={UI_TOKENS.headingColor}
                              flexShrink={0}
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {formatCop(it.precioUnitario * it.cantidad)}
                            </Text>
                          </Flex>
                        )
                      })}
                    </Stack>
                  </Box>

                  <Box pt="16px">
                    <Box borderTop="1px solid" borderColor="#F4F4F5" mb="16px" />

                    <Box w={{ base: 'full', sm: '68%' }} ml="auto">
                      <Stack gap="8px" fontSize="13px">
                        <Flex justify="space-between" align="center">
                          <Text color={UI_TOKENS.textMuted}>Subtotal</Text>
                          <Text
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(order.subtotal)}
                          </Text>
                        </Flex>

                        <Flex justify="space-between" align="center">
                          <Text color={UI_TOKENS.textMuted}>Costo estimado de envio</Text>
                          <Text
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(order.costoEnvio)}
                          </Text>
                        </Flex>

                        <Flex justify="space-between" align="center">
                          <Text color={UI_TOKENS.textMuted}>Impuestos</Text>
                          <Text
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(order.impuestos)}
                          </Text>
                        </Flex>
                      </Stack>

                      <Box borderTop="1px solid" borderColor="#F4F4F5" my="12px" />

                      <Flex justify="space-between" align="center">
                        <Text fontSize="13px" color={UI_TOKENS.textMuted}>
                          Total
                        </Text>
                        <Text
                          fontSize="18px"
                          fontWeight="700"
                          color={UI_TOKENS.brandOrange}
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {formatCop(order.total)}
                        </Text>
                      </Flex>
                    </Box>
                  </Box>
                </Flex>
              </SimpleGrid>
            </Dialog.Body>

            <Flex justify="flex-end" align="center" gap="10px" mt="16px" flexShrink={0}>
              <Button
                size="sm"
                h="36px"
                px="20px"
                borderRadius="full"
                variant="plain"
                bg="white"
                color={UI_TOKENS.textPrimary}
                fontSize="12px"
                fontWeight="600"
                boxShadow="0 2px 8px rgba(24, 24, 27, 0.06)"
                _hover={{ bg: UI_TOKENS.mutedBg }}
                onClick={handleCloseSafely}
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
                fontSize="12px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={handleSave}
              >
                Guardar cambios
              </Button>
            </Flex>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function TiendaSubmodule({
  campana,
  initialTab = 'dashboard',
  openFrontSignal = 0,
  onStorefrontModeChange,
  onExitStorefront,
  onUpdateCampana,
}: {
  campana: CampanaEntity
  initialTab?: TiendaTab
  openFrontSignal?: number
  onStorefrontModeChange?: (isStorefront: boolean) => void
  onExitStorefront?: () => void
  onUpdateCampana: (updater: (prev: CampanaEntity) => CampanaEntity) => void
}) {
  const [tab, setTab] = useState<TiendaTab>(initialTab)
  const [filterModalOpen, setFilterModalOpen] = useState(false)

  const isStorefrontMode =
    tab === 'front' || tab === 'producto' || tab === 'carrito' || tab === 'formulario' || tab === 'resumen'

  useEffect(() => {
    onStorefrontModeChange?.(isStorefrontMode)
  }, [isStorefrontMode, onStorefrontModeChange])

  useEffect(() => {
    if (openFrontSignal > 0) {
      setTab('front')
    }
  }, [openFrontSignal])

  // Filtros Dashboard Tienda
  const [dashFilterDraft, setDashFilterDraft] = useState({
    fechaInicio: '',
    fechaFin: '',
    ciudad: '',
    estado: '' as '' | OrderStatus,
  })
  const [dashFilterApplied, setDashFilterApplied] = useState({
    fechaInicio: '',
    fechaFin: '',
    ciudad: '',
    estado: '' as '' | OrderStatus,
  })

  // Filtros Ordenes Tienda
  const [ordFilterDraft, setOrdFilterDraft] = useState({
    query: '',
    estado: '' as '' | OrderStatus,
    ciudad: '',
    fechaInicio: '',
    fechaFin: '',
  })
  const [ordFilterApplied, setOrdFilterApplied] = useState({
    query: '',
    estado: '' as '' | OrderStatus,
    ciudad: '',
    fechaInicio: '',
    fechaFin: '',
  })

  // Filtros Inventario Tienda
  const [invStatusPill, setInvStatusPill] = useState<'todos' | ProductStatus>('todos')
  const [invFilterDraft, setInvFilterDraft] = useState({
    query: '',
    soloDestacados: false,
    precioMin: '',
    precioMax: '',
  })
  const [invFilterApplied, setInvFilterApplied] = useState({
    query: '',
    soloDestacados: false,
    precioMin: '',
    precioMax: '',
  })

  // Filtros Envíos Tienda
  const [envFilterDraft, setEnvFilterDraft] = useState({
    query: '',
    estado: '' as '' | 'activo' | 'inactivo',
  })
  const [envFilterApplied, setEnvFilterApplied] = useState({
    query: '',
    estado: '' as '' | 'activo' | 'inactivo',
  })

  // Carrito, cantidades del catálogo Front y Resumen del Pedido
  const [cart, setCart] = useState<Record<string, number>>({})
  const [catalogQtyDraft, setCatalogQtyDraft] = useState<Record<string, number>>({})
  const [lastCreatedOrder, setLastCreatedOrder] = useState<StoreOrder | null>(null)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [showVariantSelector, setShowVariantSelector] = useState(false)
  const [carouselIdx, setCarouselIdx] = useState(0)

  const openProductDetail = (prodId: string, fromBanner = false) => {
    setSelectedProductId(prodId)
    setShowVariantSelector(fromBanner)
    setCarouselIdx(0)
    setTab('producto')
  }

  const activeShippings = campana.envios.filter((e) => e.estado === 'activo')

  // Formulario Checkout con campos exactos solicitados
  const [buyerForm, setBuyerForm] = useState({
    nombreCompleto: '',
    razonSocial: '',
    nit: '',
    correo: '',
    celular: '',
    departamento: 'Bogotá D.C.',
    ciudad: 'Bogotá',
    direccion: '',
    enviarDireccionDiferente: false,
    envioCorreo: '',
    envioCelular: '',
    envioDepartamento: 'Antioquia',
    envioCiudad: 'Medellín',
    envioDireccion: '',
    notasEnvio: '',
    esPedidoInterno: false,
    aceptaTerminosPromocion: false,
    autorizaDatosPersonales: false,
  })
  const [checkoutError, setCheckoutError] = useState('')

  // Modales CRUD Órdenes
  const [detailOrder, setDetailOrder] = useState<StoreOrder | null>(null)
  const [editingOrder, setEditingOrder] = useState<StoreOrder | null>(null)
  const [deletingOrder, setDeletingOrder] = useState<StoreOrder | null>(null)

  // Modales CRUD Productos
  const [productModal, setProductModal] = useState<{
    mode: 'create' | 'edit'
    product?: StoreProduct
  } | null>(null)
  const [prodDraft, setProdDraft] = useState({
    nombre: '',
    descripcion: '',
    precio: '180000',
    sku: '',
    stock: '24',
    estado: 'activo' as ProductStatus,
    destacado: false,
    imagenes: [] as ProductImage[],
    imagenDestacadaId: '',
  })
  const [prodError, setProdError] = useState('')
  const [deletingProduct, setDeletingProduct] = useState<StoreProduct | null>(null)

  // Modales CRUD Envíos
  const [shippingModal, setShippingModal] = useState<{
    mode: 'create' | 'edit'
    shipping?: StoreShippingOption
  } | null>(null)
  const [shipDraft, setShipDraft] = useState({
    zona: '',
    ciudad: 'Bogotá',
    costo: '18500',
    tiempoEstimado: '1 a 3 días hábiles',
    estado: 'activo' as 'activo' | 'inactivo',
  })
  const [shipError, setShipError] = useState('')
  const [deletingShipping, setDeletingShipping] = useState<StoreShippingOption | null>(null)

  // Contadores de filtros activos por pestaña
  const dashActiveFiltersCount = Object.values(dashFilterApplied).filter(Boolean).length
  const ordActiveFiltersCount = Object.values(ordFilterApplied).filter(Boolean).length
  const invActiveFiltersCount =
    (invFilterApplied.query ? 1 : 0) +
    (invFilterApplied.soloDestacados ? 1 : 0) +
    (invFilterApplied.precioMin ? 1 : 0) +
    (invFilterApplied.precioMax ? 1 : 0)
  const envActiveFiltersCount = Object.values(envFilterApplied).filter(Boolean).length

  const currentFilterCount =
    tab === 'dashboard'
      ? dashActiveFiltersCount
      : tab === 'ordenes'
        ? ordActiveFiltersCount
        : tab === 'inventario'
          ? invActiveFiltersCount
          : tab === 'envios'
            ? envActiveFiltersCount
            : 0

  const openCurrentTabFilters = () => {
    if (tab === 'dashboard') setDashFilterDraft(dashFilterApplied)
    if (tab === 'ordenes') setOrdFilterDraft(ordFilterApplied)
    if (tab === 'inventario') setInvFilterDraft(invFilterApplied)
    if (tab === 'envios') setEnvFilterDraft(envFilterApplied)
    setFilterModalOpen(true)
  }

  const applyCurrentTabFilters = () => {
    if (tab === 'dashboard') setDashFilterApplied(dashFilterDraft)
    if (tab === 'ordenes') setOrdFilterApplied(ordFilterDraft)
    if (tab === 'inventario') setInvFilterApplied(invFilterDraft)
    if (tab === 'envios') setEnvFilterApplied(envFilterDraft)
    setFilterModalOpen(false)
    toaster.create({ title: 'Filtros aplicados', type: 'success' })
  }

  const clearCurrentTabFilters = () => {
    if (tab === 'dashboard') {
      const empty = { fechaInicio: '', fechaFin: '', ciudad: '', estado: '' as const }
      setDashFilterDraft(empty)
      setDashFilterApplied(empty)
    } else if (tab === 'ordenes') {
      const empty = { query: '', estado: '' as const, ciudad: '', fechaInicio: '', fechaFin: '' }
      setOrdFilterDraft(empty)
      setOrdFilterApplied(empty)
    } else if (tab === 'inventario') {
      const empty = { query: '', soloDestacados: false, precioMin: '', precioMax: '' }
      setInvFilterDraft(empty)
      setInvFilterApplied(empty)
      setInvStatusPill('todos')
    } else if (tab === 'envios') {
      const empty = { query: '', estado: '' as const }
      setEnvFilterDraft(empty)
      setEnvFilterApplied(empty)
    }
    setFilterModalOpen(false)
  }

  // Datos filtrados de Dashboard Tienda
  const dashOrders = campana.ordenes.filter((o) => {
    if (dashFilterApplied.fechaInicio && o.fecha < dashFilterApplied.fechaInicio) return false
    if (dashFilterApplied.fechaFin && o.fecha > dashFilterApplied.fechaFin) return false
    if (
      dashFilterApplied.ciudad &&
      normalizeSearchToken(o.ciudad) !== normalizeSearchToken(dashFilterApplied.ciudad)
    ) {
      return false
    }
    if (dashFilterApplied.estado && o.estado !== dashFilterApplied.estado) return false
    return true
  })

  const nonCanceledDashOrders = dashOrders.filter((o) => o.estado !== 'Canceladas')
  const totalCajasVendidas = nonCanceledDashOrders.reduce(
    (acc, o) => acc + o.items.reduce((s, it) => s + it.cantidad, 0),
    0,
  )
  const ventasTotales = nonCanceledDashOrders.reduce((acc, o) => acc + o.total, 0)
  const impuestosTotales = nonCanceledDashOrders.reduce((acc, o) => acc + o.impuestos, 0)
  const costoEnviosTotales = nonCanceledDashOrders.reduce((acc, o) => acc + o.costoEnvio, 0)

  const dashSeries = (campana.storeSeries ?? []).filter((pt) => {
    if (dashFilterApplied.fechaInicio && pt.fecha < dashFilterApplied.fechaInicio) return false
    if (dashFilterApplied.fechaFin && pt.fecha > dashFilterApplied.fechaFin) return false
    if (
      dashFilterApplied.ciudad &&
      normalizeSearchToken(pt.ciudad) !== normalizeSearchToken(dashFilterApplied.ciudad)
    ) {
      return false
    }
    return true
  })

  // Datos filtrados de Vista Ordenes
  const filteredOrders = campana.ordenes.filter((o) => {
    if (ordFilterApplied.estado && o.estado !== ordFilterApplied.estado) return false
    if (
      ordFilterApplied.ciudad &&
      normalizeSearchToken(o.ciudad) !== normalizeSearchToken(ordFilterApplied.ciudad)
    ) {
      return false
    }
    if (ordFilterApplied.fechaInicio && o.fecha < ordFilterApplied.fechaInicio) return false
    if (ordFilterApplied.fechaFin && o.fecha > ordFilterApplied.fechaFin) return false
    if (ordFilterApplied.query.trim()) {
      const q = normalizeSearchToken(ordFilterApplied.query)
      const hit =
        normalizeSearchToken(o.codigo).includes(q) ||
        normalizeSearchToken(o.edsNombre).includes(q) ||
        normalizeSearchToken(o.edsPbl).includes(q) ||
        normalizeSearchToken(o.nombreCompleto).includes(q) ||
        normalizeSearchToken(o.nit).includes(q)
      if (!hit) return false
    }
    return true
  })

  const ordenesPendientesCount = filteredOrders.filter((o) =>
    ['Pendiente', 'En Proceso', 'Pendiente por pago', 'En distribución'].includes(o.estado),
  ).length
  const ordenesCompletadasCount = filteredOrders.filter((o) =>
    ['Pago Confirmado', 'Entregadas'].includes(o.estado),
  ).length
  const ordenesCanceladasCount = filteredOrders.filter((o) => o.estado === 'Canceladas').length

  // Datos filtrados de Vista Inventario
  const productosActivosCount = campana.productos.filter((p) => p.estado === 'activo').length
  const productosInactivosCount = campana.productos.filter((p) => p.estado === 'inactivo').length

  const filteredProducts = campana.productos.filter((p) => {
    if (invStatusPill !== 'todos' && p.estado !== invStatusPill) return false
    if (invFilterApplied.soloDestacados && !p.destacado) return false
    if (invFilterApplied.precioMin && p.precio < Number(invFilterApplied.precioMin)) return false
    if (invFilterApplied.precioMax && p.precio > Number(invFilterApplied.precioMax)) return false
    if (invFilterApplied.query.trim()) {
      const q = normalizeSearchToken(invFilterApplied.query)
      if (
        !normalizeSearchToken(p.nombre).includes(q) &&
        !normalizeSearchToken(p.sku).includes(q)
      ) {
        return false
      }
    }
    return true
  })

  const activeCatalogProducts = campana.productos.filter((p) => p.estado === 'activo')

  // Datos filtrados de Vista Envíos
  const filteredShippings = campana.envios.filter((e) => {
    if (envFilterApplied.estado && e.estado !== envFilterApplied.estado) return false
    if (envFilterApplied.query.trim()) {
      const q = normalizeSearchToken(envFilterApplied.query)
      if (
        !normalizeSearchToken(e.zona).includes(q) &&
        !normalizeSearchToken(e.ciudad).includes(q)
      ) {
        return false
      }
    }
    return true
  })

  // Carrito líneas
  const cartItems: StoreOrderItem[] = Object.entries(cart)
    .map(([pid, qty]) => {
      const prod = campana.productos.find((p) => p.id === pid)
      if (!prod || qty <= 0) return null
      return {
        productId: prod.id,
        nombre: prod.nombre,
        precioUnitario: prod.precio,
        cantidad: qty,
      }
    })
    .filter((x): x is StoreOrderItem => Boolean(x))

  const cartCount = cartItems.reduce((a, b) => a + b.cantidad, 0)
  const cartOnlyTotals = computeOrderTotals(cartItems, 0)
  const autoShipping = resolveAutomaticShipping(
    campana.envios,
    buyerForm.enviarDireccionDiferente
      ? {
          departamento: buyerForm.envioDepartamento,
          ciudad: buyerForm.envioCiudad,
          usarDireccionDiferente: true,
        }
      : {
          departamento: buyerForm.departamento,
          ciudad: buyerForm.ciudad,
          direccion: buyerForm.direccion,
          usarDireccionDiferente: false,
        },
  )
  const checkoutTotals = computeOrderTotals(cartItems, buyerForm.esPedidoInterno ? 0 : autoShipping.costo)

  const uniqueOrderCities = Array.from(
    new Set(campana.ordenes.map((o) => o.ciudad).filter(Boolean)),
  )

  const openCreateProduct = () => {
    setProdDraft({
      nombre: '',
      descripcion: '',
      precio: '180000',
      sku: `PRX-${Math.floor(100 + Math.random() * 900)}`,
      stock: '25',
      estado: 'activo',
      destacado: false,
      imagenes: [],
      imagenDestacadaId: '',
    })
    setProdError('')
    setProductModal({ mode: 'create' })
  }

  const openEditProduct = (p: StoreProduct) => {
    const existingGallery: ProductImage[] =
      p.imagenes && p.imagenes.length > 0
        ? p.imagenes.map((img) => ({ ...img }))
        : p.imagenUrl
          ? [{ id: `pimg-${p.id}-0`, url: p.imagenUrl, nombre: 'Imagen actual' }]
          : []
    const initialFeaturedId =
      existingGallery.find((img) => img.id === p.imagenDestacadaId)?.id ??
      existingGallery[0]?.id ??
      ''

    setProdDraft({
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: String(p.precio),
      sku: p.sku,
      stock: String(p.stock),
      estado: p.estado,
      destacado: p.destacado,
      imagenes: existingGallery,
      imagenDestacadaId: initialFeaturedId,
    })
    setProdError('')
    setProductModal({ mode: 'edit', product: p })
  }

  const handleSaveProduct = () => {
    const cleanName = prodDraft.nombre.trim()
    const cleanSku = prodDraft.sku.trim()
    const numPrice = Number(prodDraft.precio)
    const numStock = Number(prodDraft.stock)
    if (cleanName.length < 3 || !cleanSku) {
      setProdError('Completa Nombre (mín. 3 caracteres) y SKU.')
      return
    }
    if (Number.isNaN(numPrice) || numPrice <= 0 || Number.isNaN(numStock) || numStock < 0) {
      setProdError('El precio debe ser mayor a 0 y el stock no puede ser negativo.')
      return
    }
    const dupSku = campana.productos.some(
      (p) =>
        p.id !== productModal?.product?.id &&
        normalizeSearchToken(p.sku) === normalizeSearchToken(cleanSku),
    )
    if (dupSku) {
      setProdError('Ya existe otro producto con ese código SKU.')
      return
    }

    const resolvedFeaturedId =
      prodDraft.imagenes.find((img) => img.id === prodDraft.imagenDestacadaId)?.id ??
      prodDraft.imagenes[0]?.id ??
      ''
    const resolvedFeaturedUrl =
      prodDraft.imagenes.find((img) => img.id === resolvedFeaturedId)?.url

    onUpdateCampana((prev) => {
      if (productModal?.mode === 'edit' && productModal.product) {
        return {
          ...prev,
          productos: prev.productos.map((p) =>
            p.id === productModal.product?.id
              ? {
                  ...p,
                  nombre: cleanName,
                  descripcion: prodDraft.descripcion.trim(),
                  precio: numPrice,
                  sku: cleanSku,
                  stock: numStock,
                  estado: prodDraft.estado,
                  destacado: prodDraft.destacado,
                  imagenes: prodDraft.imagenes,
                  imagenDestacadaId: resolvedFeaturedId || undefined,
                  imagenUrl: resolvedFeaturedUrl,
                }
              : prodDraft.destacado
                ? { ...p, destacado: false }
                : p,
          ),
        }
      }
      const nuevo: StoreProduct = {
        id: `prod-${Date.now()}`,
        nombre: cleanName,
        descripcion: prodDraft.descripcion.trim(),
        precio: numPrice,
        sku: cleanSku,
        stock: numStock,
        estado: prodDraft.estado,
        destacado: prodDraft.destacado,
        acentoColor: prodDraft.destacado ? UI_TOKENS.brandOrange : UI_TOKENS.brandBlue,
        imagenes: prodDraft.imagenes,
        imagenDestacadaId: resolvedFeaturedId || undefined,
        imagenUrl: resolvedFeaturedUrl,
      }
      return {
        ...prev,
        productos: [
          nuevo,
          ...(prodDraft.destacado
            ? prev.productos.map((p) => ({ ...p, destacado: false }))
            : prev.productos),
        ],
      }
    })

    toaster.create({
      title: productModal?.mode === 'edit' ? 'Producto actualizado' : 'Producto creado',
      type: 'success',
    })
    setProductModal(null)
  }

  const handleToggleProductStatus = (prod: StoreProduct) => {
    const nextStatus: ProductStatus = prod.estado === 'activo' ? 'inactivo' : 'activo'
    onUpdateCampana((prev) => ({
      ...prev,
      productos: prev.productos.map((p) =>
        p.id === prod.id ? { ...p, estado: nextStatus } : p,
      ),
    }))
    toaster.create({
      title: `Producto ${nextStatus === 'activo' ? 'activado' : 'desactivado'}`,
      description: prod.nombre,
      type: 'success',
    })
  }

  const openCreateShipping = () => {
    setShipDraft({
      zona: '',
      ciudad: 'Bogotá',
      costo: '18500',
      tiempoEstimado: '1 a 3 días hábiles',
      estado: 'activo',
    })
    setShipError('')
    setShippingModal({ mode: 'create' })
  }

  const openEditShipping = (s: StoreShippingOption) => {
    setShipDraft({
      zona: s.zona,
      ciudad: s.ciudad,
      costo: String(s.costo),
      tiempoEstimado: s.tiempoEstimado,
      estado: s.estado,
    })
    setShipError('')
    setShippingModal({ mode: 'edit', shipping: s })
  }

  const handleSaveShipping = () => {
    const cleanZona = shipDraft.zona.trim()
    const numCosto = Number(shipDraft.costo)
    if (cleanZona.length < 3 || !shipDraft.tiempoEstimado.trim()) {
      setShipError('Completa la zona/ubicación y el tiempo estimado de entrega.')
      return
    }
    if (Number.isNaN(numCosto) || numCosto < 0) {
      setShipError('La tarifa de envío debe ser un valor mayor o igual a 0.')
      return
    }

    onUpdateCampana((prev) => {
      if (shippingModal?.mode === 'edit' && shippingModal.shipping) {
        return {
          ...prev,
          envios: prev.envios.map((e) =>
            e.id === shippingModal.shipping?.id
              ? {
                  ...e,
                  zona: cleanZona,
                  ciudad: shipDraft.ciudad.trim(),
                  costo: numCosto,
                  tiempoEstimado: shipDraft.tiempoEstimado.trim(),
                  estado: shipDraft.estado,
                }
              : e,
          ),
        }
      }
      return {
        ...prev,
        envios: [
          ...prev.envios,
          {
            id: `env-${Date.now()}`,
            zona: cleanZona,
            ciudad: shipDraft.ciudad.trim(),
            costo: numCosto,
            tiempoEstimado: shipDraft.tiempoEstimado.trim(),
            estado: shipDraft.estado,
          },
        ],
      }
    })

    toaster.create({
      title: shippingModal?.mode === 'edit' ? 'Tarifa de envío actualizada' : 'Envío creado',
      type: 'success',
    })
    setShippingModal(null)
  }

  const handleCreateOrderFromCheckout = () => {
    if (cartItems.length === 0) {
      setCheckoutError('El carrito está vacío. Agrega al menos un producto.')
      return
    }
    if (
      buyerForm.nombreCompleto.trim().length < 3 ||
      !buyerForm.razonSocial.trim() ||
      !buyerForm.nit.trim() ||
      !buyerForm.departamento ||
      !buyerForm.ciudad ||
      !buyerForm.direccion.trim()
    ) {
      setCheckoutError(
        'Completa todos los campos de facturación: Nombre Completo, Razón Social, NIT, Departamento, Ciudad y Dirección.',
      )
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(buyerForm.correo.trim())) {
      setCheckoutError('Ingresa un correo electrónico de facturación válido.')
      return
    }
    const phoneDigits = buyerForm.celular.replace(/\D/g, '')
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setCheckoutError('El celular de facturación debe tener entre 7 y 15 dígitos.')
      return
    }

    if (buyerForm.enviarDireccionDiferente) {
      if (
        !buyerForm.envioDepartamento ||
        !buyerForm.envioCiudad ||
        !buyerForm.envioDireccion.trim()
      ) {
        setCheckoutError(
          'Completa Departamento, Ciudad y Dirección para la dirección de envío diferente.',
        )
        return
      }
      if (!emailRegex.test(buyerForm.envioCorreo.trim())) {
        setCheckoutError('Ingresa un correo electrónico de envío válido.')
        return
      }
      const shipPhoneDigits = buyerForm.envioCelular.replace(/\D/g, '')
      if (shipPhoneDigits.length < 7 || shipPhoneDigits.length > 15) {
        setCheckoutError('El celular de envío debe tener entre 7 y 15 dígitos.')
        return
      }
    }

    if (!buyerForm.aceptaTerminosPromocion || !buyerForm.autorizaDatosPersonales) {
      setCheckoutError(
        'Debes aceptar los Términos y condiciones de la promoción y autorizar el tratamiento de datos personales.',
      )
      return
    }

    for (const item of cartItems) {
      const prod = campana.productos.find((p) => p.id === item.productId)
      if (!prod || prod.stock < item.cantidad) {
        setCheckoutError(`Stock insuficiente para "${item.nombre}".`)
        return
      }
    }

    const diff = buyerForm.enviarDireccionDiferente
    const newOrder: StoreOrder = {
      id: `ord-${Date.now()}`,
      codigo: `#${Math.floor(35 + Math.random() * 60)}-12`,
      fecha: new Date().toISOString().slice(0, 10),
      estado: 'Pendiente',
      edsNombre: buyerForm.razonSocial.trim().toUpperCase(),
      edsPbl: 'PBL 10201',
      estacionesCount: 1,
      nombreCompleto: buyerForm.nombreCompleto.trim(),
      razonSocial: buyerForm.razonSocial.trim(),
      nit: buyerForm.nit.trim(),
      correo: buyerForm.correo.trim(),
      celular: buyerForm.celular.trim(),
      departamento: buyerForm.departamento,
      ciudad: buyerForm.ciudad,
      direccion: buyerForm.direccion.trim(),
      envioCorreo: diff ? buyerForm.envioCorreo.trim() : buyerForm.correo.trim(),
      envioCelular: diff ? buyerForm.envioCelular.trim() : buyerForm.celular.trim(),
      envioDepartamento: diff ? buyerForm.envioDepartamento : buyerForm.departamento,
      envioCiudad: diff ? buyerForm.envioCiudad : buyerForm.ciudad,
      envioDireccion: diff ? buyerForm.envioDireccion.trim() : buyerForm.direccion.trim(),
      observaciones: diff ? buyerForm.notasEnvio.trim() : '',
      shippingId: buyerForm.esPedidoInterno ? '' : autoShipping.shippingId,
      items: cartItems,
      subtotal: checkoutTotals.subtotal,
      impuestos: checkoutTotals.impuestos,
      costoEnvio: checkoutTotals.costoEnvio,
      total: checkoutTotals.total,
    }

    onUpdateCampana((prev) => ({
      ...prev,
      ordenes: [newOrder, ...prev.ordenes],
      productos: prev.productos.map((p) => {
        const line = cartItems.find((it) => it.productId === p.id)
        return line ? { ...p, stock: Math.max(0, p.stock - line.cantidad) } : p
      }),
    }))

    setLastCreatedOrder(newOrder)
    setCart({})
    setCatalogQtyDraft({})
    setCheckoutError('')
    setTab('resumen')
    toaster.create({
      title: `Pedido ${newOrder.codigo} confirmado`,
      description: 'Aquí tienes el resumen completo de tu orden.',
      type: 'success',
    })
  }

  const adminTabs: { id: TiendaTab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'ordenes', label: 'Ordenes' },
    { id: 'inventario', label: 'Inventario' },
    { id: 'envios', label: 'Envíos' },
  ]

  const invFilterPills: { id: 'todos' | ProductStatus; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'activo', label: 'Activo' },
    { id: 'inactivo', label: 'Inactivo' },
    { id: 'borrador', label: 'Borradores' },
  ]

  const actionSquareProps = {
    size: '2xs' as const,
    boxSize: '24px',
    minW: '24px',
    borderRadius: '6px',
    bg: UI_TOKENS.mutedBg,
    color: UI_TOKENS.textPrimary,
    variant: 'plain' as const,
  }

  const heroBannerSrc =
    campana.imagenDesktopUrl || campana.bannerDestacadoUrl || programaBanner
  const billingCities = DEPARTAMENTOS_COLOMBIA[buyerForm.departamento] ?? []
  const shippingCities = DEPARTAMENTOS_COLOMBIA[buyerForm.envioDepartamento] ?? []

  return (
    <>
      {/* =====================================================================
          FLUJO FRONT STORE (Catálogo -> Carrito -> Checkout -> Resumen)
         ===================================================================== */}
      {isStorefrontMode ? (
        <Stack gap="20px" flex="1">
          {/* 1. FRONT · BIENVENIDO A TIENDA PRIMAX */}
          {tab === 'front' && (
            <Stack gap="22px">
              <Flex justify="space-between" align="center" gap="14px" flexWrap="wrap">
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
                    onClick={() => {
                      if (onExitStorefront) {
                        onExitStorefront()
                      } else {
                        setTab('dashboard')
                      }
                    }}
                  >
                    <LuArrowLeft size={16} />
                  </IconButton>

                  <Text
                    fontSize={{ base: '20px', md: '24px' }}
                    fontWeight="700"
                    color={UI_TOKENS.headingColor}
                    letterSpacing="-0.02em"
                  >
                    Bienvenido a Tienda Primax
                  </Text>
                </HStack>

                <HStack gap="10px">
                  {onExitStorefront && (
                    <Button
                      size="xs"
                      h="36px"
                      px="14px"
                      borderRadius="full"
                      variant="plain"
                      bg="white"
                      color={UI_TOKENS.textPrimary}
                      fontSize="12px"
                      fontWeight="600"
                      boxShadow={UI_TOKENS.cardShadow}
                      _hover={{ bg: UI_TOKENS.mutedBg }}
                      onClick={() => setTab('dashboard')}
                    >
                      Panel administrativo
                    </Button>
                  )}

                  <Box position="relative" display="inline-flex">
                    <Button
                      size="sm"
                      h="36px"
                      px="18px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      fontSize="13px"
                      fontWeight="600"
                      gap="7px"
                      _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                      onClick={() => setTab('carrito')}
                    >
                      <LuShoppingCart size={15} />
                      Carrito
                    </Button>
                    {cartCount > 0 && (
                      <Flex
                        position="absolute"
                        top="-6px"
                        right="-6px"
                        minW="20px"
                        h="20px"
                        px="5px"
                        borderRadius="full"
                        bg="#DC2626"
                        color="white"
                        border="2px solid white"
                        boxShadow="0 2px 6px rgba(220, 38, 38, 0.35)"
                        align="center"
                        justify="center"
                        fontSize="10px"
                        fontWeight="700"
                        lineHeight="1"
                        pointerEvents="none"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {cartCount}
                      </Flex>
                    )}
                  </Box>
                </HStack>
              </Flex>

              {(() => {
                const featuredProduct =
                  activeCatalogProducts.find((p) => p.destacado) ??
                  activeCatalogProducts[0] ??
                  null
                const otherProducts = featuredProduct
                  ? activeCatalogProducts.filter((p) => p.id !== featuredProduct.id)
                  : []

                const renderVerticalProductCard = (prod: StoreProduct, isFeaturedCard = false) => {
                  const draftQty = catalogQtyDraft[prod.id] ?? 0
                  const inCartQty = cart[prod.id] ?? 0
                  const remainingStock = Math.max(0, prod.stock - inCartQty)

                  return (
                    <Flex
                      key={prod.id}
                      direction="column"
                      justify="space-between"
                      bg="white"
                      p="18px"
                      borderRadius="20px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                      h="full"
                      gap="14px"
                    >
                      <Box
                        cursor="pointer"
                        onClick={() => openProductDetail(prod.id)}
                      >
                        <Box
                          position="relative"
                          w="full"
                          h={isFeaturedCard ? '186px' : '168px'}
                          borderRadius="14px"
                          overflow="hidden"
                          bg="#FAF4EC"
                          border="1px solid"
                          borderColor="#F4F4F5"
                          mb="14px"
                        >
                          <Image
                            src={getFeaturedProductImageUrl(prod, saboresCardBg)}
                            alt={prod.nombre}
                            w="full"
                            h="full"
                            objectFit="cover"
                          />
                          {isFeaturedCard && (
                            <Badge
                              position="absolute"
                              top="10px"
                              right="10px"
                              borderRadius="full"
                              px="12px"
                              h="24px"
                              display="inline-flex"
                              alignItems="center"
                              bg="#1E22AA"
                              color="white"
                              fontSize="11px"
                              fontWeight="600"
                              textTransform="none"
                              boxShadow="0 4px 10px rgba(30, 34, 170, 0.28)"
                            >
                              Producto destacado
                            </Badge>
                          )}
                        </Box>

                        <Text
                          fontSize="15px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          lineHeight="1.3"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {prod.nombre}
                        </Text>
                        <Text fontSize="12px" color={UI_TOKENS.textMuted} mt="4px">
                          {extractProductSubtitle(prod)}
                          {inCartQty > 0 ? ` · En carrito: ${inCartQty}` : ''}
                        </Text>
                      </Box>

                      <Stack gap="12px">
                        <Flex justify="space-between" align="center" gap="8px">
                          <Text
                            fontSize="18px"
                            fontWeight="700"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(prod.precio)}
                          </Text>

                          <HStack
                            bg="#F4F4F5"
                            borderRadius="full"
                            h="30px"
                            px="4px"
                            gap="4px"
                          >
                            <IconButton
                              aria-label="Disminuir cantidad"
                              size="2xs"
                              boxSize="22px"
                              minW="22px"
                              borderRadius="full"
                              variant="plain"
                              bg="transparent"
                              color={UI_TOKENS.headingColor}
                              disabled={draftQty <= 0}
                              _hover={{ bg: 'white' }}
                              onClick={() =>
                                setCatalogQtyDraft((prev) => ({
                                  ...prev,
                                  [prod.id]: Math.max(0, (prev[prod.id] ?? 0) - 1),
                                }))
                              }
                            >
                              <LuMinus size={12} />
                            </IconButton>

                            <Text
                              fontSize="12px"
                              fontWeight="600"
                              minW="18px"
                              textAlign="center"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {draftQty}
                            </Text>

                            <IconButton
                              aria-label="Aumentar cantidad"
                              size="2xs"
                              boxSize="22px"
                              minW="22px"
                              borderRadius="full"
                              variant="plain"
                              bg="transparent"
                              color={UI_TOKENS.headingColor}
                              disabled={draftQty >= remainingStock}
                              _hover={{ bg: 'white' }}
                              onClick={() =>
                                setCatalogQtyDraft((prev) => ({
                                  ...prev,
                                  [prod.id]: Math.min(remainingStock, (prev[prod.id] ?? 0) + 1),
                                }))
                              }
                            >
                              <LuPlus size={12} />
                            </IconButton>
                          </HStack>
                        </Flex>

                        <Button
                          w="full"
                          h="38px"
                          borderRadius="full"
                          bg={UI_TOKENS.brandOrange}
                          color="white"
                          fontSize="13px"
                          fontWeight="600"
                          disabled={remainingStock <= 0}
                          _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                          onClick={() => {
                            const qtyToAdd = draftQty > 0 ? draftQty : 1
                            if (inCartQty + qtyToAdd > prod.stock) {
                              toaster.create({
                                title: 'Límite de stock alcanzado',
                                description: `Solo hay ${remainingStock} unidad(es) disponible(s).`,
                                type: 'warning',
                              })
                              return
                            }
                            setCart((prev) => ({ ...prev, [prod.id]: inCartQty + qtyToAdd }))
                            setCatalogQtyDraft((prev) => ({ ...prev, [prod.id]: 0 }))
                            toaster.create({
                              title: 'Añadido al carrito',
                              description: `${qtyToAdd}× ${prod.nombre}`,
                              type: 'success',
                            })
                          }}
                        >
                          Añadir al carrito
                        </Button>
                      </Stack>
                    </Flex>
                  )
                }

                return (
                  <Stack gap="20px">
                    {/* Fila superior: Hero Banner adaptado a la altura y grilla de la Card Destacada */}
                    <Grid
                      templateColumns={{
                        base: '1fr',
                        lg: featuredProduct ? 'repeat(4, 1fr)' : '1fr',
                      }}
                      gap="20px"
                      alignItems="stretch"
                    >
                      <GridItem colSpan={{ base: 1, lg: featuredProduct ? 3 : 1 }} display="flex">
                      <Box
                        position="relative"
                        w="full"
                        h={{ base: 'auto', lg: featuredProduct ? 'full' : '380px' }}
                        minH={{ base: '210px', sm: '270px', lg: featuredProduct ? '0' : '380px' }}
                        aspectRatio={{ base: '16 / 9', sm: '21 / 9', lg: 'auto' }}
                        borderRadius="20px"
                        border="1px solid"
                        borderColor="#F4F4F5"
                        overflow="hidden"
                        boxShadow={UI_TOKENS.cardShadow}
                        bg="#3B2514"
                      >
                        <Image
                          src={heroBannerSrc}
                          alt={campana.nombre}
                          position="absolute"
                          inset="0"
                          w="full"
                          h="full"
                          objectFit="cover"
                          objectPosition="center 52%"
                          userSelect="none"
                          draggable={false}
                        />
                        <Box
                          position="absolute"
                          inset="0"
                          background="linear-gradient(180deg, rgba(15,15,18,0) 50%, rgba(10,10,12,0.42) 100%)"
                          pointerEvents="none"
                        />

                        {/* Hotspots blancos translúcidos estilo showcase de motos */}
                        {campana.id === 'camp-1' &&
                          activeCatalogProducts
                            .filter((p) => Boolean(p.bannerHotspot))
                            .map((prod) => {
                              const hs = prod.bannerHotspot!
                              return (
                                <Box
                                  key={prod.id}
                                  as="button"
                                  aria-label={`Ver detalles de ${hs.label}`}
                                  position="absolute"
                                  left={hs.left}
                                  top={hs.top}
                                  transform="translate(-50%, -50%)"
                                  zIndex={2}
                                  display="inline-flex"
                                  alignItems="center"
                                  gap="8px"
                                  p="6px"
                                  pr={{ base: '6px', sm: '14px' }}
                                  borderRadius="full"
                                  bg="rgba(255, 255, 255, 0.26)"
                                  backdropFilter="blur(10px)"
                                  border="1.5px solid rgba(255, 255, 255, 0.82)"
                                  color="white"
                                  boxShadow="0 8px 24px rgba(0, 0, 0, 0.28), 0 0 0 6px rgba(255, 255, 255, 0.16)"
                                  cursor="pointer"
                                  transition="all 0.18s ease"
                                  _hover={{
                                    bg: 'rgba(255, 255, 255, 0.94)',
                                    color: UI_TOKENS.headingColor,
                                    transform: 'translate(-50%, -50%) scale(1.06)',
                                    boxShadow:
                                      '0 10px 28px rgba(0, 0, 0, 0.34), 0 0 0 8px rgba(255, 255, 255, 0.26)',
                                  }}
                                  onClick={() => openProductDetail(prod.id, true)}
                                >
                                  <Flex
                                    boxSize="26px"
                                    borderRadius="full"
                                    bg="white"
                                    color={UI_TOKENS.headingColor}
                                    align="center"
                                    justify="center"
                                    flexShrink={0}
                                    boxShadow="0 2px 6px rgba(0,0,0,0.18)"
                                  >
                                    <LuPlus size={14} />
                                  </Flex>
                                  <Text
                                    display={{ base: 'none', sm: 'inline' }}
                                    fontSize="12px"
                                    fontWeight="700"
                                    whiteSpace="nowrap"
                                    textShadow="0 1px 2px rgba(0,0,0,0.28)"
                                  >
                                    {hs.label}
                                  </Text>
                                </Box>
                              )
                            })}
                      </Box>
                      </GridItem>

                      {featuredProduct && (
                        <GridItem colSpan={1}>
                          {renderVerticalProductCard(featuredProduct, true)}
                        </GridItem>
                      )}
                    </Grid>

                    {/* Grilla inferior de 4 columnas con el resto de productos */}
                    {activeCatalogProducts.length === 0 ? (
                      <Box
                        bg="white"
                        p="40px"
                        borderRadius="24px"
                        textAlign="center"
                        boxShadow={UI_TOKENS.cardShadow}
                      >
                        <Text fontSize="14px" color={UI_TOKENS.textMuted}>
                          No hay productos activos disponibles en este momento.
                        </Text>
                      </Box>
                    ) : (
                      otherProducts.length > 0 && (
                        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="20px">
                          {otherProducts.map((prod) => renderVerticalProductCard(prod, false))}
                        </SimpleGrid>
                      )
                    )}
                  </Stack>
                )
              })()}
            </Stack>
          )}

          {/* 1B. INTERNA DEL PRODUCTO (Carrusel + Nombre + Características) */}
          {tab === 'producto' && (() => {
            const prod =
              activeCatalogProducts.find((p) => p.id === selectedProductId) ??
              activeCatalogProducts[0] ??
              null

            if (!prod) {
              return (
                <Box bg="white" p="32px" borderRadius="24px" textAlign="center">
                  <Text fontSize="14px" color={UI_TOKENS.textMuted} mb="12px">
                    Producto no encontrado.
                  </Text>
                  <Button size="sm" borderRadius="full" onClick={() => setTab('front')}>
                    Volver al catálogo
                  </Button>
                </Box>
              )
            }

            const gallery =
              prod.imagenes && prod.imagenes.length > 0
                ? prod.imagenes
                : [
                    {
                      id: 'fallback',
                      url: getFeaturedProductImageUrl(prod, saboresCardBg),
                      nombre: prod.nombre,
                    },
                  ]
            const safeIdx = carouselIdx % gallery.length
            const activeSlide = gallery[safeIdx]
            const draftQty = Math.max(1, catalogQtyDraft[prod.id] || 1)
            const inCartQty = cart[prod.id] ?? 0
            const remainingStock = Math.max(0, prod.stock - inCartQty)
            const variantOptions =
              showVariantSelector && prod.variantGroupId
                ? [...activeCatalogProducts]
                    .filter((p) => p.variantGroupId === prod.variantGroupId)
                    .sort((a, b) =>
                      a.variantLabel === 'Personalizado'
                        ? -1
                        : b.variantLabel === 'Personalizado'
                          ? 1
                          : 0,
                    )
                : []
            const specs =
              prod.caracteristicas && prod.caracteristicas.length > 0
                ? prod.caracteristicas
                : [
                    `Referencia SKU: ${prod.sku}`,
                    extractProductSubtitle(prod),
                    'Material institucional oficial Primax Colombia',
                  ]

            return (
              <Stack gap="20px">
                <Flex justify="space-between" align="center" gap="14px" flexWrap="wrap">
                  <HStack gap="12px" align="center">
                    <IconButton
                      aria-label="Volver al catálogo"
                      borderRadius="full"
                      boxSize="36px"
                      minW="36px"
                      bg="white"
                      color={UI_TOKENS.textPrimary}
                      variant="plain"
                      boxShadow={UI_TOKENS.cardShadow}
                      _hover={{ bg: UI_TOKENS.mutedBg }}
                      onClick={() => setTab('front')}
                    >
                      <LuArrowLeft size={16} />
                    </IconButton>
                    <Text
                      fontSize={{ base: '18px', md: '22px' }}
                      fontWeight="700"
                      color={UI_TOKENS.headingColor}
                      letterSpacing="-0.02em"
                    >
                      Detalle del producto
                    </Text>
                  </HStack>

                  <Box position="relative" display="inline-flex">
                    <Button
                      size="sm"
                      h="36px"
                      px="18px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      fontSize="13px"
                      fontWeight="600"
                      gap="7px"
                      _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                      onClick={() => setTab('carrito')}
                    >
                      <LuShoppingCart size={15} />
                      Carrito
                    </Button>
                    {cartCount > 0 && (
                      <Flex
                        position="absolute"
                        top="-6px"
                        right="-6px"
                        minW="20px"
                        h="20px"
                        px="5px"
                        borderRadius="full"
                        bg="#DC2626"
                        color="white"
                        border="2px solid white"
                        boxShadow="0 2px 6px rgba(220, 38, 38, 0.35)"
                        align="center"
                        justify="center"
                        fontSize="10px"
                        fontWeight="700"
                        lineHeight="1"
                        pointerEvents="none"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {cartCount}
                      </Flex>
                    )}
                  </Box>
                </Flex>

                <Grid
                  templateColumns={{ base: '1fr', lg: '1.15fr 0.85fr' }}
                  gap="24px"
                  bg="white"
                  p={{ base: '18px', md: '26px' }}
                  borderRadius="24px"
                  border="1px solid"
                  borderColor="#F4F4F5"
                  boxShadow={UI_TOKENS.cardShadow}
                >
                  {/* Carrusel de imágenes */}
                  <Stack gap="12px">
                    <Box
                      position="relative"
                      w="full"
                      h={{ base: '260px', sm: '340px', md: '410px' }}
                      borderRadius="20px"
                      overflow="hidden"
                      bg="#FAF4EC"
                      border="1px solid"
                      borderColor="#F4F4F5"
                    >
                      <Image
                        src={activeSlide.url}
                        alt={activeSlide.nombre}
                        w="full"
                        h="full"
                        objectFit="contain"
                        bg="#FAF4EC"
                      />

                      {gallery.length > 1 && (
                        <>
                          <IconButton
                            aria-label="Imagen anterior"
                            position="absolute"
                            left="12px"
                            top="50%"
                            transform="translateY(-50%)"
                            borderRadius="full"
                            boxSize="36px"
                            minW="36px"
                            bg="rgba(255,255,255,0.88)"
                            backdropFilter="blur(6px)"
                            color={UI_TOKENS.headingColor}
                            variant="plain"
                            boxShadow="0 4px 12px rgba(0,0,0,0.14)"
                            _hover={{ bg: 'white' }}
                            onClick={() =>
                              setCarouselIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                            }
                          >
                            <LuChevronLeft size={18} />
                          </IconButton>

                          <IconButton
                            aria-label="Siguiente imagen"
                            position="absolute"
                            right="12px"
                            top="50%"
                            transform="translateY(-50%)"
                            borderRadius="full"
                            boxSize="36px"
                            minW="36px"
                            bg="rgba(255,255,255,0.88)"
                            backdropFilter="blur(6px)"
                            color={UI_TOKENS.headingColor}
                            variant="plain"
                            boxShadow="0 4px 12px rgba(0,0,0,0.14)"
                            _hover={{ bg: 'white' }}
                            onClick={() => setCarouselIdx((prev) => (prev + 1) % gallery.length)}
                          >
                            <LuChevronRight size={18} />
                          </IconButton>

                          <Badge
                            position="absolute"
                            bottom="12px"
                            right="12px"
                            borderRadius="full"
                            px="10px"
                            h="24px"
                            display="inline-flex"
                            alignItems="center"
                            bg="rgba(24,24,27,0.72)"
                            color="white"
                            fontSize="11px"
                            fontWeight="600"
                          >
                            {safeIdx + 1} / {gallery.length}
                          </Badge>
                        </>
                      )}
                    </Box>

                    {gallery.length > 1 && (
                      <HStack gap="10px" overflowX="auto" py="2px">
                        {gallery.map((img, idx) => (
                          <Box
                            key={img.id}
                            as="button"
                            w="80px"
                            h="60px"
                            borderRadius="12px"
                            overflow="hidden"
                            flexShrink={0}
                            bg="#FAF4EC"
                            border="2px solid"
                            borderColor={idx === safeIdx ? UI_TOKENS.brandOrange : '#E4E4E7'}
                            opacity={idx === safeIdx ? 1 : 0.65}
                            cursor="pointer"
                            transition="all 0.15s ease"
                            onClick={() => setCarouselIdx(idx)}
                          >
                            <Image
                              src={img.url}
                              alt={img.nombre}
                              w="full"
                              h="full"
                              objectFit="cover"
                            />
                          </Box>
                        ))}
                      </HStack>
                    )}
                  </Stack>

                  {/* Nombre, características y acción de compra */}
                  <Flex direction="column" justify="space-between" gap="20px">
                    <Stack gap="14px">
                      <HStack gap="8px" flexWrap="wrap">
                        <Badge
                          borderRadius="full"
                          px="10px"
                          h="22px"
                          display="inline-flex"
                          alignItems="center"
                          bg={UI_TOKENS.mutedBg}
                          color={UI_TOKENS.textMuted}
                          fontSize="11px"
                          fontWeight="600"
                          textTransform="none"
                        >
                          SKU: {prod.sku}
                        </Badge>
                        <Badge
                          borderRadius="full"
                          px="10px"
                          h="22px"
                          display="inline-flex"
                          alignItems="center"
                          bg={remainingStock > 0 ? UI_TOKENS.successBg : UI_TOKENS.errorBg}
                          color={remainingStock > 0 ? UI_TOKENS.successText : UI_TOKENS.errorText}
                          fontSize="11px"
                          fontWeight="600"
                          textTransform="none"
                        >
                          {remainingStock > 0
                            ? `${remainingStock} disponibles`
                            : 'Agotado'}
                        </Badge>
                      </HStack>

                      <Text
                        fontSize={{ base: '20px', md: '24px' }}
                        fontWeight="700"
                        color={UI_TOKENS.headingColor}
                        lineHeight="1.2"
                        letterSpacing="-0.02em"
                      >
                        {prod.nombre}
                      </Text>

                      <Text
                        fontSize="26px"
                        fontWeight="800"
                        color={UI_TOKENS.brandOrange}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {formatCop(prod.precio)}
                      </Text>

                      {variantOptions.length > 1 && (
                        <Box
                          p="14px 16px"
                          borderRadius="14px"
                          bg={UI_TOKENS.subCardBg}
                          border="1px solid"
                          borderColor={UI_TOKENS.border}
                        >
                          <Text
                            fontSize="12px"
                            fontWeight="700"
                            color={UI_TOKENS.headingColor}
                            mb="10px"
                          >
                            Selecciona el tipo de variante
                          </Text>
                          <Stack gap="8px">
                            {variantOptions.map((opt) => {
                              const selected = opt.id === prod.id
                              return (
                                <label
                                  key={opt.id}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '10px',
                                    padding: '10px 12px',
                                    borderRadius: '10px',
                                    cursor: 'pointer',
                                    background: selected ? UI_TOKENS.brandOrangeSoft : '#FFFFFF',
                                    border: `1px solid ${selected ? UI_TOKENS.brandOrange : UI_TOKENS.border}`,
                                  }}
                                >
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      fontSize: '13px',
                                      fontWeight: selected ? 700 : 500,
                                      color: UI_TOKENS.headingColor,
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`variant-${prod.variantGroupId}`}
                                      value={opt.id}
                                      checked={selected}
                                      onChange={() => {
                                        setSelectedProductId(opt.id)
                                        setCarouselIdx(0)
                                      }}
                                      style={{
                                        accentColor: UI_TOKENS.brandOrange,
                                        width: 16,
                                        height: 16,
                                      }}
                                    />
                                    {opt.variantLabel ?? opt.nombre}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: '13px',
                                      fontWeight: 700,
                                      color: selected ? UI_TOKENS.brandOrange : UI_TOKENS.textPrimary,
                                      fontVariantNumeric: 'tabular-nums',
                                    }}
                                  >
                                    {formatCop(opt.precio)}
                                  </span>
                                </label>
                              )
                            })}
                          </Stack>
                        </Box>
                      )}

                      <Text fontSize="14px" color={UI_TOKENS.textMuted} lineHeight="1.55">
                        {prod.descripcion}
                      </Text>

                      <Box pt="10px" borderTop="1px solid" borderColor="#F4F4F5">
                        <Text
                          fontSize="13px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          mb="10px"
                        >
                          Características del producto
                        </Text>
                        <Stack gap="8px">
                          {specs.map((item) => (
                            <HStack key={item} align="flex-start" gap="8px">
                              <Flex
                                boxSize="18px"
                                minW="18px"
                                borderRadius="full"
                                bg={UI_TOKENS.brandOrangeSoft}
                                color={UI_TOKENS.brandOrange}
                                align="center"
                                justify="center"
                                mt="2px"
                              >
                                <LuCheck size={11} />
                              </Flex>
                              <Text
                                fontSize="13px"
                                color={UI_TOKENS.textPrimary}
                                lineHeight="1.45"
                              >
                                {item}
                              </Text>
                            </HStack>
                          ))}
                        </Stack>
                      </Box>
                    </Stack>

                    <Stack gap="12px" pt="14px" borderTop="1px solid" borderColor="#F4F4F5">
                      <Flex justify="space-between" align="center">
                        <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
                          Cantidad{inCartQty > 0 ? ` · En carrito: ${inCartQty}` : ''}
                        </Text>
                        <HStack bg="#F4F4F5" borderRadius="full" h="34px" px="6px" gap="6px">
                          <IconButton
                            aria-label="Disminuir cantidad"
                            size="2xs"
                            boxSize="24px"
                            minW="24px"
                            borderRadius="full"
                            variant="plain"
                            disabled={draftQty <= 1}
                            _hover={{ bg: 'white' }}
                            onClick={() =>
                              setCatalogQtyDraft((prev) => ({
                                ...prev,
                                [prod.id]: Math.max(1, (prev[prod.id] || 1) - 1),
                              }))
                            }
                          >
                            <LuMinus size={13} />
                          </IconButton>
                          <Text
                            fontSize="13px"
                            fontWeight="700"
                            minW="24px"
                            textAlign="center"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {draftQty}
                          </Text>
                          <IconButton
                            aria-label="Aumentar cantidad"
                            size="2xs"
                            boxSize="24px"
                            minW="24px"
                            borderRadius="full"
                            variant="plain"
                            disabled={draftQty >= remainingStock}
                            _hover={{ bg: 'white' }}
                            onClick={() =>
                              setCatalogQtyDraft((prev) => ({
                                ...prev,
                                [prod.id]: Math.min(remainingStock, (prev[prod.id] || 1) + 1),
                              }))
                            }
                          >
                            <LuPlus size={13} />
                          </IconButton>
                        </HStack>
                      </Flex>

                      <Button
                        w="full"
                        h="42px"
                        borderRadius="full"
                        bg={UI_TOKENS.brandOrange}
                        color="white"
                        fontSize="14px"
                        fontWeight="600"
                        disabled={remainingStock <= 0}
                        _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                        onClick={() => {
                          const qtyToAdd = Math.max(1, draftQty)
                          if (inCartQty + qtyToAdd > prod.stock) {
                            toaster.create({
                              title: 'Límite de stock alcanzado',
                              description: `Solo hay ${remainingStock} unidad(es) disponible(s).`,
                              type: 'warning',
                            })
                            return
                          }
                          setCart((prev) => ({ ...prev, [prod.id]: inCartQty + qtyToAdd }))
                          setCatalogQtyDraft((prev) => ({ ...prev, [prod.id]: 1 }))
                          toaster.create({
                            title: 'Añadido al carrito',
                            description: `${qtyToAdd}× ${prod.nombre}`,
                            type: 'success',
                          })
                        }}
                      >
                        Añadir al carrito
                      </Button>
                    </Stack>
                  </Flex>
                </Grid>
              </Stack>
            )
          })()}

          {/* 2. CARRITO (VACÍO Y CON PRODUCTOS · DOS COLUMNAS) */}
          {tab === 'carrito' && (
            <Stack gap="20px" flex="1">
              <Flex justify="space-between" align="center" gap="14px" flexWrap="wrap" flexShrink={0}>
                <HStack gap="12px" align="center">
                  <IconButton
                    aria-label="Volver a la tienda"
                    borderRadius="full"
                    boxSize="36px"
                    minW="36px"
                    bg="white"
                    color={UI_TOKENS.textPrimary}
                    variant="plain"
                    boxShadow={UI_TOKENS.cardShadow}
                    _hover={{ bg: UI_TOKENS.mutedBg }}
                    onClick={() => setTab('front')}
                  >
                    <LuArrowLeft size={16} />
                  </IconButton>

                  <Text
                    fontSize={{ base: '20px', md: '24px' }}
                    fontWeight="700"
                    color={UI_TOKENS.headingColor}
                    letterSpacing="-0.02em"
                  >
                    Carrito
                  </Text>
                </HStack>
              </Flex>

              {cartItems.length === 0 ? (
                <Flex
                  flex="1"
                  minH="calc(100dvh - 176px)"
                  bg="white"
                  borderRadius="24px"
                  border="1px solid"
                  borderColor="#F4F4F5"
                  boxShadow={UI_TOKENS.cardShadow}
                  py={{ base: '48px', md: '64px' }}
                  px="24px"
                  direction="column"
                  align="center"
                  justify="center"
                  textAlign="center"
                  gap="18px"
                >
                  <EmptyCartIllustration />

                  <Text
                    fontSize={{ base: '20px', md: '24px' }}
                    fontWeight="700"
                    color={UI_TOKENS.textPrimary}
                    letterSpacing="-0.02em"
                    mt="4px"
                  >
                    Aun no tienes productos en tu carrito
                  </Text>

                  <Button
                    h="38px"
                    px="22px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="13px"
                    fontWeight="600"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() => setTab('front')}
                  >
                    Ir a la tienda
                  </Button>
                </Flex>
              ) : (
                <Grid
                  templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }}
                  gap="20px"
                  alignItems="start"
                >
                  {/* Columna izquierda: Productos en el carrito */}
                  <GridItem colSpan={{ base: 1, lg: 2 }}>
                    <Box
                      bg="white"
                      p={{ base: '18px', md: '24px' }}
                      borderRadius="24px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Box bg="#F4F4F5" borderRadius="10px" px="14px" py="9px" mb="18px">
                        <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                          Productos ({cartCount})
                        </Text>
                      </Box>

                      <Stack gap="18px">
                        {cartItems.map((it, idx) => {
                          const matchedProd = campana.productos.find((p) => p.id === it.productId)
                          return (
                            <Flex
                              key={it.productId}
                              justify="space-between"
                              align="center"
                              gap="16px"
                              flexWrap="wrap"
                              pb={idx < cartItems.length - 1 ? '18px' : '0'}
                              borderBottom={idx < cartItems.length - 1 ? '1px solid' : 'none'}
                              borderColor="#F4F4F5"
                            >
                              <HStack gap="16px" align="center" minW={0} flex="1">
                                <Box
                                  boxSize="76px"
                                  borderRadius="14px"
                                  overflow="hidden"
                                  flexShrink={0}
                                  bg="#FAF4EC"
                                  border="1px solid"
                                  borderColor="#F4F4F5"
                                >
                                  <Image
                                    src={getFeaturedProductImageUrl(matchedProd, saboresCardBg)}
                                    alt={it.nombre}
                                    w="full"
                                    h="full"
                                    objectFit="cover"
                                  />
                                </Box>

                                <Box minW={0}>
                                  <Text
                                    fontSize="15px"
                                    fontWeight="700"
                                    color={UI_TOKENS.textPrimary}
                                    lineHeight="1.25"
                                  >
                                    {it.nombre}
                                  </Text>
                                  <Text fontSize="12px" color={UI_TOKENS.textMuted} mt="2px">
                                    {extractProductSubtitle(matchedProd)} · {formatCop(it.precioUnitario)} c/u
                                  </Text>

                                  <HStack gap="10px" mt="10px" align="center" flexWrap="wrap">
                                    <Text fontSize="13px" color={UI_TOKENS.textMuted}>
                                      Cantidad:
                                      <Text
                                        as="span"
                                        fontWeight="600"
                                        color={UI_TOKENS.headingColor}
                                        ml="8px"
                                      >
                                        {it.cantidad}
                                      </Text>
                                    </Text>

                                    <HStack bg="#F4F4F5" borderRadius="full" h="26px" px="4px" gap="3px">
                                      <IconButton
                                        aria-label="Restar unidad"
                                        size="2xs"
                                        boxSize="20px"
                                        minW="20px"
                                        borderRadius="full"
                                        variant="plain"
                                        onClick={() =>
                                          setCart((prev) => ({
                                            ...prev,
                                            [it.productId]: Math.max(0, (prev[it.productId] ?? 1) - 1),
                                          }))
                                        }
                                      >
                                        <LuMinus size={11} />
                                      </IconButton>
                                      <IconButton
                                        aria-label="Sumar unidad"
                                        size="2xs"
                                        boxSize="20px"
                                        minW="20px"
                                        borderRadius="full"
                                        variant="plain"
                                        onClick={() => {
                                          if (matchedProd && it.cantidad + 1 > matchedProd.stock) return
                                          setCart((prev) => ({
                                            ...prev,
                                            [it.productId]: it.cantidad + 1,
                                          }))
                                        }}
                                      >
                                        <LuPlus size={11} />
                                      </IconButton>
                                    </HStack>
                                  </HStack>
                                </Box>
                              </HStack>

                              <HStack gap="12px" align="center" flexShrink={0}>
                                <Text
                                  fontSize="17px"
                                  fontWeight="700"
                                  color={UI_TOKENS.textPrimary}
                                  style={{ fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {formatCop(it.precioUnitario * it.cantidad)}
                                </Text>

                                <IconButton
                                  aria-label="Borrar producto del carrito"
                                  size="xs"
                                  boxSize="32px"
                                  minW="32px"
                                  borderRadius="8px"
                                  variant="plain"
                                  bg={UI_TOKENS.mutedBg}
                                  color={UI_TOKENS.textMuted}
                                  _hover={{ bg: UI_TOKENS.errorBg, color: UI_TOKENS.errorText }}
                                  onClick={() =>
                                    setCart((prev) => ({
                                      ...prev,
                                      [it.productId]: 0,
                                    }))
                                  }
                                >
                                  <LuTrash2 size={14} />
                                </IconButton>
                              </HStack>
                            </Flex>
                          )
                        })}
                      </Stack>
                    </Box>
                  </GridItem>

                  {/* Columna derecha: Resumen de la compra */}
                  <GridItem colSpan={1}>
                    <Box
                      bg="white"
                      p="22px"
                      borderRadius="24px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Box bg="#F4F4F5" borderRadius="10px" px="14px" py="9px" mb="16px">
                        <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                          Resumen de la compra
                        </Text>
                      </Box>

                      <Stack gap="10px" fontSize="13px" mb="18px">
                        <Flex justify="space-between" align="center">
                          <Text color={UI_TOKENS.textMuted}>Subtotal</Text>
                          <Text
                            fontWeight="600"
                            color={UI_TOKENS.textPrimary}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(cartOnlyTotals.subtotal)}
                          </Text>
                        </Flex>

                        <Flex justify="space-between" align="center">
                          <Text color={UI_TOKENS.textMuted}>Impuestos</Text>
                          <Text
                            fontWeight="600"
                            color={UI_TOKENS.textPrimary}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(cartOnlyTotals.impuestos)}
                          </Text>
                        </Flex>

                        <Flex
                          justify="space-between"
                          align="center"
                          pt="12px"
                          mt="2px"
                          borderTop="1px solid"
                          borderColor={UI_TOKENS.border}
                        >
                          <Text fontWeight="700" color={UI_TOKENS.headingColor}>
                            Total
                          </Text>
                          <Text
                            fontSize="19px"
                            fontWeight="700"
                            color={UI_TOKENS.brandOrange}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCop(cartOnlyTotals.total)}
                          </Text>
                        </Flex>
                      </Stack>

                      <Stack gap="10px">
                        <Button
                          w="full"
                          h="40px"
                          borderRadius="full"
                          bg={UI_TOKENS.brandOrange}
                          color="white"
                          fontSize="13px"
                          fontWeight="600"
                          _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                          onClick={() => {
                            setCheckoutError('')
                            setTab('formulario')
                          }}
                        >
                          Continuar con el pedido
                        </Button>

                        <Button
                          w="full"
                          h="38px"
                          borderRadius="full"
                          variant="plain"
                          bg={UI_TOKENS.mutedBg}
                          color={UI_TOKENS.textPrimary}
                          fontSize="13px"
                          fontWeight="600"
                          _hover={{ bg: '#E4E4E7' }}
                          onClick={() => setTab('front')}
                        >
                          Seguir comprando
                        </Button>
                      </Stack>
                    </Box>
                  </GridItem>
                </Grid>
              )}
            </Stack>
          )}

          {/* 3. FORMULARIO DE CHECKOUT */}
          {tab === 'formulario' && (
            <Stack gap="20px">
              <Flex justify="space-between" align="center" gap="14px" flexWrap="wrap">
                <HStack gap="12px" align="center">
                  <IconButton
                    aria-label="Volver al carrito"
                    borderRadius="full"
                    boxSize="36px"
                    minW="36px"
                    bg="white"
                    color={UI_TOKENS.textPrimary}
                    variant="plain"
                    boxShadow={UI_TOKENS.cardShadow}
                    _hover={{ bg: UI_TOKENS.mutedBg }}
                    onClick={() => setTab('carrito')}
                  >
                    <LuArrowLeft size={16} />
                  </IconButton>

                  <Text
                    fontSize={{ base: '20px', md: '24px' }}
                    fontWeight="700"
                    color={UI_TOKENS.headingColor}
                    letterSpacing="-0.02em"
                  >
                    Finalizar compra
                  </Text>
                </HStack>
              </Flex>

              <Grid
                templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }}
                gap="20px"
                alignItems="start"
              >
                <GridItem colSpan={{ base: 1, lg: 2 }}>
                  <Box
                    bg="white"
                    p={{ base: '18px', md: '24px' }}
                    borderRadius="24px"
                    border="1px solid"
                    borderColor="#F4F4F5"
                    boxShadow={UI_TOKENS.cardShadow}
                  >
                    <Stack gap="18px">
                      {checkoutError && (
                        <Flex
                          p="10px 14px"
                          borderRadius="12px"
                          bg={UI_TOKENS.errorBg}
                          color={UI_TOKENS.errorText}
                          fontSize="12px"
                          fontWeight="600"
                          align="center"
                          gap="8px"
                        >
                          <LuShieldAlert size={15} />
                          <Text as="span">{checkoutError}</Text>
                        </Flex>
                      )}

                      <Box bg="#F4F4F5" borderRadius="10px" px="14px" py="9px">
                        <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                          Datos de facturación
                        </Text>
                      </Box>

                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="14px">
                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Nombre Completo
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="María Camila Ríos"
                            value={buyerForm.nombreCompleto}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, nombreCompleto: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Razón Social
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="EDS Primax"
                            value={buyerForm.razonSocial}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, razonSocial: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            NIT
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="8459671123-5"
                            value={buyerForm.nit}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, nit: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Correo electrónico
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="maria.ca@example.com"
                            value={buyerForm.correo}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, correo: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Celular
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="3156265940"
                            value={buyerForm.celular}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, celular: e.target.value })
                            }}
                          />
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Departamento
                          </Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...MODAL_SELECT_PROPS}
                              value={buyerForm.departamento}
                              onChange={(e) => {
                                const dep = e.target.value
                                setCheckoutError('')
                                setBuyerForm({
                                  ...buyerForm,
                                  departamento: dep,
                                  ciudad: DEPARTAMENTOS_COLOMBIA[dep]?.[0] ?? '',
                                })
                              }}
                            >
                              {Object.keys(DEPARTAMENTOS_COLOMBIA).map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Ciudad
                          </Text>
                          <NativeSelect.Root>
                            <NativeSelect.Field
                              {...MODAL_SELECT_PROPS}
                              value={buyerForm.ciudad}
                              onChange={(e) => {
                                setCheckoutError('')
                                setBuyerForm({ ...buyerForm, ciudad: e.target.value })
                              }}
                            >
                              <option value="">Selecciona ciudad...</option>
                              {billingCities.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                          </NativeSelect.Root>
                        </Box>

                        <Box>
                          <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                            Dirección
                          </Text>
                          <Input
                            {...INPUT_PROPS}
                            placeholder="Av. Paseo de la República 5789"
                            value={buyerForm.direccion}
                            onChange={(e) => {
                              setCheckoutError('')
                              setBuyerForm({ ...buyerForm, direccion: e.target.value })
                            }}
                          />
                        </Box>
                      </SimpleGrid>

                      {/* Checkbox: Enviar a una dirección diferente */}
                      <Box pt="4px">
                        <Checkbox.Root
                          size="sm"
                          colorPalette="orange"
                          checked={buyerForm.enviarDireccionDiferente}
                          onCheckedChange={(e) => {
                            setCheckoutError('')
                            setBuyerForm({
                              ...buyerForm,
                              enviarDireccionDiferente: Boolean(e.checked),
                            })
                          }}
                        >
                          <Checkbox.HiddenInput />
                          <Checkbox.Control borderRadius="4px">
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          <Checkbox.Label
                            fontSize="13px"
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                          >
                            Enviar a una dirección diferente
                          </Checkbox.Label>
                        </Checkbox.Root>
                      </Box>

                      {/* Campos condicionales si se presiona "Enviar a una dirección diferente" */}
                      {buyerForm.enviarDireccionDiferente && (
                        <Stack
                          gap="14px"
                          p="18px"
                          borderRadius="16px"
                          bg="#FAFAFA"
                          border="1px solid"
                          borderColor="#E4E4E7"
                        >
                          <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                            Datos de envío
                          </Text>

                          <SimpleGrid columns={{ base: 1, sm: 2 }} gap="14px">
                            <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Correo electrónico
                              </Text>
                              <Input
                                {...INPUT_PROPS}
                                placeholder="recepcion.eds@example.com"
                                value={buyerForm.envioCorreo}
                                onChange={(e) => {
                                  setCheckoutError('')
                                  setBuyerForm({ ...buyerForm, envioCorreo: e.target.value })
                                }}
                              />
                            </Box>

                            <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Celular
                              </Text>
                              <Input
                                {...INPUT_PROPS}
                                placeholder="3156265940"
                                value={buyerForm.envioCelular}
                                onChange={(e) => {
                                  setCheckoutError('')
                                  setBuyerForm({ ...buyerForm, envioCelular: e.target.value })
                                }}
                              />
                            </Box>

                            <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Departamento
                              </Text>
                              <NativeSelect.Root>
                                <NativeSelect.Field
                                  {...MODAL_SELECT_PROPS}
                                  value={buyerForm.envioDepartamento}
                                  onChange={(e) => {
                                    const dep = e.target.value
                                    setCheckoutError('')
                                    setBuyerForm({
                                      ...buyerForm,
                                      envioDepartamento: dep,
                                      envioCiudad: DEPARTAMENTOS_COLOMBIA[dep]?.[0] ?? '',
                                    })
                                  }}
                                >
                                  {Object.keys(DEPARTAMENTOS_COLOMBIA).map((d) => (
                                    <option key={d} value={d}>
                                      {d}
                                    </option>
                                  ))}
                                </NativeSelect.Field>
                                <NativeSelect.Indicator />
                              </NativeSelect.Root>
                            </Box>

                            <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Ciudad
                              </Text>
                              <NativeSelect.Root>
                                <NativeSelect.Field
                                  {...MODAL_SELECT_PROPS}
                                  value={buyerForm.envioCiudad}
                                  onChange={(e) => {
                                    setCheckoutError('')
                                    setBuyerForm({ ...buyerForm, envioCiudad: e.target.value })
                                  }}
                                >
                                  <option value="">Selecciona ciudad...</option>
                                  {shippingCities.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </NativeSelect.Field>
                                <NativeSelect.Indicator />
                              </NativeSelect.Root>
                            </Box>

                            <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Dirección
                              </Text>
                              <Input
                                {...INPUT_PROPS}
                                placeholder="Dirección exacta de entrega"
                                value={buyerForm.envioDireccion}
                                onChange={(e) => {
                                  setCheckoutError('')
                                  setBuyerForm({ ...buyerForm, envioDireccion: e.target.value })
                                }}
                              />
                            </Box>

                            <Box
                      p="14px 16px"
                      borderRadius="12px"
                      bg={buyerForm.esPedidoInterno ? UI_TOKENS.brandOrangeSoft : UI_TOKENS.subCardBg}
                      border="1px solid"
                      borderColor={buyerForm.esPedidoInterno ? UI_TOKENS.brandOrange : UI_TOKENS.border}
                    >
                      <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor} mb="10px">
                        ¿Es un pedido interno?
                      </Text>
                      <HStack gap="20px" flexWrap="wrap">
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: buyerForm.esPedidoInterno ? 600 : 400,
                            color: UI_TOKENS.textPrimary,
                          }}
                        >
                          <input
                            type="radio"
                            name="esPedidoInterno"
                            value="si"
                            checked={buyerForm.esPedidoInterno === true}
                            onChange={() =>
                              setBuyerForm({ ...buyerForm, esPedidoInterno: true })
                            }
                            style={{ accentColor: UI_TOKENS.brandOrange, width: 16, height: 16 }}
                          />
                          Sí (envío gratis)
                        </label>

                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: !buyerForm.esPedidoInterno ? 600 : 400,
                            color: UI_TOKENS.textPrimary,
                          }}
                        >
                          <input
                            type="radio"
                            name="esPedidoInterno"
                            value="no"
                            checked={buyerForm.esPedidoInterno === false}
                            onChange={() =>
                              setBuyerForm({ ...buyerForm, esPedidoInterno: false })
                            }
                            style={{ accentColor: UI_TOKENS.brandOrange, width: 16, height: 16 }}
                          />
                          No (aplican tarifas de envío)
                        </label>
                      </HStack>
                    </Box>

                    <Box>
                              <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.headingColor} mb="5px">
                                Notas del envío
                              </Text>
                              <Input
                                {...INPUT_PROPS}
                                placeholder="Indicaciones adicionales para la entrega"
                                value={buyerForm.notasEnvio}
                                onChange={(e) => {
                                  setCheckoutError('')
                                  setBuyerForm({ ...buyerForm, notasEnvio: e.target.value })
                                }}
                              />
                            </Box>
                          </SimpleGrid>
                        </Stack>
                      )}

                      {/* Checkboxes legales obligatorios */}
                      <Stack
                        gap="12px"
                        pt="12px"
                        borderTop="1px solid"
                        borderColor={UI_TOKENS.rowBorder}
                      >
                        <Checkbox.Root
                          size="sm"
                          colorPalette="orange"
                          alignItems="flex-start"
                          checked={buyerForm.aceptaTerminosPromocion}
                          onCheckedChange={(e) => {
                            setCheckoutError('')
                            setBuyerForm({
                              ...buyerForm,
                              aceptaTerminosPromocion: Boolean(e.checked),
                            })
                          }}
                        >
                          <Checkbox.HiddenInput />
                          <Checkbox.Control borderRadius="4px" mt="2px">
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          <Checkbox.Label
                            fontSize="13px"
                            color={UI_TOKENS.headingColor}
                            lineHeight="1.45"
                          >
                            He leído y acepto los{' '}
                            <Text
                              as="span"
                              color={UI_TOKENS.brandBlue}
                              fontWeight="600"
                              textDecoration="underline"
                            >
                              Términos y condiciones de la promoción.
                            </Text>
                          </Checkbox.Label>
                        </Checkbox.Root>

                        <Checkbox.Root
                          size="sm"
                          colorPalette="orange"
                          alignItems="flex-start"
                          checked={buyerForm.autorizaDatosPersonales}
                          onCheckedChange={(e) => {
                            setCheckoutError('')
                            setBuyerForm({
                              ...buyerForm,
                              autorizaDatosPersonales: Boolean(e.checked),
                            })
                          }}
                        >
                          <Checkbox.HiddenInput />
                          <Checkbox.Control borderRadius="4px" mt="2px">
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          <Checkbox.Label
                            fontSize="13px"
                            color={UI_TOKENS.headingColor}
                            lineHeight="1.45"
                          >
                            He leído y autorizo el tratamiento de mis datos personales en los
                            términos que aparecen a continuación:{' '}
                            <Text
                              as="span"
                              color={UI_TOKENS.brandBlue}
                              fontWeight="600"
                              textDecoration="underline"
                            >
                              Autorización de uso de datos personales
                            </Text>
                          </Checkbox.Label>
                        </Checkbox.Root>
                      </Stack>
                    </Stack>
                  </Box>
                </GridItem>

                <GridItem colSpan={1}>
                  <Box
                    bg="white"
                    p="22px"
                    borderRadius="24px"
                    border="1px solid"
                    borderColor="#F4F4F5"
                    boxShadow={UI_TOKENS.cardShadow}
                  >
                    <Box bg="#F4F4F5" borderRadius="10px" px="14px" py="9px" mb="14px">
                      <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                        Tu orden
                      </Text>
                    </Box>

                    <Stack gap="10px" fontSize="13px" mb="16px">
                      {cartItems.map((it) => (
                        <Flex key={it.productId} justify="space-between" gap={2}>
                          <Text color={UI_TOKENS.textPrimary} truncate>
                            {it.cantidad}x {it.nombre}
                          </Text>
                          <Text fontWeight="600" flexShrink={0}>
                            {formatCop(it.precioUnitario * it.cantidad)}
                          </Text>
                        </Flex>
                      ))}

                      <Flex
                        justify="space-between"
                        pt="10px"
                        borderTop="1px solid"
                        borderColor="#F4F4F5"
                      >
                        <Text color={UI_TOKENS.textMuted}>Subtotal</Text>
                        <Text fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatCop(checkoutTotals.subtotal)}
                        </Text>
                      </Flex>
                      <Box>
                        <Flex justify="space-between" align="center" gap="8px">
                          <Text color={UI_TOKENS.textMuted}>Costo de envío</Text>
                          <Text
                            fontWeight="600"
                            color={
                              buyerForm.esPedidoInterno
                                ? '#16A34A'
                                : autoShipping.ready
                                  ? UI_TOKENS.textPrimary
                                  : UI_TOKENS.textSubtle
                            }
                            fontSize={buyerForm.esPedidoInterno || autoShipping.ready ? '13px' : '12px'}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {buyerForm.esPedidoInterno
                              ? 'Gratis ($0)'
                              : autoShipping.ready
                                ? formatCop(checkoutTotals.costoEnvio)
                                : 'Completa destino'}
                          </Text>
                        </Flex>
                        <Text fontSize="11px" color={UI_TOKENS.textSubtle} mt="2px">
                          {buyerForm.esPedidoInterno
                            ? 'Pedido interno: no aplica costo de envío'
                            : autoShipping.ready
                              ? `Calculado para ${autoShipping.etiquetaDestino}`
                              : buyerForm.enviarDireccionDiferente
                                ? 'Selecciona departamento y ciudad de envío'
                                : 'Ingresa departamento, ciudad y dirección'}
                        </Text>
                      </Box>
                      <Flex justify="space-between">
                        <Text color={UI_TOKENS.textMuted}>Impuestos</Text>
                        <Text fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatCop(checkoutTotals.impuestos)}
                        </Text>
                      </Flex>
                      <Flex
                        justify="space-between"
                        pt="10px"
                        borderTop="1px solid"
                        borderColor={UI_TOKENS.border}
                      >
                        <Text fontWeight="700" color={UI_TOKENS.headingColor}>
                          Total
                        </Text>
                        <Text
                          fontWeight="700"
                          fontSize="18px"
                          color={UI_TOKENS.brandOrange}
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {formatCop(checkoutTotals.total)}
                        </Text>
                      </Flex>
                    </Stack>

                    <Button
                      w="full"
                      h="40px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      fontWeight="600"
                      fontSize="13px"
                      _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                      onClick={handleCreateOrderFromCheckout}
                    >
                      Confirmar pedido
                    </Button>
                  </Box>
                </GridItem>
              </Grid>
            </Stack>
          )}

          {/* 4. RESUMEN DEL PEDIDO */}
          {tab === 'resumen' && (
            <Stack gap="20px">
              <Flex justify="space-between" align="center" gap="14px" flexWrap="wrap">
                <HStack gap="12px" align="center">
                  <IconButton
                    aria-label="Volver a la tienda"
                    borderRadius="full"
                    boxSize="36px"
                    minW="36px"
                    bg="white"
                    color={UI_TOKENS.textPrimary}
                    variant="plain"
                    boxShadow={UI_TOKENS.cardShadow}
                    _hover={{ bg: UI_TOKENS.mutedBg }}
                    onClick={() => setTab('front')}
                  >
                    <LuArrowLeft size={16} />
                  </IconButton>

                  <Text
                    fontSize={{ base: '20px', md: '24px' }}
                    fontWeight="700"
                    color={UI_TOKENS.headingColor}
                    letterSpacing="-0.02em"
                  >
                    Resumen del pedido
                  </Text>
                </HStack>

                <HStack gap="10px">
                  <Button
                    size="sm"
                    h="36px"
                    px="16px"
                    borderRadius="full"
                    variant="plain"
                    bg="white"
                    color={UI_TOKENS.textPrimary}
                    fontSize="13px"
                    fontWeight="600"
                    boxShadow={UI_TOKENS.cardShadow}
                    _hover={{ bg: UI_TOKENS.mutedBg }}
                    onClick={() => setTab('ordenes')}
                  >
                    Ver en órdenes
                  </Button>

                  <Button
                    size="sm"
                    h="36px"
                    px="18px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="13px"
                    fontWeight="600"
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() => setTab('front')}
                  >
                    Seguir comprando
                  </Button>
                </HStack>
              </Flex>

              {(() => {
                const summaryOrder = lastCreatedOrder ?? campana.ordenes[0]
                if (!summaryOrder) {
                  return (
                    <Box bg="white" p="32px" borderRadius="24px" textAlign="center">
                      <Text fontSize="14px" color={UI_TOKENS.textMuted}>
                        No hay un pedido reciente para mostrar.
                      </Text>
                    </Box>
                  )
                }

                return (
                  <Stack gap="18px">
                    <SimpleGrid columns={{ base: 1, lg: 2 }} gap="18px">
                      {/* Tarjeta Datos de facturación */}
                      <Box
                        bg="white"
                        p="22px"
                        borderRadius="22px"
                        border="1px solid"
                        borderColor="#F4F4F5"
                        boxShadow={UI_TOKENS.cardShadow}
                      >
                        <Box bg="#F4F4F5" borderRadius="10px" px="16px" py="10px" mb="18px">
                          <Text fontSize="14px" fontWeight="600" color={UI_TOKENS.headingColor}>
                            Datos de facturación
                          </Text>
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="28px" rowGap="16px">
                          <OrderDetailField
                            label="Nombre Completo"
                            value={summaryOrder.nombreCompleto}
                          />
                          <OrderDetailField label="Celular" value={summaryOrder.celular} />
                          <OrderDetailField
                            label="Razón Social"
                            value={summaryOrder.razonSocial}
                          />
                          <OrderDetailField
                            label="Dirección"
                            value={summaryOrder.direccion}
                            truncateText
                          />
                          <OrderDetailField label="NIT" value={summaryOrder.nit} />
                          <OrderDetailField label="Ciudad" value={summaryOrder.ciudad} />
                          <OrderDetailField
                            label="Correo electrónico"
                            value={summaryOrder.correo}
                            truncateText
                          />
                          <OrderDetailField
                            label="Departamento"
                            value={summaryOrder.departamento}
                          />
                        </SimpleGrid>
                      </Box>

                      {/* Tarjeta Datos de envío */}
                      <Box
                        bg="white"
                        p="22px"
                        borderRadius="22px"
                        border="1px solid"
                        borderColor="#F4F4F5"
                        boxShadow={UI_TOKENS.cardShadow}
                      >
                        <Box bg="#F4F4F5" borderRadius="10px" px="16px" py="10px" mb="18px">
                          <Text fontSize="14px" fontWeight="600" color={UI_TOKENS.headingColor}>
                            Datos de envío
                          </Text>
                        </Box>

                        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="28px" rowGap="16px">
                          <OrderDetailField
                            label="Nombre Completo"
                            value={summaryOrder.nombreCompleto}
                          />
                          <OrderDetailField
                            label="Ciudad"
                            value={summaryOrder.envioCiudad || summaryOrder.ciudad}
                          />
                          <OrderDetailField
                            label="Correo electrónico"
                            value={summaryOrder.envioCorreo || summaryOrder.correo}
                            truncateText
                          />
                          <OrderDetailField
                            label="Departamento"
                            value={summaryOrder.envioDepartamento || summaryOrder.departamento}
                          />
                          <OrderDetailField
                            label="Celular"
                            value={summaryOrder.envioCelular || summaryOrder.celular}
                          />
                          <OrderDetailField
                            label="Notas de envío"
                            value={summaryOrder.observaciones || 'Notas'}
                            truncateText
                          />
                          <OrderDetailField
                            label="Dirección"
                            value={summaryOrder.envioDireccion || summaryOrder.direccion}
                            truncateText
                          />
                        </SimpleGrid>
                      </Box>
                    </SimpleGrid>

                    {/* Tarjeta Tu orden */}
                    <Box
                      bg="white"
                      p="22px"
                      borderRadius="22px"
                      border="1px solid"
                      borderColor="#F4F4F5"
                      boxShadow={UI_TOKENS.cardShadow}
                    >
                      <Box bg="#F4F4F5" borderRadius="10px" px="16px" py="10px" mb="20px">
                        <Text fontSize="14px" fontWeight="600" color={UI_TOKENS.headingColor}>
                          Tu orden
                        </Text>
                      </Box>

                      <Stack gap="18px">
                        {summaryOrder.items.map((it) => {
                          const matchedProd = campana.productos.find(
                            (p) => p.id === it.productId,
                          )
                          return (
                            <Flex
                              key={it.productId}
                              justify="space-between"
                              align="center"
                              gap="16px"
                              flexWrap="wrap"
                            >
                              <HStack gap="16px" align="center" minW={0}>
                                <Box
                                  boxSize="74px"
                                  borderRadius="14px"
                                  overflow="hidden"
                                  flexShrink={0}
                                  bg="#FAF4EC"
                                  border="1px solid"
                                  borderColor="#F4F4F5"
                                >
                                  <Image
                                    src={getFeaturedProductImageUrl(matchedProd, saboresCardBg)}
                                    alt={it.nombre}
                                    w="full"
                                    h="full"
                                    objectFit="cover"
                                  />
                                </Box>

                                <Box minW={0}>
                                  <Text
                                    fontSize="16px"
                                    fontWeight="700"
                                    color={UI_TOKENS.textPrimary}
                                  >
                                    {it.nombre}
                                  </Text>
                                  <Text fontSize="12px" color={UI_TOKENS.textMuted} mt="2px">
                                    {extractProductSubtitle(matchedProd)}
                                  </Text>
                                  <Text fontSize="13px" color={UI_TOKENS.textMuted} mt="8px">
                                    Cantidad:
                                    <Text
                                      as="span"
                                      fontWeight="600"
                                      color={UI_TOKENS.headingColor}
                                      ml="8px"
                                    >
                                      {it.cantidad}
                                    </Text>
                                  </Text>
                                </Box>
                              </HStack>

                              <Text
                                fontSize="18px"
                                fontWeight="700"
                                color={UI_TOKENS.textPrimary}
                                style={{ fontVariantNumeric: 'tabular-nums' }}
                              >
                                {formatCop(it.precioUnitario * it.cantidad)}
                              </Text>
                            </Flex>
                          )
                        })}

                        <Box
                          bg="#FAFAFA"
                          borderRadius="16px"
                          p={{ base: '16px', md: '24px' }}
                          mt="4px"
                        >
                          <Box w={{ base: 'full', md: '360px' }} ml="auto">
                            <Stack gap="10px" fontSize="14px">
                              <Flex justify="space-between" align="center">
                                <Text color={UI_TOKENS.textMuted}>Subtotal</Text>
                                <Text
                                  fontWeight="600"
                                  color={UI_TOKENS.textPrimary}
                                  style={{ fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {formatCop(summaryOrder.subtotal)}
                                </Text>
                              </Flex>

                              <Flex justify="space-between" align="center">
                                <Text color={UI_TOKENS.textMuted}>Costo estimado de envio</Text>
                                <Text
                                  fontWeight="600"
                                  color={UI_TOKENS.textPrimary}
                                  style={{ fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {formatCop(summaryOrder.costoEnvio)}
                                </Text>
                              </Flex>

                              <Flex justify="space-between" align="center">
                                <Text color={UI_TOKENS.textMuted}>Impuestos</Text>
                                <Text
                                  fontWeight="600"
                                  color={UI_TOKENS.textPrimary}
                                  style={{ fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {formatCop(summaryOrder.impuestos)}
                                </Text>
                              </Flex>
                            </Stack>

                            <Box borderTop="1px solid" borderColor="#E4E4E7" my="14px" />

                            <Flex justify="space-between" align="center">
                              <Text fontSize="15px" color={UI_TOKENS.textMuted}>
                                Total
                              </Text>
                              <Text
                                fontSize="20px"
                                fontWeight="700"
                                color={UI_TOKENS.brandOrange}
                                style={{ fontVariantNumeric: 'tabular-nums' }}
                              >
                                {formatCop(summaryOrder.total)}
                              </Text>
                            </Flex>
                          </Box>
                        </Box>
                      </Stack>
                    </Box>
                  </Stack>
                )
              })()}
            </Stack>
          )}
        </Stack>
      ) : (
        /* =====================================================================
           PANEL ADMINISTRATIVO DE TIENDA (Dashboard / Ordenes / Inventario / Envíos)
           ===================================================================== */
        <Box
          bg="white"
          p={{ base: '16px', md: '24px' }}
          borderRadius="24px"
          border="1px solid"
          borderColor="#F4F4F5"
          boxShadow={UI_TOKENS.cardShadow}
        >
          <Stack gap="20px">
            <Flex justify="space-between" align="center" gap="12px" flexWrap="wrap">
              <HStack
                bg="#F4F4F5"
                p="4px"
                borderRadius="full"
                gap="2px"
                display="inline-flex"
                flexWrap="wrap"
              >
                {adminTabs.map((t) => {
                  const active = tab === t.id
                  return (
                    <Button
                      key={t.id}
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
                      onClick={() => setTab(t.id)}
                    >
                      {t.label}
                    </Button>
                  )
                })}
              </HStack>

              <HStack gap="8px" align="center" flexWrap="wrap">
                {currentFilterCount > 0 && (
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
                    onClick={clearCurrentTabFilters}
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
                  onClick={openCurrentTabFilters}
                >
                  <FunnelIcon />
                  <Text as="span">Filtros</Text>
                  {currentFilterCount > 0 && (
                    <Badge
                      borderRadius="full"
                      px="6px"
                      h="18px"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      fontSize="10px"
                      fontWeight="700"
                    >
                      {currentFilterCount}
                    </Badge>
                  )}
                </Button>
              </HStack>
            </Flex>

            {/* 1. DASHBOARD · TIENDA */}
            {tab === 'dashboard' && (
              <Stack gap="22px">
                <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="16px">
                  <MetricKpiCard
                    highlighted
                    label="Total de cajas vendidas"
                    value={totalCajasVendidas}
                  />
                  <MetricKpiCard
                    flat
                    label="Ventas Totales"
                    value={formatCop(ventasTotales)}
                  />
                  <MetricKpiCard
                    flat
                    label="Impuestos"
                    value={formatCop(impuestosTotales)}
                  />
                  <MetricKpiCard
                    flat
                    label="Costo de envíos"
                    value={formatCop(costoEnviosTotales)}
                  />
                </SimpleGrid>

                <Box px="4px">
                  <Text
                    fontSize="13px"
                    fontWeight="600"
                    color={UI_TOKENS.headingColor}
                    mb="14px"
                  >
                    Distribución de ordenes por estado
                  </Text>

                  <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} columnGap="40px" rowGap="14px">
                    {ORDER_STATUS_CATALOG.map((st) => {
                      const count = dashOrders.filter((o) => o.estado === st).length
                      const style = ORDER_STATUS_STYLE[st]
                      return (
                        <Flex
                          key={st}
                          justify="space-between"
                          align="center"
                          py="2px"
                          cursor="pointer"
                          borderRadius="8px"
                          _hover={{ opacity: 0.85 }}
                          onClick={() => {
                            setOrdFilterApplied((prev) => ({ ...prev, estado: st }))
                            setTab('ordenes')
                          }}
                        >
                          <Badge
                            borderRadius="6px"
                            px="10px"
                            h="24px"
                            display="inline-flex"
                            alignItems="center"
                            bg={style.bg}
                            color={style.color}
                            fontWeight="500"
                            fontSize="12px"
                            textTransform="none"
                          >
                            {st}
                          </Badge>
                          <Text
                            fontSize="14px"
                            fontWeight="600"
                            color={UI_TOKENS.headingColor}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {count}
                          </Text>
                        </Flex>
                      )
                    })}
                  </SimpleGrid>
                </Box>

                <SimpleGrid columns={{ base: 1, lg: 2 }} gap="16px">
                  <StoreDualBarCard
                    title="Ventas diarias"
                    formatTooltip={formatCop}
                    items={dashSeries.map((s) => ({
                      label: s.label,
                      current: s.ventasActual,
                      previous: s.ventasAnterior,
                    }))}
                  />
                  <StoreDualBarCard
                    title="Ordenes por día"
                    items={dashSeries.map((s) => ({
                      label: s.label,
                      current: s.ordenesActual,
                      previous: s.ordenesAnterior,
                    }))}
                  />
                </SimpleGrid>
              </Stack>
            )}

            {/* 2. ORDENES · TIENDA */}
            {tab === 'ordenes' && (
              <Stack gap="20px">
                <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="16px">
                  <MetricKpiCard
                    highlighted
                    label="Total de ordenes"
                    value={filteredOrders.length}
                  />
                  <MetricKpiCard
                    flat
                    label="Ordenes pendientes"
                    value={ordenesPendientesCount}
                  />
                  <MetricKpiCard
                    flat
                    label="Ordenes Completadas"
                    value={ordenesCompletadasCount}
                  />
                  <MetricKpiCard
                    flat
                    label="Ordenes canceladas"
                    value={ordenesCanceladasCount}
                  />
                </SimpleGrid>

                <Box>
                  <Flex justify="space-between" align="center" mb="12px" px="4px" gap={3} flexWrap="wrap">
                    <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Ordenes
                    </Text>

                    <Button
                      size="xs"
                      h="32px"
                      px="12px"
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
                          `ordenes-tienda-${campana.id}.csv`,
                          [
                            'Pedido #',
                            'Fecha',
                            'EDS',
                            'PBL',
                            'Cliente',
                            'NIT',
                            'Estaciones (EDS)',
                            'Estado',
                            'Total del pedido',
                          ],
                          filteredOrders.map((o) => [
                            o.codigo,
                            o.fecha,
                            o.edsNombre,
                            o.edsPbl,
                            o.nombreCompleto,
                            o.nit,
                            o.estacionesCount,
                            o.estado,
                            o.total,
                          ]),
                        )
                        toaster.create({ title: 'Reporte de órdenes exportado', type: 'success' })
                      }}
                    >
                      <LuDownload size={13} />
                      Exportar
                    </Button>
                  </Flex>

                  {filteredOrders.length === 0 ? (
                    <Stack py={10} align="center" gap={2}>
                      <Text fontSize="13px" color={UI_TOKENS.textMuted}>
                        No hay órdenes que coincidan con los criterios actuales.
                      </Text>
                      <HStack gap="8px">
                        {ordActiveFiltersCount > 0 && (
                          <Button
                            size="xs"
                            borderRadius="full"
                            variant="outline"
                            onClick={clearCurrentTabFilters}
                          >
                            Limpiar filtros
                          </Button>
                        )}
                        <Button
                          size="xs"
                          borderRadius="full"
                          bg={UI_TOKENS.brandOrange}
                          color="white"
                          onClick={() => setTab('front')}
                        >
                          Ir a la tienda
                        </Button>
                      </HStack>
                    </Stack>
                  ) : (
                    <Table.ScrollArea>
                      <Table.Root size="sm">
                        <Table.Header>
                          <Table.Row bg="transparent">
                            {[
                              'Pedido #',
                              'Fecha',
                              'EDS / Cliente',
                              'Estaciones (EDS)',
                              'Estado',
                              'Total del pedido',
                              'Acciones',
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
                          {filteredOrders.map((ord) => (
                            <Table.Row
                              key={ord.id}
                              cursor="pointer"
                              bg="transparent"
                              _hover={{ bg: UI_TOKENS.subCardBg }}
                              onClick={() => setDetailOrder(ord)}
                            >
                              <Table.Cell
                                py="14px"
                                px="14px"
                                borderBottom="none"
                                fontSize="13px"
                                color={UI_TOKENS.textMuted}
                                fontWeight="500"
                              >
                                {ord.codigo}
                              </Table.Cell>

                              <Table.Cell
                                py="14px"
                                px="14px"
                                borderBottom="none"
                                fontSize="13px"
                                color={UI_TOKENS.textMuted}
                              >
                                {formatSpanishDate(ord.fecha)}
                              </Table.Cell>

                              <Table.Cell py="14px" px="14px" borderBottom="none">
                                <Stack gap="1px" fontSize="12px" lineHeight="1.35" color={UI_TOKENS.textMuted}>
                                  <Text fontWeight="600" color={UI_TOKENS.headingColor}>
                                    {ord.edsNombre}
                                  </Text>
                                  <Text>{ord.edsPbl}</Text>
                                  <Text>
                                    {ord.nombreCompleto} · {ord.nit}
                                  </Text>
                                </Stack>
                              </Table.Cell>

                              <Table.Cell
                                py="14px"
                                px="14px"
                                borderBottom="none"
                                fontSize="13px"
                                color={UI_TOKENS.textMuted}
                              >
                                {ord.estacionesCount}
                              </Table.Cell>

                              <Table.Cell py="14px" px="14px" borderBottom="none">
                                <OrderStatusPill estado={ord.estado} />
                              </Table.Cell>

                              <Table.Cell
                                py="14px"
                                px="14px"
                                borderBottom="none"
                                fontSize="13px"
                                color={UI_TOKENS.textMuted}
                                fontWeight="500"
                              >
                                {formatCop(ord.total)}
                              </Table.Cell>

                              <Table.Cell
                                py="14px"
                                px="14px"
                                borderBottom="none"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <HStack gap="8px">
                                  <IconButton
                                    aria-label="Ver detalle de orden"
                                    {...actionSquareProps}
                                    _hover={{ bg: '#E4E4E7' }}
                                    onClick={() => setDetailOrder(ord)}
                                  >
                                    <EyeIcon />
                                  </IconButton>
                                  <IconButton
                                    aria-label="Editar orden"
                                    {...actionSquareProps}
                                    _hover={{ bg: '#E4E4E7' }}
                                    onClick={() => setEditingOrder({ ...ord })}
                                  >
                                    <LuPencil size={12} />
                                  </IconButton>
                                  <IconButton
                                    aria-label="Eliminar orden"
                                    {...actionSquareProps}
                                    _hover={{ bg: UI_TOKENS.errorBg, color: UI_TOKENS.errorText }}
                                    onClick={() => setDeletingOrder(ord)}
                                  >
                                    <LuTrash2 size={12} />
                                  </IconButton>
                                </HStack>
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

            {/* 3. INVENTARIO · TIENDA */}
            {tab === 'inventario' && (
              <Stack gap="20px">
                <SimpleGrid columns={{ base: 1, md: 3 }} gap="16px">
                  <MetricKpiCard
                    highlighted
                    label="Productos"
                    value={campana.productos.length}
                  />
                  <MetricKpiCard
                    flat
                    label="Productos activos"
                    value={productosActivosCount}
                  />
                  <MetricKpiCard
                    flat
                    label="Productos Inactivos"
                    value={productosInactivosCount}
                  />
                </SimpleGrid>

                <Box>
                  <Flex
                    justify="space-between"
                    align="center"
                    mb="14px"
                    px="4px"
                    gap={3}
                    flexWrap="wrap"
                  >
                    <HStack gap="12px">
                      <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                        Productos
                      </Text>
                      <Button
                        size="2xs"
                        h="28px"
                        px="12px"
                        borderRadius="full"
                        bg={UI_TOKENS.brandOrangeSoft}
                        color={UI_TOKENS.brandOrange}
                        fontWeight="600"
                        fontSize="12px"
                        gap="4px"
                        _hover={{ bg: '#FFDAC0' }}
                        onClick={openCreateProduct}
                      >
                        <LuPlus size={13} />
                        Crear producto
                      </Button>
                    </HStack>

                    <HStack gap="4px" align="center" flexWrap="wrap">
                      <Text fontSize="12px" color={UI_TOKENS.textMuted} mr="6px">
                        Filtrar por:
                      </Text>
                      {invFilterPills.map((opt) => {
                        const active = invStatusPill === opt.id
                        return (
                          <Button
                            key={opt.id}
                            size="xs"
                            h="28px"
                            px="12px"
                            borderRadius="full"
                            variant="plain"
                            bg={active ? UI_TOKENS.darkPill : 'transparent'}
                            color={active ? 'white' : UI_TOKENS.textPrimary}
                            fontWeight={active ? '600' : '500'}
                            fontSize="12px"
                            _hover={{
                              bg: active ? UI_TOKENS.darkPillHover : UI_TOKENS.mutedBg,
                            }}
                            onClick={() => setInvStatusPill(opt.id)}
                          >
                            {opt.label}
                          </Button>
                        )
                      })}

                      {invStatusPill !== 'todos' && (
                        <Button
                          size="xs"
                          h="28px"
                          px="12px"
                          ml="4px"
                          borderRadius="full"
                          variant="plain"
                          bg={UI_TOKENS.brandOrangeSoft}
                          color={UI_TOKENS.brandOrange}
                          fontWeight="600"
                          fontSize="12px"
                          _hover={{ bg: '#FFDAC0' }}
                          onClick={() => setInvStatusPill('todos')}
                        >
                          Limpiar filtros
                        </Button>
                      )}
                    </HStack>
                  </Flex>

                  {filteredProducts.length === 0 ? (
                    <Stack py={10} align="center" gap={2}>
                      <Text fontSize="13px" color={UI_TOKENS.textMuted}>
                        No hay productos en este filtro.
                      </Text>
                    </Stack>
                  ) : (
                    <Table.ScrollArea>
                      <Table.Root size="sm">
                        <Table.Header>
                          <Table.Row bg="transparent">
                            {['Producto', 'Estado', 'Precio', 'Acciones'].map((col, i, arr) => (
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
                          {filteredProducts.map((p) => (
                            <Table.Row key={p.id} bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                              <Table.Cell py="10px" px="14px" borderBottom="none">
                                <HStack gap="12px">
                                  <Box
                                    boxSize="40px"
                                    borderRadius="10px"
                                    overflow="hidden"
                                    flexShrink={0}
                                    bg={p.acentoColor}
                                    border="1px solid"
                                    borderColor="#F4F4F5"
                                  >
                                    <Image
                                      src={getFeaturedProductImageUrl(p, saboresCardBg)}
                                      alt={p.nombre}
                                      w="full"
                                      h="full"
                                      objectFit="cover"
                                    />
                                  </Box>
                                  <Box minW={0}>
                                    <HStack gap="6px">
                                      <Text
                                        fontSize="13px"
                                        fontWeight="500"
                                        color={UI_TOKENS.textPrimary}
                                        truncate
                                      >
                                        {p.nombre}
                                      </Text>
                                      {p.destacado && (
                                        <LuStar size={12} color={UI_TOKENS.brandOrange} />
                                      )}
                                    </HStack>
                                    <Text fontSize="11px" color={UI_TOKENS.textMuted}>
                                      {p.sku} · Stock: {p.stock} uds.
                                    </Text>
                                  </Box>
                                </HStack>
                              </Table.Cell>

                              <Table.Cell py="10px" px="14px" borderBottom="none">
                                <ProductStatusBadge estado={p.estado} />
                              </Table.Cell>

                              <Table.Cell
                                py="10px"
                                px="14px"
                                borderBottom="none"
                                fontSize="13px"
                                color={UI_TOKENS.textMuted}
                                fontWeight="500"
                              >
                                {formatCop(p.precio)}
                              </Table.Cell>

                              <Table.Cell py="10px" px="14px" borderBottom="none">
                                <RowActionButtons
                                  isActive={p.estado === 'activo'}
                                  onEdit={() => openEditProduct(p)}
                                  onToggleStatus={() => handleToggleProductStatus(p)}
                                  onDelete={() => setDeletingProduct(p)}
                                />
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

            {/* 4. ENVÍOS · TIENDA */}
            {tab === 'envios' && (
              <Stack gap="20px">
                <SimpleGrid columns={{ base: 1, md: 3 }} gap="16px">
                  <MetricKpiCard
                    highlighted
                    label="Tarifas configuradas"
                    value={campana.envios.length}
                  />
                  <MetricKpiCard
                    flat
                    label="Opciones de envío activas"
                    value={activeShippings.length}
                  />
                  <MetricKpiCard
                    flat
                    label="Tarifa promedio"
                    value={formatCop(
                      campana.envios.length > 0
                        ? campana.envios.reduce((a, b) => a + b.costo, 0) / campana.envios.length
                        : 0,
                    )}
                  />
                </SimpleGrid>

                <Box>
                  <Flex justify="space-between" align="center" mb="14px" px="4px">
                    <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      Configuración de envíos
                    </Text>
                    <Button
                      size="xs"
                      h="34px"
                      px="16px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      fontWeight="600"
                      fontSize="12px"
                      gap="6px"
                      _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                      onClick={openCreateShipping}
                    >
                      <LuPlus size={14} />
                      Crear envío
                    </Button>
                  </Flex>

                  <Table.ScrollArea>
                    <Table.Root size="sm">
                      <Table.Header>
                        <Table.Row bg="transparent">
                          {[
                            'Zona / Destino',
                            'Ciudad base',
                            'Tiempo estimado',
                            'Estado',
                            'Tarifa',
                            'Acciones',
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
                        {filteredShippings.map((env) => (
                          <Table.Row key={env.id} h="44px" bg="transparent" _hover={{ bg: UI_TOKENS.subCardBg }}>
                            <Table.Cell px="14px" borderBottom="none" fontSize="13px" fontWeight="500">
                              {env.zona}
                            </Table.Cell>
                            <Table.Cell px="14px" borderBottom="none" fontSize="13px">
                              {env.ciudad}
                            </Table.Cell>
                            <Table.Cell px="14px" borderBottom="none" fontSize="13px">
                              {env.tiempoEstimado}
                            </Table.Cell>
                            <Table.Cell px="14px" borderBottom="none">
                              <StatusPill estado={env.estado} />
                            </Table.Cell>
                            <Table.Cell px="14px" borderBottom="none" fontSize="13px" fontWeight="600">
                              {env.costo === 0 ? 'Gratis' : formatCop(env.costo)}
                            </Table.Cell>
                            <Table.Cell px="14px" borderBottom="none">
                              <HStack gap="8px">
                                <IconButton
                                  aria-label="Editar envío"
                                  {...actionSquareProps}
                                  _hover={{ bg: '#E4E4E7' }}
                                  onClick={() => openEditShipping(env)}
                                >
                                  <LuPencil size={12} />
                                </IconButton>
                                <IconButton
                                  aria-label="Eliminar envío"
                                  {...actionSquareProps}
                                  _hover={{ bg: UI_TOKENS.errorBg, color: UI_TOKENS.errorText }}
                                  onClick={() => setDeletingShipping(env)}
                                >
                                  <LuTrash2 size={12} />
                                </IconButton>
                              </HStack>
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Table.ScrollArea>
                </Box>
              </Stack>
            )}
          </Stack>
        </Box>
      )}

      {/* MODAL DE FILTROS CONTEXTUAL A CADA PESTAÑA DE TIENDA */}
      {filterModalOpen && (
        <StoreModalShell
          open={filterModalOpen}
          title={
            tab === 'dashboard'
              ? 'Filtros · Dashboard Tienda'
              : tab === 'ordenes'
                ? 'Filtros · Ordenes'
                : tab === 'inventario'
                  ? 'Filtros · Inventario'
                  : 'Filtros · Envíos'
          }
          onClose={() => setFilterModalOpen(false)}
          primaryLabel="Filtrar"
          onPrimary={applyCurrentTabFilters}
          onClear={clearCurrentTabFilters}
          maxW="580px"
        >
          {tab === 'dashboard' && (
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Fecha inicial
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="date"
                  value={dashFilterDraft.fechaInicio}
                  onChange={(e) =>
                    setDashFilterDraft({ ...dashFilterDraft, fechaInicio: e.target.value })
                  }
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Fecha final
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="date"
                  value={dashFilterDraft.fechaFin}
                  onChange={(e) =>
                    setDashFilterDraft({ ...dashFilterDraft, fechaFin: e.target.value })
                  }
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Estado de orden
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={dashFilterDraft.estado}
                    onChange={(e) =>
                      setDashFilterDraft({
                        ...dashFilterDraft,
                        estado: e.target.value as '' | OrderStatus,
                      })
                    }
                  >
                    <option value="">Todos los estados</option>
                    {ORDER_STATUS_CATALOG.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Ciudad
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={dashFilterDraft.ciudad}
                    onChange={(e) =>
                      setDashFilterDraft({ ...dashFilterDraft, ciudad: e.target.value })
                    }
                  >
                    <option value="">Todas las ciudades</option>
                    {uniqueOrderCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
            </SimpleGrid>
          )}

          {tab === 'ordenes' && (
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
              <Box gridColumn="1 / -1">
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Buscar por Pedido #, EDS, PBL, Cliente o NIT
                </Text>
                <Input
                  {...INPUT_PROPS}
                  placeholder="Ej. #28-12, TERCER PUENTE, 110084..."
                  value={ordFilterDraft.query}
                  onChange={(e) => setOrdFilterDraft({ ...ordFilterDraft, query: e.target.value })}
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Estado
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={ordFilterDraft.estado}
                    onChange={(e) =>
                      setOrdFilterDraft({
                        ...ordFilterDraft,
                        estado: e.target.value as '' | OrderStatus,
                      })
                    }
                  >
                    <option value="">Todos los estados</option>
                    {ORDER_STATUS_CATALOG.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Ciudad
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={ordFilterDraft.ciudad}
                    onChange={(e) =>
                      setOrdFilterDraft({ ...ordFilterDraft, ciudad: e.target.value })
                    }
                  >
                    <option value="">Todas las ciudades</option>
                    {uniqueOrderCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Fecha inicial
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="date"
                  value={ordFilterDraft.fechaInicio}
                  onChange={(e) =>
                    setOrdFilterDraft({ ...ordFilterDraft, fechaInicio: e.target.value })
                  }
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Fecha final
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="date"
                  value={ordFilterDraft.fechaFin}
                  onChange={(e) =>
                    setOrdFilterDraft({ ...ordFilterDraft, fechaFin: e.target.value })
                  }
                />
              </Box>
            </SimpleGrid>
          )}

          {tab === 'inventario' && (
            <Stack gap="12px">
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Buscar por nombre o código SKU
                </Text>
                <Input
                  {...INPUT_PROPS}
                  placeholder="Ej. Cuadernos, PRX-SAB-01..."
                  value={invFilterDraft.query}
                  onChange={(e) => setInvFilterDraft({ ...invFilterDraft, query: e.target.value })}
                />
              </Box>
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
                <Box>
                  <Text fontSize="12px" fontWeight="600" mb="6px">
                    Precio mínimo (COP)
                  </Text>
                  <Input
                    {...INPUT_PROPS}
                    type="number"
                    value={invFilterDraft.precioMin}
                    onChange={(e) =>
                      setInvFilterDraft({ ...invFilterDraft, precioMin: e.target.value })
                    }
                  />
                </Box>
                <Box>
                  <Text fontSize="12px" fontWeight="600" mb="6px">
                    Precio máximo (COP)
                  </Text>
                  <Input
                    {...INPUT_PROPS}
                    type="number"
                    value={invFilterDraft.precioMax}
                    onChange={(e) =>
                      setInvFilterDraft({ ...invFilterDraft, precioMax: e.target.value })
                    }
                  />
                </Box>
              </SimpleGrid>
              <Checkbox.Root
                size="sm"
                colorPalette="orange"
                checked={invFilterDraft.soloDestacados}
                onCheckedChange={(e) =>
                  setInvFilterDraft({ ...invFilterDraft, soloDestacados: Boolean(e.checked) })
                }
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius="4px">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label fontSize="13px">Mostrar únicamente productos destacados</Checkbox.Label>
              </Checkbox.Root>
            </Stack>
          )}

          {tab === 'envios' && (
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Buscar zona o ciudad
                </Text>
                <Input
                  {...INPUT_PROPS}
                  value={envFilterDraft.query}
                  onChange={(e) => setEnvFilterDraft({ ...envFilterDraft, query: e.target.value })}
                  placeholder="Ej. Medellín, Oriente..."
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Estado
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={envFilterDraft.estado}
                    onChange={(e) =>
                      setEnvFilterDraft({
                        ...envFilterDraft,
                        estado: e.target.value as '' | 'activo' | 'inactivo',
                      })
                    }
                  >
                    <option value="">Todos</option>
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
            </SimpleGrid>
          )}
        </StoreModalShell>
      )}

      {/* POP UP · DETALLE DE ORDEN */}
      {detailOrder && (
        <OrderDetailModal
          key={detailOrder.id}
          order={detailOrder}
          productos={campana.productos}
          onClose={() => setDetailOrder(null)}
          onSaveOrder={(updated) => {
            onUpdateCampana((prev) => ({
              ...prev,
              ordenes: prev.ordenes.map((o) => (o.id === updated.id ? updated : o)),
            }))
            setDetailOrder(null)
            toaster.create({
              title: `Orden ${updated.codigo} actualizada`,
              description: 'Se guardaron los comentarios y el historial de la orden.',
              type: 'success',
            })
          }}
        />
      )}

      {/* POP UP · EDITAR ORDEN */}
      {editingOrder && (
        <StoreModalShell
          open={Boolean(editingOrder)}
          title={`Editar orden · ${editingOrder.codigo}`}
          onClose={() => setEditingOrder(null)}
          primaryLabel="Guardar cambios de la orden"
          maxW="620px"
          onPrimary={() => {
            onUpdateCampana((prev) => ({
              ...prev,
              ordenes: prev.ordenes.map((o) => (o.id === editingOrder.id ? editingOrder : o)),
            }))
            setEditingOrder(null)
            toaster.create({ title: 'Orden actualizada', type: 'success' })
          }}
        >
          <SimpleGrid columns={{ base: 1, sm: 2 }} gap="12px">
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Estación (EDS)
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.edsNombre}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, edsNombre: e.target.value })
                }
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Estado de la orden
              </Text>
              <NativeSelect.Root>
                <NativeSelect.Field
                  {...MODAL_SELECT_PROPS}
                  value={editingOrder.estado}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, estado: e.target.value as OrderStatus })
                  }
                >
                  {ORDER_STATUS_CATALOG.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Cliente / Contacto
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.nombreCompleto}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, nombreCompleto: e.target.value })
                }
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Código PBL
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.edsPbl}
                onChange={(e) => setEditingOrder({ ...editingOrder, edsPbl: e.target.value })}
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                NIT
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.nit}
                onChange={(e) => setEditingOrder({ ...editingOrder, nit: e.target.value })}
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Estaciones (EDS) vinculadas
              </Text>
              <Input
                {...INPUT_PROPS}
                type="number"
                min={1}
                value={String(editingOrder.estacionesCount)}
                onChange={(e) =>
                  setEditingOrder({
                    ...editingOrder,
                    estacionesCount: Math.max(1, Number(e.target.value) || 1),
                  })
                }
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Correo
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.correo}
                onChange={(e) => setEditingOrder({ ...editingOrder, correo: e.target.value })}
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Celular
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.celular}
                onChange={(e) => setEditingOrder({ ...editingOrder, celular: e.target.value })}
              />
            </Box>
            <Box gridColumn="1 / -1">
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Dirección de entrega
              </Text>
              <Input
                {...INPUT_PROPS}
                value={editingOrder.envioDireccion}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, envioDireccion: e.target.value })
                }
              />
            </Box>
          </SimpleGrid>
        </StoreModalShell>
      )}

      {/* POP UP · ELIMINAR ORDEN */}
      {deletingOrder && (
        <StoreModalShell
          open={Boolean(deletingOrder)}
          title="Eliminar orden"
          onClose={() => setDeletingOrder(null)}
          primaryLabel="Eliminar orden"
          danger
          onPrimary={() => {
            onUpdateCampana((prev) => ({
              ...prev,
              ordenes: prev.ordenes.filter((o) => o.id !== deletingOrder.id),
            }))
            setDeletingOrder(null)
            toaster.create({ title: 'Orden eliminada', type: 'warning' })
          }}
        >
          <Text fontSize="13px" color={UI_TOKENS.textPrimary}>
            ¿Seguro que deseas eliminar definitivamente la orden <b>{deletingOrder.codigo}</b> de{' '}
            <b>{deletingOrder.edsNombre}</b> ({deletingOrder.nombreCompleto}) por{' '}
            {formatCop(deletingOrder.total)}?
          </Text>
        </StoreModalShell>
      )}

      {/* POP UP · CREAR / EDITAR PRODUCTO */}
      {productModal && (
        <StoreModalShell
          open={Boolean(productModal)}
          title={productModal.mode === 'edit' ? 'Editar producto' : 'Crear producto'}
          onClose={() => setProductModal(null)}
          primaryLabel={
            productModal.mode === 'edit' ? 'Guardar cambios de producto' : 'Crear producto'
          }
          onPrimary={handleSaveProduct}
        >
          <Stack gap="12px">
            {prodError && (
              <Text fontSize="12px" color={UI_TOKENS.errorText} fontWeight="500">
                {prodError}
              </Text>
            )}
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Nombre del producto
              </Text>
              <Input
                {...INPUT_PROPS}
                value={prodDraft.nombre}
                onChange={(e) => setProdDraft({ ...prodDraft, nombre: e.target.value })}
              />
            </Box>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Descripción / detalle
              </Text>
              <Input
                {...INPUT_PROPS}
                value={prodDraft.descripcion}
                onChange={(e) => setProdDraft({ ...prodDraft, descripcion: e.target.value })}
              />
            </Box>
            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="10px">
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  SKU / Código
                </Text>
                <Input
                  {...INPUT_PROPS}
                  value={prodDraft.sku}
                  onChange={(e) => setProdDraft({ ...prodDraft, sku: e.target.value })}
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  Precio (COP)
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="number"
                  value={prodDraft.precio}
                  onChange={(e) => setProdDraft({ ...prodDraft, precio: e.target.value })}
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  Stock
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="number"
                  value={prodDraft.stock}
                  onChange={(e) => setProdDraft({ ...prodDraft, stock: e.target.value })}
                />
              </Box>
            </SimpleGrid>

            <ProductGalleryUploader
              images={prodDraft.imagenes}
              featuredId={
                prodDraft.imagenes.find((img) => img.id === prodDraft.imagenDestacadaId)?.id ??
                prodDraft.imagenes[0]?.id ??
                ''
              }
              onAddImages={(added) =>
                setProdDraft((prev) => {
                  const combined = [...prev.imagenes, ...added]
                  const nextFeatured =
                    prev.imagenDestacadaId &&
                    combined.some((img) => img.id === prev.imagenDestacadaId)
                      ? prev.imagenDestacadaId
                      : combined[0]?.id ?? ''
                  return {
                    ...prev,
                    imagenes: combined,
                    imagenDestacadaId: nextFeatured,
                  }
                })
              }
              onSelectFeatured={(id) =>
                setProdDraft((prev) => ({ ...prev, imagenDestacadaId: id }))
              }
              onRemoveImage={(id) =>
                setProdDraft((prev) => {
                  const remaining = prev.imagenes.filter((img) => img.id !== id)
                  const nextFeatured =
                    prev.imagenDestacadaId === id
                      ? remaining[0]?.id ?? ''
                      : prev.imagenDestacadaId
                  return {
                    ...prev,
                    imagenes: remaining,
                    imagenDestacadaId: nextFeatured,
                  }
                })
              }
            />

            <Flex justify="space-between" align="center" pt="4px" flexWrap="wrap" gap={3}>
              <Box w="190px">
                <NativeSelect.Root>
                  <NativeSelect.Field
                    h="38px"
                    fontSize="13px"
                    value={prodDraft.estado}
                    onChange={(e) =>
                      setProdDraft({
                        ...prodDraft,
                        estado: e.target.value as ProductStatus,
                      })
                    }
                  >
                    <option value="activo">Estado: Activo</option>
                    <option value="inactivo">Estado: Inactivo</option>
                    <option value="borrador">Estado: Borrador</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>

              <Checkbox.Root
                size="sm"
                colorPalette="orange"
                checked={prodDraft.destacado}
                onCheckedChange={(e) =>
                  setProdDraft({ ...prodDraft, destacado: Boolean(e.checked) })
                }
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius="4px">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label fontSize="13px">Producto destacado</Checkbox.Label>
              </Checkbox.Root>
            </Flex>
          </Stack>
        </StoreModalShell>
      )}

      {/* POP UP · ELIMINAR PRODUCTO */}
      {deletingProduct && (
        <StoreModalShell
          open={Boolean(deletingProduct)}
          title="Eliminar producto"
          onClose={() => setDeletingProduct(null)}
          primaryLabel={
            checkProductDeleteBlock(campana.ordenes, deletingProduct.id)
              ? undefined
              : 'Eliminar producto'
          }
          danger
          onPrimary={() => {
            onUpdateCampana((prev) => ({
              ...prev,
              productos: prev.productos.filter((p) => p.id !== deletingProduct.id),
            }))
            setDeletingProduct(null)
            toaster.create({ title: 'Producto eliminado', type: 'warning' })
          }}
        >
          {checkProductDeleteBlock(campana.ordenes, deletingProduct.id) ? (
            <Text fontSize="13px" color={UI_TOKENS.errorText} fontWeight="500">
              {checkProductDeleteBlock(campana.ordenes, deletingProduct.id)}
            </Text>
          ) : (
            <Text fontSize="13px" color={UI_TOKENS.textPrimary}>
              ¿Seguro que deseas eliminar el producto <b>{deletingProduct.nombre}</b> (
              {deletingProduct.sku}) del inventario?
            </Text>
          )}
        </StoreModalShell>
      )}

      {/* POP UP · CREAR / EDITAR ENVÍO */}
      {shippingModal && (
        <StoreModalShell
          open={Boolean(shippingModal)}
          title={shippingModal.mode === 'edit' ? 'Editar envío' : 'Crear envío'}
          onClose={() => setShippingModal(null)}
          primaryLabel={shippingModal.mode === 'edit' ? 'Guardar cambios' : 'Crear envío'}
          onPrimary={handleSaveShipping}
        >
          <Stack gap="12px">
            {shipError && (
              <Text fontSize="12px" color={UI_TOKENS.errorText} fontWeight="500">
                {shipError}
              </Text>
            )}
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Ubicación / Zona de cobertura
              </Text>
              <Input
                {...INPUT_PROPS}
                value={shipDraft.zona}
                onChange={(e) => setShipDraft({ ...shipDraft, zona: e.target.value })}
              />
            </Box>
            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="10px">
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  Ciudad referencia
                </Text>
                <Input
                  {...INPUT_PROPS}
                  value={shipDraft.ciudad}
                  onChange={(e) => setShipDraft({ ...shipDraft, ciudad: e.target.value })}
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  Costo / Tarifa (COP)
                </Text>
                <Input
                  {...INPUT_PROPS}
                  type="number"
                  value={shipDraft.costo}
                  onChange={(e) => setShipDraft({ ...shipDraft, costo: e.target.value })}
                />
              </Box>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="4px">
                  Estado
                </Text>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    {...MODAL_SELECT_PROPS}
                    value={shipDraft.estado}
                    onChange={(e) =>
                      setShipDraft({
                        ...shipDraft,
                        estado: e.target.value as 'activo' | 'inactivo',
                      })
                    }
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
            </SimpleGrid>
            <Box>
              <Text fontSize="12px" fontWeight="600" mb="4px">
                Tiempo estimado de entrega
              </Text>
              <Input
                {...INPUT_PROPS}
                value={shipDraft.tiempoEstimado}
                onChange={(e) => setShipDraft({ ...shipDraft, tiempoEstimado: e.target.value })}
              />
            </Box>
          </Stack>
        </StoreModalShell>
      )}

      {/* POP UP · ELIMINAR ENVÍO */}
      {deletingShipping && (
        <StoreModalShell
          open={Boolean(deletingShipping)}
          title="Eliminar envío"
          onClose={() => setDeletingShipping(null)}
          primaryLabel="Eliminar envío"
          danger
          onPrimary={() => {
            onUpdateCampana((prev) => ({
              ...prev,
              envios: prev.envios.filter((e) => e.id !== deletingShipping.id),
            }))
            setDeletingShipping(null)
            toaster.create({ title: 'Opción de envío eliminada', type: 'warning' })
          }}
        >
          <Text fontSize="13px" color={UI_TOKENS.textPrimary}>
            ¿Seguro que deseas eliminar la configuración de envío <b>{deletingShipping.zona}</b>?
          </Text>
        </StoreModalShell>
      )}
    </>
  )
}
