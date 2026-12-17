import { useRef, useState } from 'react'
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
  Portal,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from '@chakra-ui/react'
import {
  LuAlignCenter,
  LuAlignLeft,
  LuAlignRight,
  LuArrowDown,
  LuArrowLeft,
  LuArrowUp,
  LuCode,
  LuEye,
  LuEyeOff,
  LuHeading,
  LuImage,
  LuLayoutGrid,
  LuMonitor,
  LuMousePointerClick,
  LuPlus,
  LuSmartphone,
  LuSquare,
  LuTrash2,
  LuType,
  LuUpload,
} from 'react-icons/lu'
import { toaster } from '../../../components/ui/toaster'
import { UI_TOKENS } from '../../operadores/domain'
import {
  getLandingBuilderConfig,
  type CampanaEntity,
  type LandingBuildMode,
  type LandingBuilderConfig,
  type LandingCanvasElement,
  type LandingElementType,
  type LandingSectionBlock,
  type LandingSectionType,
} from '../domain'

const SECTION_CATALOG: {
  type: LandingSectionType
  label: string
  title: string
  subtitle: string
  bgColor: string
}[] = [
  {
    type: 'hero',
    label: 'Hero',
    title: 'Impulsa tu Estación con Primax',
    subtitle: 'Conoce los beneficios exclusivos del programa e inscribe tus EDS en pocos minutos.',
    bgColor: '#FFFFFF',
  },
  {
    type: 'kpis',
    label: 'Tarjetas KPI',
    title: '92% · 4.500 · 29%',
    subtitle: 'Cobertura Nacional | Marcas Aliadas | Top of Mind',
    bgColor: '#FFFFFF',
  },
  {
    type: 'benefits',
    label: 'Beneficios (3 col)',
    title: 'Beneficios para las estaciones',
    subtitle: 'Atracción, Retención y Fidelización en cada visita de tus clientes.',
    bgColor: '#FFFFFF',
  },
  {
    type: 'steps',
    label: 'Pasos (1, 2, 3)',
    title: '¿Cómo participar?',
    subtitle: '1. Explora · 2. Selecciona tus EDS · 3. Confirma tu inscripción.',
    bgColor: '#FFFFFF',
  },
  {
    type: 'cta',
    label: 'Banner CTA',
    title: '¿Listo para sumar tus estaciones?',
    subtitle: 'Haz clic en continuar para seleccionar tus EDS y finalizar el registro.',
    bgColor: '#FFF1E6',
  },
  {
    type: 'custom',
    label: 'Sección libre',
    title: 'Nueva sección',
    subtitle: 'Añade títulos, párrafos, imágenes, cajas o botones.',
    bgColor: '#FFFFFF',
  },
]

const ELEMENT_CATALOG: {
  type: LandingElementType
  label: string
  Icon: typeof LuHeading
  create: () => LandingCanvasElement
}[] = [
  {
    type: 'heading',
    label: 'Título',
    Icon: LuHeading,
    create: () => ({
      id: `el-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: 'heading',
      content: 'Nuevo título destacado',
      textColor: '#18181B',
      fontSize: 28,
      fontWeight: '700',
      textAlign: 'left',
    }),
  },
  {
    type: 'text',
    label: 'Párrafo',
    Icon: LuType,
    create: () => ({
      id: `el-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: 'text',
      content:
        'Escribe aquí tu párrafo descriptivo. Puedes cambiar el tamaño, color, alineación y contenido desde el panel derecho.',
      textColor: '#52525B',
      fontSize: 14,
      fontWeight: '400',
      textAlign: 'left',
    }),
  },
  {
    type: 'image',
    label: 'Imagen',
    Icon: LuImage,
    create: () => ({
      id: `el-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: 'image',
      content: 'Imagen',
      imageUrl: '',
      height: 200,
      borderRadius: 16,
      bgColor: '#F4F4F5',
    }),
  },
  {
    type: 'box',
    label: 'Caja / Tarjeta',
    Icon: LuSquare,
    create: () => ({
      id: `el-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: 'box',
      content: 'Contenido dentro de tu caja. Úsala para destacar avisos, promociones o datos clave.',
      bgColor: '#FFF1E6',
      textColor: '#18181B',
      borderColor: '#FF6900',
      borderRadius: 16,
      padding: 20,
      fontSize: 14,
      textAlign: 'left',
    }),
  },
  {
    type: 'button',
    label: 'Botón',
    Icon: LuMousePointerClick,
    create: () => ({
      id: `el-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: 'button',
      content: 'Inscribir estaciones',
      bgColor: '#FF6900',
      textColor: '#FFFFFF',
      borderRadius: 999,
      fontSize: 14,
      fontWeight: '600',
      textAlign: 'center',
    }),
  },
]

const PALETTE = ['#FF6900', '#18181B', '#5E00CC', '#1E22AA', '#52525B', '#FFFFFF', '#FFF1E6', '#F4F4F5']

export function LandingModeSelectorModal({
  open,
  campanaNombre,
  onClose,
  onSelectMode,
}: {
  open: boolean
  campanaNombre: string
  onClose: () => void
  onSelectMode: (mode: LandingBuildMode) => void
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => {
        if (!e.open) onClose()
      }}
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(24, 24, 27, 0.28)" backdropFilter="blur(6px)" />
        <Dialog.Positioner p="20px" alignItems="center" justifyContent="center">
          <Dialog.Content
            w="full"
            maxW="680px"
            p="22px"
            borderRadius="24px"
            border="1px solid"
            borderColor="rgba(255,255,255,0.85)"
            boxShadow="0 20px 50px rgba(24, 24, 27, 0.16)"
            bg="var(--zonad-canvas-bg)"
            backgroundImage="var(--zonad-canvas-gradient)"
          >
            <Flex align="center" gap="12px" mb="16px">
              <IconButton
                aria-label="Cerrar"
                borderRadius="full"
                boxSize="36px"
                bg="white"
                variant="plain"
                boxShadow="0 2px 8px rgba(24,24,27,0.06)"
                onClick={onClose}
              >
                <LuArrowLeft size={16} />
              </IconButton>
              <Box>
                <Dialog.Title fontSize="16px" fontWeight="700" color={UI_TOKENS.headingColor}>
                  ¿Cómo quieres construir esta landing?
                </Dialog.Title>
                <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                  {campanaNombre}
                </Text>
              </Box>
            </Flex>

            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="14px">
              <Flex
                direction="column"
                justify="space-between"
                p="20px"
                bg="white"
                borderRadius="20px"
                border="1px solid"
                borderColor="#E4E4E7"
                gap="14px"
                _hover={{ borderColor: UI_TOKENS.brandOrange, boxShadow: '0 8px 24px rgba(255,105,0,0.12)' }}
                transition="all 0.15s ease"
              >
                <Stack gap="10px">
                  <Flex
                    boxSize="44px"
                    borderRadius="14px"
                    bg="#FFF1E6"
                    color={UI_TOKENS.brandOrange}
                    align="center"
                    justify="center"
                  >
                    <LuLayoutGrid size={22} />
                  </Flex>
                  <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Editor visual (estilo Wix)
                  </Text>
                  <Text fontSize="13px" color={UI_TOKENS.textMuted} lineHeight="1.45">
                    Añade títulos, párrafos, imágenes, cajas y botones con vista previa real en vivo y sin escribir código.
                  </Text>
                </Stack>
                <Button
                  size="sm"
                  h="38px"
                  borderRadius="full"
                  bg={UI_TOKENS.brandOrange}
                  color="white"
                  fontWeight="600"
                  _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                  onClick={() => onSelectMode('visual')}
                >
                  Abrir editor visual
                </Button>
              </Flex>

              <Flex
                direction="column"
                justify="space-between"
                p="20px"
                bg="white"
                borderRadius="20px"
                border="1px solid"
                borderColor="#E4E4E7"
                gap="14px"
                _hover={{ borderColor: UI_TOKENS.brandOrange, boxShadow: '0 8px 24px rgba(255,105,0,0.12)' }}
                transition="all 0.15s ease"
              >
                <Stack gap="10px">
                  <Flex
                    boxSize="44px"
                    borderRadius="14px"
                    bg="#F4F4F5"
                    color={UI_TOKENS.headingColor}
                    align="center"
                    justify="center"
                  >
                    <LuCode size={22} />
                  </Flex>
                  <Text fontSize="15px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Archivo nativo (Código)
                  </Text>
                  <Text fontSize="13px" color={UI_TOKENS.textMuted} lineHeight="1.45">
                    Sube tu archivo HTML/código listo para activar la landing con diseño 100 % a medida y vista previa en vivo.
                  </Text>
                </Stack>
                <Button
                  size="sm"
                  h="38px"
                  borderRadius="full"
                  bg={UI_TOKENS.darkPill}
                  color="white"
                  fontWeight="600"
                  _hover={{ bg: UI_TOKENS.darkPillHover }}
                  onClick={() => onSelectMode('native')}
                >
                  Subir archivo nativo
                </Button>
              </Flex>
            </SimpleGrid>

            <Flex justify="flex-end" mt="16px">
              <Button
                size="sm"
                h="36px"
                px="18px"
                borderRadius="full"
                variant="plain"
                bg="white"
                onClick={onClose}
              >
                Cancelar
              </Button>
            </Flex>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

function RealSectionPreview({
  sec,
  isSelected,
  selectedElementId,
  onSelectSection,
  onSelectElement,
}: {
  sec: LandingSectionBlock
  isSelected: boolean
  selectedElementId: string | null
  onSelectSection: () => void
  onSelectElement: (elementId: string) => void
}) {
  const kpiParts = sec.title.split('·').map((s) => s.trim())
  const kpiLabels = sec.subtitle.split('|').map((s) => s.trim())

  const renderElement = (el: LandingCanvasElement) => {
    const active = el.id === selectedElementId
    const wrapperStyle = {
      outline: active ? `2px solid ${UI_TOKENS.brandOrange}` : '1px dashed transparent',
      outlineOffset: '4px',
      borderRadius: '8px',
      cursor: 'pointer',
    } as const

    if (el.type === 'heading') {
      return (
        <Box
          key={el.id}
          {...wrapperStyle}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement(el.id)
          }}
        >
          <Text
            fontSize={`${el.fontSize ?? 28}px`}
            fontWeight={el.fontWeight ?? '700'}
            color={el.textColor ?? '#18181B'}
            textAlign={el.textAlign ?? 'left'}
            lineHeight="1.2"
          >
            {el.content}
          </Text>
        </Box>
      )
    }

    if (el.type === 'text') {
      return (
        <Box
          key={el.id}
          {...wrapperStyle}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement(el.id)
          }}
        >
          <Text
            fontSize={`${el.fontSize ?? 14}px`}
            fontWeight={el.fontWeight ?? '400'}
            color={el.textColor ?? '#52525B'}
            textAlign={el.textAlign ?? 'left'}
            lineHeight="1.55"
          >
            {el.content}
          </Text>
        </Box>
      )
    }

    if (el.type === 'image') {
      return (
        <Box
          key={el.id}
          {...wrapperStyle}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement(el.id)
          }}
        >
          {el.imageUrl ? (
            <Image
              src={el.imageUrl}
              alt={el.content}
              w="full"
              h={`${el.height ?? 200}px`}
              objectFit="cover"
              borderRadius={`${el.borderRadius ?? 16}px`}
              display="block"
            />
          ) : (
            <Flex
              w="full"
              h={`${el.height ?? 200}px`}
              bg={el.bgColor ?? '#F4F4F5'}
              borderRadius={`${el.borderRadius ?? 16}px`}
              border="1.5px dashed"
              borderColor="#D4D4D8"
              direction="column"
              align="center"
              justify="center"
              gap="6px"
              color="#71717A"
            >
              <LuImage size={26} />
              <Text fontSize="12px" fontWeight="500">
                Haz clic para subir una imagen desde el panel derecho
              </Text>
            </Flex>
          )}
        </Box>
      )
    }

    if (el.type === 'box') {
      return (
        <Box
          key={el.id}
          {...wrapperStyle}
          bg={el.bgColor ?? '#FFF1E6'}
          border="1px solid"
          borderColor={el.borderColor ?? '#FF6900'}
          borderRadius={`${el.borderRadius ?? 16}px`}
          p={`${el.padding ?? 20}px`}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement(el.id)
          }}
        >
          <Text
            fontSize={`${el.fontSize ?? 14}px`}
            color={el.textColor ?? '#18181B'}
            textAlign={el.textAlign ?? 'left'}
            lineHeight="1.5"
          >
            {el.content}
          </Text>
        </Box>
      )
    }

    return (
      <Flex
        key={el.id}
        {...wrapperStyle}
        justify={
          el.textAlign === 'center'
            ? 'center'
            : el.textAlign === 'right'
              ? 'flex-end'
              : 'flex-start'
        }
        onClick={(e) => {
          e.stopPropagation()
          onSelectElement(el.id)
        }}
      >
        <Button
          h="40px"
          px="22px"
          borderRadius={`${el.borderRadius ?? 999}px`}
          bg={el.bgColor ?? UI_TOKENS.brandOrange}
          color={el.textColor ?? '#FFFFFF'}
          fontSize={`${el.fontSize ?? 14}px`}
          fontWeight={el.fontWeight ?? '600'}
          pointerEvents="none"
        >
          {el.content}
        </Button>
      </Flex>
    )
  }

  return (
    <Box
      position="relative"
      p={{ base: '20px', md: '28px' }}
      borderRadius="18px"
      bg={sec.bgColor ?? (sec.type === 'cta' ? '#FFF1E6' : 'white')}
      border="2px solid"
      borderColor={isSelected && !selectedElementId ? UI_TOKENS.brandOrange : 'transparent'}
      boxShadow={isSelected ? '0 8px 24px rgba(255,105,0,0.08)' : 'none'}
      cursor="pointer"
      transition="all 0.15s ease"
      _hover={{ borderColor: isSelected && !selectedElementId ? UI_TOKENS.brandOrange : '#E4E4E7' }}
      onClick={onSelectSection}
    >
      {sec.type === 'hero' && (
        <Stack gap="10px" align="center" textAlign="center" py="12px">
          <Badge borderRadius="full" px="12px" h="24px" bg="#FFF1E6" color={UI_TOKENS.brandOrange} fontSize="11px" fontWeight="600">
            Programa Oficial Primax
          </Badge>
          <Text fontSize={{ base: '24px', md: '32px' }} fontWeight="800" color={sec.accent || '#18181B'} letterSpacing="-0.02em" lineHeight="1.15">
            {sec.title}
          </Text>
          <Text maxW="640px" fontSize="15px" color="#52525B" lineHeight="1.5">
            {sec.subtitle}
          </Text>
        </Stack>
      )}

      {sec.type === 'kpis' && (
        <SimpleGrid columns={{ base: 1, md: Math.max(1, kpiParts.length) }} gap="14px">
          {kpiParts.map((val, idx) => (
            <Box key={idx} p="18px 20px" borderRadius="16px" border="1px solid" borderColor="#E4E4E7" bg="white">
              <Text fontSize="28px" fontWeight="800" color={sec.accent || '#18181B'} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {val}
              </Text>
              <Text fontSize="13px" color="#71717A" mt="4px">
                {kpiLabels[idx] ?? 'Indicador'}
              </Text>
            </Box>
          ))}
        </SimpleGrid>
      )}

      {sec.type === 'benefits' && (
        <Stack gap="16px">
          <Box textAlign="center">
            <Text fontSize="20px" fontWeight="700" color={sec.accent || UI_TOKENS.brandOrange}>
              {sec.title}
            </Text>
            <Text fontSize="14px" color="#71717A" mt="4px">
              {sec.subtitle}
            </Text>
          </Box>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
            {['Atracción', 'Retención', 'Fidelización'].map((b) => (
              <Box key={b} p="18px" borderRadius="16px" border="1px solid" borderColor="#E4E4E7" bg="white">
                <Text fontSize="14px" fontWeight="700" color="#18181B" mb="6px">
                  {b}
                </Text>
                <Text fontSize="12px" color="#52525B" lineHeight="1.45">
                  Impulsa el desempeño y la recompra en tus estaciones de servicio.
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>
      )}

      {sec.type === 'steps' && (
        <Stack gap="14px">
          <Text fontSize="20px" fontWeight="700" color={sec.accent || '#18181B'} textAlign="center">
            {sec.title}
          </Text>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
            {sec.subtitle.split('·').map((step, i) => (
              <Box key={i} p="16px" borderRadius="14px" border="1px solid" borderColor="#E4E4E7" bg="white">
                <Flex boxSize="28px" borderRadius="full" bg="#FFF1E6" color={UI_TOKENS.brandOrange} fontWeight="700" fontSize="13px" align="center" justify="center" mb="8px">
                  {i + 1}
                </Flex>
                <Text fontSize="13px" color="#27272A" fontWeight="500">
                  {step.replace(/^\s*\d+\.\s*/, '').trim()}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>
      )}

      {sec.type === 'cta' && (
        <Flex justify="space-between" align="center" gap="16px" flexWrap="wrap">
          <Box>
            <Text fontSize="17px" fontWeight="700" color="#18181B">
              {sec.title}
            </Text>
            <Text fontSize="13px" color="#52525B" mt="2px">
              {sec.subtitle}
            </Text>
          </Box>
          <Button h="40px" px="22px" borderRadius="full" bg={sec.accent || UI_TOKENS.brandOrange} color="white" fontWeight="600" pointerEvents="none">
            Continuar a inscripción de estaciones
          </Button>
        </Flex>
      )}

      {sec.type === 'custom' && (!sec.elements || sec.elements.length === 0) && (
        <Stack gap="6px" textAlign="center" py="16px">
          <Text fontSize="16px" fontWeight="700" color="#18181B">
            {sec.title}
          </Text>
          <Text fontSize="13px" color="#71717A">
            {sec.subtitle}
          </Text>
        </Stack>
      )}

      {/* Elementos libres estilo Wix añadidos a esta sección */}
      {sec.elements && sec.elements.length > 0 && (
        <Stack gap="14px" mt={sec.type === 'custom' ? '0' : '16px'}>
          {sec.elements.map(renderElement)}
        </Stack>
      )}
    </Box>
  )
}

export function LandingBuilderView({
  campana,
  initialMode,
  onBack,
  onSave,
}: {
  campana: CampanaEntity
  initialMode: LandingBuildMode
  onBack: () => void
  onSave: (config: LandingBuilderConfig) => void
}) {
  const existing = getLandingBuilderConfig(campana)
  const [mode, setMode] = useState<LandingBuildMode>(initialMode)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [leftTab, setLeftTab] = useState<'elements' | 'sections'>('elements')
  const [sections, setSections] = useState<LandingSectionBlock[]>(existing.sections)
  const [selectedSectionId, setSelectedSectionId] = useState<string>(existing.sections[0]?.id ?? '')
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
  const [nativeFileName, setNativeFileName] = useState(existing.nativeFileName ?? '')
  const [nativeHtml, setNativeHtml] = useState(
    existing.nativeHtml ??
      `<section style="padding:40px 24px;text-align:center;font-family:sans-serif">\n  <h1 style="color:#18181B;margin-bottom:8px">${campana.nombre}</h1>\n  <p style="color:#52525B">Edita o sube tu archivo HTML nativo para previsualizar la landing aquí.</p>\n</section>`,
  )
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const imgInputRef = useRef<HTMLInputElement | null>(null)

  const selectedSection = sections.find((s) => s.id === selectedSectionId) ?? null
  const selectedElement =
    selectedSection?.elements?.find((el) => el.id === selectedElementId) ?? null

  const updateSelectedSection = (patch: Partial<LandingSectionBlock>) => {
    if (!selectedSection) return
    setSections((prev) =>
      prev.map((s) => (s.id === selectedSection.id ? { ...s, ...patch } : s)),
    )
  }

  const updateSelectedElement = (patch: Partial<LandingCanvasElement>) => {
    if (!selectedSection || !selectedElementId) return
    setSections((prev) =>
      prev.map((s) =>
        s.id === selectedSection.id
          ? {
              ...s,
              elements: (s.elements ?? []).map((el) =>
                el.id === selectedElementId ? { ...el, ...patch } : el,
              ),
            }
          : s,
      ),
    )
  }

  const deleteSelectedElement = () => {
    if (!selectedSection || !selectedElementId) return
    setSections((prev) =>
      prev.map((s) =>
        s.id === selectedSection.id
          ? { ...s, elements: (s.elements ?? []).filter((el) => el.id !== selectedElementId) }
          : s,
      ),
    )
    setSelectedElementId(null)
  }

  const moveSelectedElement = (delta: -1 | 1) => {
    if (!selectedSection || !selectedElementId) return
    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== selectedSection.id) return s
        const list = [...(s.elements ?? [])]
        const idx = list.findIndex((el) => el.id === selectedElementId)
        const nextIdx = idx + delta
        if (idx === -1 || nextIdx < 0 || nextIdx >= list.length) return s
        const [item] = list.splice(idx, 1)
        list.splice(nextIdx, 0, item)
        return { ...s, elements: list }
      }),
    )
  }

  const addElementToSelectedSection = (tpl: (typeof ELEMENT_CATALOG)[number]) => {
    const newEl = tpl.create()
    let targetId = selectedSectionId
    if (!targetId || !sections.some((s) => s.id === targetId)) {
      const newSec: LandingSectionBlock = {
        id: `sec-${Date.now()}`,
        type: 'custom',
        title: 'Sección personalizada',
        subtitle: '',
        accent: UI_TOKENS.brandOrange,
        bgColor: '#FFFFFF',
        visible: true,
        elements: [newEl],
      }
      setSections((prev) => [...prev, newSec])
      setSelectedSectionId(newSec.id)
      setSelectedElementId(newEl.id)
      return
    }
    setSections((prev) =>
      prev.map((s) =>
        s.id === targetId ? { ...s, elements: [...(s.elements ?? []), newEl] } : s,
      ),
    )
    setSelectedElementId(newEl.id)
    toaster.create({ title: `${tpl.label} añadido`, type: 'success' })
  }

  const moveSection = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta
    if (nextIdx < 0 || nextIdx >= sections.length) return
    setSections((prev) => {
      const copy = [...prev]
      const [item] = copy.splice(index, 1)
      copy.splice(nextIdx, 0, item)
      return copy
    })
  }

  const addSection = (tpl: (typeof SECTION_CATALOG)[number]) => {
    const newSec: LandingSectionBlock = {
      id: `sec-${Date.now()}`,
      type: tpl.type,
      title: tpl.title,
      subtitle: tpl.subtitle,
      accent: UI_TOKENS.brandOrange,
      bgColor: tpl.bgColor,
      visible: true,
      elements: [],
    }
    setSections((prev) => [...prev, newSec])
    setSelectedSectionId(newSec.id)
    setSelectedElementId(null)
  }

  const handleElementImageUpload = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSelectedElement({ imageUrl: reader.result, content: file.name })
      }
    }
    reader.readAsDataURL(file)
    ev.target.value = ''
  }

  const handleNativeFile = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]
    if (!file) return
    setNativeFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNativeHtml(reader.result)
        toaster.create({ title: `Archivo cargado: ${file.name}`, type: 'success' })
      }
    }
    reader.readAsText(file)
    ev.target.value = ''
  }

  const persist = (status: 'borrador' | 'publicada') => {
    onSave({
      mode,
      status,
      sections,
      nativeFileName,
      nativeHtml,
      updatedAt: new Date().toISOString().slice(0, 10),
    })
    toaster.create({
      title: status === 'publicada' ? 'Landing publicada' : 'Borrador guardado',
      type: 'success',
    })
  }

  return (
    <Stack gap="16px" flex="1" w="full">
      <Flex
        bg="white"
        px="20px"
        py="14px"
        borderRadius="20px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
        justify="space-between"
        align="center"
        gap="12px"
        flexWrap="wrap"
      >
        <HStack gap="10px">
          <IconButton
            aria-label="Volver"
            borderRadius="full"
            boxSize="36px"
            bg={UI_TOKENS.mutedBg}
            variant="plain"
            onClick={onBack}
          >
            <LuArrowLeft size={16} />
          </IconButton>
          <HStack gap="8px">
            <Text fontSize="17px" fontWeight="700" color={UI_TOKENS.headingColor}>
              {mode === 'visual' ? 'Editor visual (Wix)' : 'Landing con Archivo Nativo'}
            </Text>
            <Badge borderRadius="full" px="10px" bg="#FFF1E6" color={UI_TOKENS.brandOrange} fontSize="11px">
              {campana.nombre}
            </Badge>
          </HStack>
        </HStack>

        <HStack gap="8px" flexWrap="wrap">
          <HStack bg="#F4F4F5" p="3px" borderRadius="full" gap="2px">
            <Button
              size="2xs"
              h="28px"
              px="10px"
              borderRadius="full"
              variant="plain"
              bg={mode === 'visual' ? 'white' : 'transparent'}
              fontSize="11px"
              fontWeight="600"
              onClick={() => setMode('visual')}
            >
              Visual
            </Button>
            <Button
              size="2xs"
              h="28px"
              px="10px"
              borderRadius="full"
              variant="plain"
              bg={mode === 'native' ? 'white' : 'transparent'}
              fontSize="11px"
              fontWeight="600"
              onClick={() => setMode('native')}
            >
              Archivo nativo
            </Button>
          </HStack>

          <HStack bg="#F4F4F5" p="3px" borderRadius="full" gap="2px">
            <IconButton
              aria-label="Desktop"
              size="2xs"
              boxSize="28px"
              borderRadius="full"
              variant="plain"
              bg={device === 'desktop' ? 'white' : 'transparent'}
              onClick={() => setDevice('desktop')}
            >
              <LuMonitor size={14} />
            </IconButton>
            <IconButton
              aria-label="Mobile"
              size="2xs"
              boxSize="28px"
              borderRadius="full"
              variant="plain"
              bg={device === 'mobile' ? 'white' : 'transparent'}
              onClick={() => setDevice('mobile')}
            >
              <LuSmartphone size={14} />
            </IconButton>
          </HStack>

          <Button size="xs" h="34px" px="14px" borderRadius="full" variant="plain" bg={UI_TOKENS.mutedBg} fontWeight="600" onClick={() => persist('borrador')}>
            Guardar borrador
          </Button>
          <Button size="xs" h="34px" px="16px" borderRadius="full" bg={UI_TOKENS.brandOrange} color="white" fontWeight="600" _hover={{ bg: UI_TOKENS.brandOrangeHover }} onClick={() => persist('publicada')}>
            Publicar landing
          </Button>
        </HStack>
      </Flex>

      {mode === 'native' ? (
        <Grid templateColumns={{ base: '1fr', lg: '380px 1fr' }} gap="16px">
          <Box bg="white" p="20px" borderRadius="20px" border="1px solid" borderColor="#F4F4F5" boxShadow={UI_TOKENS.cardShadow}>
            <Stack gap="14px">
              <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                Subir archivo de código (.html)
              </Text>
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm,.txt"
                style={{ display: 'none' }}
                onChange={handleNativeFile}
              />
              <Button
                h="40px"
                borderRadius="full"
                variant="plain"
                bg={UI_TOKENS.brandOrangeSoft}
                color={UI_TOKENS.brandOrange}
                fontWeight="600"
                gap="8px"
                onClick={() => fileInputRef.current?.click()}
              >
                <LuUpload size={15} />
                {nativeFileName ? `Reemplazar (${nativeFileName})` : 'Seleccionar archivo .html'}
              </Button>
              <Box>
                <Text fontSize="12px" fontWeight="600" mb="6px">
                  Código HTML nativo
                </Text>
                <Textarea
                  fontFamily="mono"
                  fontSize="12px"
                  rows={14}
                  borderRadius="12px"
                  value={nativeHtml}
                  onChange={(e) => setNativeHtml(e.target.value)}
                />
              </Box>
            </Stack>
          </Box>

          <Flex justify="center" bg="#F4F4F5" p="20px" borderRadius="20px">
            <Box
              w="full"
              maxW={device === 'mobile' ? '390px' : '100%'}
              minH="460px"
              bg="white"
              borderRadius="16px"
              overflow="hidden"
              border="1px solid"
              borderColor="#E4E4E7"
              boxShadow="0 10px 28px rgba(24,24,27,0.08)"
            >
              <iframe
                title="Vista previa nativa"
                sandbox="allow-scripts"
                srcDoc={nativeHtml}
                style={{ width: '100%', height: '520px', border: 'none', display: 'block' }}
              />
            </Box>
          </Flex>
        </Grid>
      ) : (
        <Grid templateColumns={{ base: '1fr', xl: '264px 1fr 290px' }} gap="16px" alignItems="start">
          {/* Panel izquierdo: Elementos + Secciones */}
          <Box bg="white" p="14px" borderRadius="20px" border="1px solid" borderColor="#F4F4F5" boxShadow={UI_TOKENS.cardShadow}>
            <HStack bg="#F4F4F5" p="3px" borderRadius="full" gap="2px" mb="14px">
              <Button
                flex="1"
                size="2xs"
                h="28px"
                borderRadius="full"
                variant="plain"
                bg={leftTab === 'elements' ? 'white' : 'transparent'}
                fontSize="11px"
                fontWeight="600"
                onClick={() => setLeftTab('elements')}
              >
                + Elementos
              </Button>
              <Button
                flex="1"
                size="2xs"
                h="28px"
                borderRadius="full"
                variant="plain"
                bg={leftTab === 'sections' ? 'white' : 'transparent'}
                fontSize="11px"
                fontWeight="600"
                onClick={() => setLeftTab('sections')}
              >
                Secciones ({sections.length})
              </Button>
            </HStack>

            {leftTab === 'elements' ? (
              <Stack gap="8px">
                <Text fontSize="11px" color={UI_TOKENS.textMuted} mb="2px">
                  Se añadirán a la sección seleccionada en el lienzo.
                </Text>
                <SimpleGrid columns={2} gap="8px">
                  {ELEMENT_CATALOG.map((tpl) => {
                    const Icon = tpl.Icon
                    return (
                      <Flex
                        key={tpl.type}
                        direction="column"
                        align="center"
                        justify="center"
                        gap="6px"
                        p="12px 8px"
                        borderRadius="12px"
                        border="1px solid"
                        borderColor="#E4E4E7"
                        bg="white"
                        cursor="pointer"
                        _hover={{
                          borderColor: UI_TOKENS.brandOrange,
                          bg: UI_TOKENS.brandOrangeSoft,
                          color: UI_TOKENS.brandOrange,
                        }}
                        transition="all 0.15s ease"
                        onClick={() => addElementToSelectedSection(tpl)}
                      >
                        <Icon size={18} />
                        <Text fontSize="11px" fontWeight="600">
                          {tpl.label}
                        </Text>
                      </Flex>
                    )
                  })}
                </SimpleGrid>

                <Box pt="12px" mt="6px" borderTop="1px solid" borderColor="#F4F4F5">
                  <Text fontSize="12px" fontWeight="700" color={UI_TOKENS.headingColor} mb="8px">
                    + Añadir sección lista
                  </Text>
                  <Stack gap="6px">
                    {SECTION_CATALOG.map((tpl) => (
                      <Button
                        key={tpl.type}
                        size="xs"
                        h="32px"
                        justifyContent="flex-start"
                        borderRadius="8px"
                        variant="plain"
                        bg={UI_TOKENS.mutedBg}
                        fontSize="12px"
                        gap="6px"
                        onClick={() => addSection(tpl)}
                      >
                        <LuPlus size={12} />
                        {tpl.label}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            ) : (
              <Stack gap="6px">
                {sections.map((sec, idx) => {
                  const active = sec.id === selectedSectionId
                  return (
                    <Flex
                      key={sec.id}
                      p="8px 10px"
                      borderRadius="10px"
                      border="1px solid"
                      borderColor={active ? UI_TOKENS.brandOrange : '#E4E4E7'}
                      bg={active ? UI_TOKENS.brandOrangeSoft : 'white'}
                      align="center"
                      justify="space-between"
                      gap="6px"
                      cursor="pointer"
                      opacity={sec.visible ? 1 : 0.55}
                      onClick={() => {
                        setSelectedSectionId(sec.id)
                        setSelectedElementId(null)
                      }}
                    >
                      <Text fontSize="12px" fontWeight="600" truncate>
                        {sec.title}
                      </Text>
                      <HStack gap="2px" onClick={(e) => e.stopPropagation()}>
                        <IconButton aria-label="Subir" size="2xs" variant="plain" onClick={() => moveSection(idx, -1)}>
                          <LuArrowUp size={12} />
                        </IconButton>
                        <IconButton aria-label="Bajar" size="2xs" variant="plain" onClick={() => moveSection(idx, 1)}>
                          <LuArrowDown size={12} />
                        </IconButton>
                        <IconButton
                          aria-label="Visibilidad"
                          size="2xs"
                          variant="plain"
                          onClick={() =>
                            setSections((prev) =>
                              prev.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s)),
                            )
                          }
                        >
                          {sec.visible ? <LuEye size={12} /> : <LuEyeOff size={12} />}
                        </IconButton>
                        <IconButton
                          aria-label="Eliminar"
                          size="2xs"
                          variant="plain"
                          color={UI_TOKENS.errorText}
                          onClick={() => setSections((prev) => prev.filter((s) => s.id !== sec.id))}
                        >
                          <LuTrash2 size={12} />
                        </IconButton>
                      </HStack>
                    </Flex>
                  )
                })}
              </Stack>
            )}
          </Box>

          {/* Lienzo central: DISEÑO REAL WYSIWYG */}
          <Flex justify="center" bg="#F4F4F5" p="20px" borderRadius="20px" minH="540px">
            <Stack
              w="full"
              maxW={device === 'mobile' ? '390px' : '100%'}
              bg="white"
              p={{ base: '12px', md: '20px' }}
              borderRadius="20px"
              gap="16px"
              boxShadow="0 12px 32px rgba(24,24,27,0.08)"
            >
              {sections.filter((s) => s.visible).length === 0 ? (
                <Text py="48px" textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                  No hay secciones visibles. Añade una desde el panel izquierdo.
                </Text>
              ) : (
                sections
                  .filter((s) => s.visible)
                  .map((sec) => (
                    <RealSectionPreview
                      key={sec.id}
                      sec={sec}
                      isSelected={sec.id === selectedSectionId}
                      selectedElementId={sec.id === selectedSectionId ? selectedElementId : null}
                      onSelectSection={() => {
                        setSelectedSectionId(sec.id)
                        setSelectedElementId(null)
                      }}
                      onSelectElement={(elId) => {
                        setSelectedSectionId(sec.id)
                        setSelectedElementId(elId)
                      }}
                    />
                  ))
              )}
            </Stack>
          </Flex>

          {/* Panel derecho: Inspector real de Elemento o Sección */}
          <Box bg="white" p="16px" borderRadius="20px" border="1px solid" borderColor="#F4F4F5" boxShadow={UI_TOKENS.cardShadow}>
            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleElementImageUpload}
            />

            {selectedElement ? (
              <Stack gap="12px">
                <Flex justify="space-between" align="center">
                  <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    Editar {selectedElement.type}
                  </Text>
                  <HStack gap="2px">
                    <IconButton aria-label="Subir elemento" size="2xs" variant="plain" onClick={() => moveSelectedElement(-1)}>
                      <LuArrowUp size={13} />
                    </IconButton>
                    <IconButton aria-label="Bajar elemento" size="2xs" variant="plain" onClick={() => moveSelectedElement(1)}>
                      <LuArrowDown size={13} />
                    </IconButton>
                    <IconButton aria-label="Eliminar elemento" size="2xs" variant="plain" color={UI_TOKENS.errorText} onClick={deleteSelectedElement}>
                      <LuTrash2 size={13} />
                    </IconButton>
                  </HStack>
                </Flex>

                {selectedElement.type === 'image' ? (
                  <Stack gap="10px">
                    <Button
                      size="sm"
                      h="38px"
                      borderRadius="full"
                      bg={UI_TOKENS.brandOrange}
                      color="white"
                      gap="6px"
                      onClick={() => imgInputRef.current?.click()}
                    >
                      <LuUpload size={14} />
                      Subir imagen
                    </Button>
                    <Box>
                      <Text fontSize="11px" fontWeight="600" mb="4px">
                        Alto (px)
                      </Text>
                      <Input
                        type="number"
                        h="36px"
                        fontSize="13px"
                        value={selectedElement.height ?? 200}
                        onChange={(e) => updateSelectedElement({ height: Math.max(80, Number(e.target.value) || 200) })}
                      />
                    </Box>
                    <Box>
                      <Text fontSize="11px" fontWeight="600" mb="4px">
                        Redondeo (px)
                      </Text>
                      <Input
                        type="number"
                        h="36px"
                        fontSize="13px"
                        value={selectedElement.borderRadius ?? 16}
                        onChange={(e) => updateSelectedElement({ borderRadius: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </Box>
                  </Stack>
                ) : (
                  <Stack gap="12px">
                    <Box>
                      <Text fontSize="11px" fontWeight="600" mb="4px">
                        Texto / contenido
                      </Text>
                      <Textarea
                        fontSize="13px"
                        rows={selectedElement.type === 'heading' || selectedElement.type === 'button' ? 2 : 4}
                        value={selectedElement.content}
                        onChange={(e) => updateSelectedElement({ content: e.target.value })}
                      />
                    </Box>

                    <SimpleGrid columns={2} gap="8px">
                      <Box>
                        <Text fontSize="11px" fontWeight="600" mb="4px">
                          Tamaño (px)
                        </Text>
                        <Input
                          type="number"
                          h="36px"
                          fontSize="13px"
                          value={selectedElement.fontSize ?? 14}
                          onChange={(e) => updateSelectedElement({ fontSize: Math.max(10, Number(e.target.value) || 14) })}
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight="600" mb="4px">
                          Alineación
                        </Text>
                        <HStack gap="4px">
                          {(
                            [
                              { id: 'left', Icon: LuAlignLeft },
                              { id: 'center', Icon: LuAlignCenter },
                              { id: 'right', Icon: LuAlignRight },
                            ] as const
                          ).map(({ id, Icon }) => (
                            <IconButton
                              key={id}
                              aria-label={id}
                              size="xs"
                              flex="1"
                              h="36px"
                              borderRadius="8px"
                              variant="plain"
                              bg={selectedElement.textAlign === id ? '#FFF1E6' : '#F4F4F5'}
                              color={selectedElement.textAlign === id ? UI_TOKENS.brandOrange : '#18181B'}
                              onClick={() => updateSelectedElement({ textAlign: id })}
                            >
                              <Icon size={14} />
                            </IconButton>
                          ))}
                        </HStack>
                      </Box>
                    </SimpleGrid>

                    <Box>
                      <Text fontSize="11px" fontWeight="600" mb="6px">
                        Color de texto
                      </Text>
                      <HStack gap="6px" flexWrap="wrap">
                        {PALETTE.map((c) => (
                          <Box
                            key={c}
                            boxSize="22px"
                            borderRadius="full"
                            bg={c}
                            cursor="pointer"
                            border="1.5px solid"
                            borderColor={selectedElement.textColor === c ? '#09090B' : '#D4D4D8'}
                            onClick={() => updateSelectedElement({ textColor: c })}
                          />
                        ))}
                      </HStack>
                    </Box>

                    {(selectedElement.type === 'box' || selectedElement.type === 'button') && (
                      <Box>
                        <Text fontSize="11px" fontWeight="600" mb="6px">
                          Color de fondo
                        </Text>
                        <HStack gap="6px" flexWrap="wrap">
                          {PALETTE.map((c) => (
                            <Box
                              key={c}
                              boxSize="22px"
                              borderRadius="full"
                              bg={c}
                              cursor="pointer"
                              border="1.5px solid"
                              borderColor={selectedElement.bgColor === c ? '#09090B' : '#D4D4D8'}
                              onClick={() => updateSelectedElement({ bgColor: c })}
                            />
                          ))}
                        </HStack>
                      </Box>
                    )}
                  </Stack>
                )}
              </Stack>
            ) : selectedSection ? (
              <Stack gap="12px">
                <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor}>
                  Propiedades de sección
                </Text>
                <Box>
                  <Text fontSize="11px" fontWeight="600" mb="4px">
                    Título
                  </Text>
                  <Input
                    h="38px"
                    fontSize="13px"
                    value={selectedSection.title}
                    onChange={(e) => updateSelectedSection({ title: e.target.value })}
                  />
                </Box>
                <Box>
                  <Text fontSize="11px" fontWeight="600" mb="4px">
                    Subtítulo / contenido
                  </Text>
                  <Textarea
                    fontSize="13px"
                    rows={4}
                    value={selectedSection.subtitle}
                    onChange={(e) => updateSelectedSection({ subtitle: e.target.value })}
                  />
                </Box>
                <Box>
                  <Text fontSize="11px" fontWeight="600" mb="6px">
                    Color de acento
                  </Text>
                  <HStack gap="6px" flexWrap="wrap">
                    {PALETTE.slice(0, 5).map((c) => (
                      <Box
                        key={c}
                        boxSize="24px"
                        borderRadius="full"
                        bg={c}
                        cursor="pointer"
                        border="2px solid"
                        borderColor={selectedSection.accent === c ? '#09090B' : 'transparent'}
                        onClick={() => updateSelectedSection({ accent: c })}
                      />
                    ))}
                  </HStack>
                </Box>
                <Box>
                  <Text fontSize="11px" fontWeight="600" mb="6px">
                    Fondo de sección
                  </Text>
                  <HStack gap="6px" flexWrap="wrap">
                    {['#FFFFFF', '#FFF1E6', '#F4F4F5', '#18181B'].map((c) => (
                      <Box
                        key={c}
                        boxSize="24px"
                        borderRadius="full"
                        bg={c}
                        cursor="pointer"
                        border="1.5px solid"
                        borderColor={selectedSection.bgColor === c ? '#FF6900' : '#D4D4D8'}
                        onClick={() => updateSelectedSection({ bgColor: c })}
                      />
                    ))}
                  </HStack>
                </Box>
              </Stack>
            ) : (
              <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                Selecciona una sección o elemento del lienzo para editar sus propiedades.
              </Text>
            )}
          </Box>
        </Grid>
      )}
    </Stack>
  )
}
