import { useRef, useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  Flex,
  HStack,
  IconButton,
  Image,
  Menu,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuCheck,
  LuEllipsisVertical,
  LuPlus,
  LuShieldAlert,
} from 'react-icons/lu'
import saboresCardBg from '../../../assets/sabores-colombia-card.svg'
import {
  UI_TOKENS,
  formatSpanishDate,
  getAllVisibleEds,
  type Eds,
  type OperadoresStore,
} from '../../operadores/domain'
import type { CampanaEntity } from '../domain'

type EnrollmentStep = 1 | 2 | 3 | 4

function RegisteredCheckCircleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4C13.75 4 15.37 4.56 16.69 5.5"
        stroke={UI_TOKENS.brandOrange}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8.5 12L11 14.5L19.5 6"
        stroke={UI_TOKENS.brandOrange}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronToggleIcon({ up = false }: { up?: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: up ? 'rotate(180deg)' : undefined, transition: 'transform 0.15s ease' }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function ContractConfirmIllustration() {
  return (
    <svg width="132" height="142" viewBox="0 0 132 142" fill="none">
      <rect
        x="34"
        y="12"
        width="72"
        height="108"
        rx="4"
        fill="white"
        stroke="#1E22AA"
        strokeWidth="3"
      />
      <path
        d="M34 114C34 121 40 126 48 126H112C112 120 108 114 102 114H34Z"
        fill="white"
        stroke="#1E22AA"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M54 12V18C54 20.2 55.8 22 58 22H82C84.2 22 86 20.2 86 18V12"
        stroke="#1E22AA"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="66" y1="38" x2="94" y2="38" stroke="#1E22AA" strokeWidth="3" strokeLinecap="round" />
      <line x1="66" y1="50" x2="94" y2="50" stroke="#1E22AA" strokeWidth="3" strokeLinecap="round" />
      <line x1="66" y1="62" x2="90" y2="62" stroke="#1E22AA" strokeWidth="3" strokeLinecap="round" />
      <line x1="48" y1="84" x2="48" y2="104" stroke="#1E22AA" strokeWidth="3" strokeLinecap="round" />
      <line x1="54" y1="104" x2="72" y2="104" stroke="#1E22AA" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M54 88L59 95L74 83"
        stroke="#FF6900"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 26L14 33V52C14 66 23 76 34 81C45 76 54 66 54 52V33L34 26Z"
        fill="white"
        stroke="#1E22AA"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="52" r="11" fill="#FF6900" />
      <circle
        cx="34"
        cy="52"
        r="11"
        stroke="#1E22AA"
        strokeWidth="2.6"
        strokeDasharray="54 14"
      />
      <path
        d="M29 52L32.8 56L41 47"
        stroke="#1E22AA"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="rotate(38 98 78)">
        <rect
          x="92"
          y="46"
          width="12"
          height="46"
          rx="2"
          fill="white"
          stroke="#1E22AA"
          strokeWidth="2.8"
        />
        <rect x="92" y="54" width="12" height="8" fill="#EEEEFC" stroke="#1E22AA" strokeWidth="2.2" />
        <path
          d="M92 92L98 110L104 92H92Z"
          fill="#FF6900"
          stroke="#1E22AA"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="98" y1="98" x2="98" y2="109" stroke="#1E22AA" strokeWidth="2.2" />
      </g>
    </svg>
  )
}

function ConfirmedCheckBadge() {
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" fill="none">
      <circle cx="52" cy="52" r="35" fill="#FF6900" />
      <path
        d="M92 56C92 76.9868 74.9868 94 54 94C33.0132 94 16 76.9868 16 56C16 35.0132 33.0132 18 54 18C63.8 18 72.7 21.7 79.4 27.8"
        stroke="#1E22AA"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M36 55L51 70L95 26"
        stroke="#1E22AA"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SignaturePad({
  hasSignature,
  onSignedChange,
}: {
  hasSignature: boolean
  onSignedChange: (signed: boolean) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)

  const getCoords = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY,
    }
  }

  const handlePointerDown = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    canvas.setPointerCapture(ev.pointerId)
    drawingRef.current = true
    const { x, y } = getCoords(ev)
    ctx.strokeStyle = '#18181B'
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const handlePointerMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { x, y } = getCoords(ev)
    ctx.lineTo(x, y)
    ctx.stroke()
    if (!hasSignature) onSignedChange(true)
  }

  const handlePointerUp = () => {
    drawingRef.current = false
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    onSignedChange(false)
  }

  return (
    <Box w="full">
      <Flex justify="space-between" align="center" mb="8px">
        <Text fontSize="13px" fontWeight="600" color={UI_TOKENS.headingColor}>
          Firma
        </Text>
        {hasSignature && (
          <Button
            size="2xs"
            h="24px"
            px="10px"
            borderRadius="full"
            variant="plain"
            bg={UI_TOKENS.mutedBg}
            color={UI_TOKENS.textMuted}
            fontSize="11px"
            _hover={{ bg: '#E4E4E7', color: UI_TOKENS.textPrimary }}
            onClick={clearCanvas}
          >
            Limpiar firma
          </Button>
        )}
      </Flex>

      <Box
        position="relative"
        w="full"
        h="156px"
        borderRadius="16px"
        bg="#FAFAFA"
        border="1px solid"
        borderColor={hasSignature ? UI_TOKENS.brandOrange : '#E4E4E7'}
        overflow="hidden"
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          width={680}
          height={156}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: 'crosshair',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />

        <Text
          position="absolute"
          bottom="12px"
          left="50%"
          transform="translateX(-50%)"
          fontSize="12px"
          color={UI_TOKENS.textSubtle}
          pointerEvents="none"
          userSelect="none"
        >
          Firma aqui
        </Text>
      </Box>
    </Box>
  )
}

function SelectableEdsCard({
  eds,
  selected,
  whiteSurface = false,
  onToggle,
}: {
  eds: Eds
  selected: boolean
  whiteSurface?: boolean
  onToggle: () => void
}) {
  const cleanCode = eds.pbl.replace(/^PBL[-\s]*/i, '')
  return (
    <Flex
      p="16px 18px"
      borderRadius="16px"
      bg={selected ? UI_TOKENS.brandOrangeSoft : whiteSurface ? 'white' : '#FAFAFA'}
      border="1.5px solid"
      borderColor={selected ? UI_TOKENS.brandOrange : '#F4F4F5'}
      align="center"
      justify="space-between"
      gap="12px"
      cursor="pointer"
      transition="all 0.15s ease"
      _hover={{
        borderColor: selected ? UI_TOKENS.brandOrange : '#E4E4E7',
        bg: selected ? UI_TOKENS.brandOrangeSoft : whiteSurface ? '#FAFAFA' : '#F4F4F5',
      }}
      onClick={onToggle}
    >
      <Box minW={0}>
        <Text
          fontSize="11px"
          fontWeight="600"
          color={selected ? UI_TOKENS.brandOrange : UI_TOKENS.textSubtle}
          mb="3px"
        >
          {cleanCode}
        </Text>
        <Text fontSize="13px" fontWeight="700" color={UI_TOKENS.headingColor} truncate>
          {eds.nombre}, {eds.direccion}
        </Text>
      </Box>

      <Flex
        boxSize="30px"
        minW="30px"
        borderRadius="full"
        bg={selected ? UI_TOKENS.brandOrange : whiteSurface ? '#FAFAFA' : 'white'}
        color={selected ? 'white' : UI_TOKENS.brandOrange}
        boxShadow="0 2px 6px rgba(24, 24, 27, 0.05)"
        align="center"
        justify="center"
        flexShrink={0}
      >
        {selected ? <LuCheck size={14} /> : <LuPlus size={15} />}
      </Flex>
    </Flex>
  )
}

export function StationEnrollmentWizard({
  campana,
  operadoresStore,
  onCancel,
  onCompleteEnrollment,
}: {
  campana: CampanaEntity
  operadoresStore: OperadoresStore
  onCancel: () => void
  onCompleteEnrollment: (selectedEdsIds: string[]) => void
}) {
  const allEds = getAllVisibleEds(operadoresStore)
  const registeredSet = new Set(campana.estacionesInscritasIds)
  const registeredStations = allEds.filter((e) => registeredSet.has(e.id))
  const unregisteredStations = allEds.filter((e) => !registeredSet.has(e.id))
  const hasAlreadyRegistered = registeredStations.length > 0

  const [step, setStep] = useState<EnrollmentStep>(1)
  const [newlySelectedIds, setNewlySelectedIds] = useState<string[]>([])
  const [showAllRegistered, setShowAllRegistered] = useState(false)
  const [acceptDatos, setAcceptDatos] = useState(false)
  const [acceptVoluntaria, setAcceptVoluntaria] = useState(false)
  const [acceptTerminos, setAcceptTerminos] = useState(false)
  const [hasSignature, setHasSignature] = useState(false)
  const [stepError, setStepError] = useState('')

  const bannerSrc =
    campana.imagenDesktopUrl || campana.bannerDestacadoUrl || saboresCardBg

  const toggleStation = (edsId: string) => {
    setStepError('')
    setNewlySelectedIds((prev) =>
      prev.includes(edsId) ? prev.filter((id) => id !== edsId) : [...prev, edsId],
    )
  }

  const handleBackButton = () => {
    setStepError('')
    if (step === 1 || step === 4) {
      onCancel()
      return
    }
    setStep((prev) => (prev - 1) as EnrollmentStep)
  }

  const goFromStep1 = () => {
    if (newlySelectedIds.length === 0) {
      setStepError(
        unregisteredStations.length === 0
          ? 'Todas las estaciones disponibles ya se encuentran registradas en esta campaña.'
          : 'Selecciona al menos una (1) estación sin registrar para continuar.',
      )
      return
    }
    setStepError('')
    setStep(2)
  }

  const goFromStep2 = () => {
    if (!acceptDatos || !acceptVoluntaria || !acceptTerminos) {
      setStepError('Debes marcar las tres autorizaciones y términos para continuar.')
      return
    }
    if (!hasSignature) {
      setStepError('Dibuja tu firma en el recuadro "Firma aqui" para continuar.')
      return
    }
    setStepError('')
    setStep(3)
  }

  const confirmStep3 = () => {
    const mergedIds = Array.from(
      new Set([...campana.estacionesInscritasIds, ...newlySelectedIds]),
    )
    onCompleteEnrollment(mergedIds)
    setStep(4)
  }

  const countLabel =
    newlySelectedIds.length === 1
      ? 'estación de servicio'
      : 'estaciones de servicio'

  const visibleRegisteredStations = showAllRegistered
    ? registeredStations
    : registeredStations.slice(0, 3)

  return (
    <Box
      bg="white"
      p={{ base: '18px', md: '28px' }}
      borderRadius="24px"
      border="1px solid"
      borderColor="#F4F4F5"
      boxShadow={UI_TOKENS.cardShadow}
    >
      <Stack gap="22px">
        <Flex justify="space-between" align="center" gap="12px">
          <HStack gap="12px">
            <IconButton
              aria-label="Volver"
              borderRadius="full"
              boxSize="36px"
              minW="36px"
              bg={UI_TOKENS.mutedBg}
              color={UI_TOKENS.textPrimary}
              variant="plain"
              _hover={{ bg: '#E4E4E7' }}
              onClick={handleBackButton}
            >
              <LuArrowLeft size={16} />
            </IconButton>

            <Text
              fontSize={{ base: '18px', md: '21px' }}
              fontWeight="700"
              color={UI_TOKENS.headingColor}
              letterSpacing="-0.02em"
            >
              Registro de dealers
            </Text>
          </HStack>

          <HStack gap="10px">
            <Text fontSize="12px" fontWeight="600" color={UI_TOKENS.textSubtle}>
              Paso {step} de 4
            </Text>

            <Menu.Root>
              <Menu.Trigger asChild>
                <IconButton
                  aria-label="Opciones de inscripción"
                  borderRadius="full"
                  boxSize="32px"
                  minW="32px"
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
                    {step === 1 && unregisteredStations.length > 0 && (
                      <Menu.Item
                        value="select-all-pending"
                        borderRadius="8px"
                        fontSize="13px"
                        onClick={() => {
                          setStepError('')
                          setNewlySelectedIds(unregisteredStations.map((e) => e.id))
                        }}
                      >
                        Seleccionar todas las EDS sin registrar
                      </Menu.Item>
                    )}
                    <Menu.Item
                      value="exit"
                      borderRadius="8px"
                      fontSize="13px"
                      onClick={onCancel}
                    >
                      Volver al gestor de campaña
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </HStack>
        </Flex>

        <Box
          w="full"
          h={{ base: '170px', sm: '215px', md: '250px' }}
          borderRadius="20px"
          overflow="hidden"
          bg="#FAF4EC"
          position="relative"
        >
          <Image
            src={bannerSrc}
            alt={campana.nombre}
            w="full"
            h="full"
            objectFit="cover"
            objectPosition="center"
            userSelect="none"
            draggable={false}
          />
        </Box>

        {stepError && (
          <Flex
            maxW="680px"
            w="full"
            mx="auto"
            p="10px 14px"
            borderRadius="12px"
            bg={UI_TOKENS.errorBg}
            color={UI_TOKENS.errorText}
            fontSize="12px"
            fontWeight="600"
            align="center"
            justify="center"
            gap="8px"
          >
            <LuShieldAlert size={15} />
            <Text as="span">{stepError}</Text>
          </Flex>
        )}

        {/* PASO 1: PRIMERA INSCRIPCIÓN */}
        {step === 1 && !hasAlreadyRegistered && (
          <Stack gap="22px" pt="4px" pb="6px">
            <Stack gap="6px" textAlign="center" align="center">
              <Text
                fontSize={{ base: '20px', md: '24px' }}
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
              >
                Selecciona tus estaciones
              </Text>
              <Text fontSize="14px" color={UI_TOKENS.textMuted}>
                Elije las estaciones de servicio que deseas inscribir en el programa
              </Text>
            </Stack>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="14px">
              {allEds.map((eds) => (
                <SelectableEdsCard
                  key={eds.id}
                  eds={eds}
                  selected={newlySelectedIds.includes(eds.id)}
                  onToggle={() => toggleStation(eds.id)}
                />
              ))}
            </SimpleGrid>

            <Flex justify="center" pt="6px">
              <Button
                h="40px"
                px="32px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={goFromStep1}
              >
                Continuar
              </Button>
            </Flex>
          </Stack>
        )}

        {/* PASO 1: CUANDO YA HAY ESTACIONES REGISTRADAS */}
        {step === 1 && hasAlreadyRegistered && (
          <Stack gap="28px" pt="12px" pb="6px">
            <Box
              position="relative"
              pt="30px"
              pb="20px"
              px={{ base: '16px', md: '24px' }}
              borderRadius="24px"
              bg="#F4F4F5"
              border="1.5px solid"
              borderColor={UI_TOKENS.brandOrange}
              boxShadow="0 8px 24px rgba(255, 105, 0, 0.08)"
            >
              <Box
                position="absolute"
                top="-16px"
                left="50%"
                transform="translateX(-50%)"
                px="20px"
                py="6px"
                borderRadius="10px"
                bg="#F57C00"
                color="white"
                fontWeight="700"
                fontSize="14px"
                whiteSpace="nowrap"
                boxShadow="0 4px 12px rgba(245, 124, 0, 0.25)"
              >
                Estaciones registradas: {registeredStations.length}
              </Box>

              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="14px">
                {visibleRegisteredStations.map((eds) => {
                  const cleanCode = eds.pbl.replace(/^PBL[-\s]*/i, '')
                  return (
                    <Flex
                      key={eds.id}
                      p="16px 18px"
                      borderRadius="14px"
                      bg="white"
                      align="center"
                      justify="space-between"
                      gap="12px"
                      boxShadow="0 1px 3px rgba(24, 24, 27, 0.03)"
                    >
                      <Box minW={0}>
                        <Text
                          fontSize="11px"
                          fontWeight="500"
                          color={UI_TOKENS.textSubtle}
                          mb="3px"
                        >
                          {cleanCode}
                        </Text>
                        <Text
                          fontSize="13px"
                          fontWeight="700"
                          color={UI_TOKENS.headingColor}
                          truncate
                        >
                          {eds.nombre}, {eds.direccion}
                        </Text>
                      </Box>

                      <Box flexShrink={0}>
                        <RegisteredCheckCircleIcon />
                      </Box>
                    </Flex>
                  )
                })}
              </SimpleGrid>

              {registeredStations.length > 3 && (
                <Flex justify="center" mt="16px">
                  <Button
                    size="xs"
                    h="28px"
                    px="14px"
                    borderRadius="full"
                    variant="plain"
                    bg="transparent"
                    color={UI_TOKENS.headingColor}
                    fontSize="12px"
                    fontWeight="600"
                    gap="8px"
                    _hover={{ bg: 'rgba(24, 24, 27, 0.05)' }}
                    onClick={() => setShowAllRegistered((prev) => !prev)}
                  >
                    <ChevronToggleIcon up={showAllRegistered} />
                    <Text as="span">
                      {showAllRegistered ? 'Ver menos estaciones' : 'Ver más estaciones'}
                    </Text>
                    <ChevronToggleIcon up={showAllRegistered} />
                  </Button>
                </Flex>
              )}
            </Box>

            <Box
              position="relative"
              pt="30px"
              pb="22px"
              px={{ base: '16px', md: '24px' }}
              borderRadius="24px"
              bg="#F4F4F5"
              border="1px solid"
              borderColor="#E4E4E7"
            >
              <Box
                position="absolute"
                top="-16px"
                left="50%"
                transform="translateX(-50%)"
                px="20px"
                py="6px"
                borderRadius="10px"
                bg="#E4E4E7"
                color={UI_TOKENS.headingColor}
                fontWeight="700"
                fontSize="14px"
                whiteSpace="nowrap"
              >
                Estaciones sin registrar
              </Box>

              {unregisteredStations.length === 0 ? (
                <Text py="12px" textAlign="center" fontSize="13px" color={UI_TOKENS.textMuted}>
                  Todas las estaciones disponibles ya están inscritas en esta campaña.
                </Text>
              ) : (
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="14px">
                  {unregisteredStations.map((eds) => (
                    <SelectableEdsCard
                      key={eds.id}
                      eds={eds}
                      whiteSurface
                      selected={newlySelectedIds.includes(eds.id)}
                      onToggle={() => toggleStation(eds.id)}
                    />
                  ))}
                </SimpleGrid>
              )}
            </Box>

            <Flex justify="center" pt="2px">
              <Button
                h="40px"
                px="32px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontSize="13px"
                fontWeight="600"
                disabled={unregisteredStations.length === 0}
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={goFromStep1}
              >
                Continuar
              </Button>
            </Flex>
          </Stack>
        )}

        {/* PASO 2 */}
        {step === 2 && (
          <Stack gap="20px" maxW="680px" w="full" mx="auto" pt="4px" pb="6px">
            <Stack gap="6px" textAlign="center" align="center">
              <Text
                fontSize={{ base: '20px', md: '24px' }}
                fontWeight="700"
                color={UI_TOKENS.headingColor}
                letterSpacing="-0.02em"
              >
                Aceptar términos y condiciones
              </Text>
              <Text fontSize="14px" color={UI_TOKENS.textMuted}>
                Revisa y acepta nuestros términos y condiciones para continuar con el proceso
              </Text>
            </Stack>

            <Stack gap="14px" pt="4px">
              <Checkbox.Root
                size="sm"
                colorPalette="orange"
                checked={acceptDatos}
                onCheckedChange={(e) => {
                  setStepError('')
                  setAcceptDatos(Boolean(e.checked))
                }}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius="4px" mt="2px">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label fontSize="12px" color={UI_TOKENS.headingColor} lineHeight="1.5">
                  Autorizo el{' '}
                  <Text
                    as="span"
                    color={UI_TOKENS.brandBlue}
                    textDecoration="underline"
                    fontWeight="600"
                  >
                    Tratamiento de Datos Personales.
                  </Text>
                </Checkbox.Label>
              </Checkbox.Root>

              <Checkbox.Root
                size="sm"
                colorPalette="orange"
                alignItems="flex-start"
                checked={acceptVoluntaria}
                onCheckedChange={(e) => {
                  setStepError('')
                  setAcceptVoluntaria(Boolean(e.checked))
                }}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius="4px" mt="3px">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label fontSize="12px" color={UI_TOKENS.headingColor} lineHeight="1.5">
                  Declaro que en nombre propio o que la sociedad que represento participará, de
                  forma voluntaria, en la Actividad Promocional de Primax Colombia denominada “
                  {campana.nombre}” que se llevará a cabo entre el{' '}
                  {formatSpanishDate(campana.fechaInicio)} y{' '}
                  {formatSpanishDate(campana.fechaFin)} en las Estaciones de Servicio Primax
                  participantes e identificadas con la promoción.
                </Checkbox.Label>
              </Checkbox.Root>

              <Checkbox.Root
                size="sm"
                colorPalette="orange"
                alignItems="flex-start"
                checked={acceptTerminos}
                onCheckedChange={(e) => {
                  setStepError('')
                  setAcceptTerminos(Boolean(e.checked))
                }}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius="4px" mt="3px">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label fontSize="12px" color={UI_TOKENS.headingColor} lineHeight="1.5">
                  Con mi firma acepto los Términos y Condiciones de la Actividad Promocional de
                  Primax Colombia denominada “{campana.nombre}” y los Términos y Condiciones de
                  “Inscripción Estaciones de Servicio”.
                </Checkbox.Label>
              </Checkbox.Root>
            </Stack>

            <Box pt="4px">
              <SignaturePad
                hasSignature={hasSignature}
                onSignedChange={(signed) => {
                  setStepError('')
                  setHasSignature(signed)
                }}
              />
            </Box>

            <Flex justify="center" gap="12px" pt="6px">
              <Button
                h="40px"
                px="24px"
                borderRadius="full"
                variant="plain"
                bg={UI_TOKENS.mutedBg}
                color={UI_TOKENS.textPrimary}
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: '#E4E4E7' }}
                onClick={() => setStep(1)}
              >
                Volver
              </Button>
              <Button
                h="40px"
                px="32px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={goFromStep2}
              >
                Continuar
              </Button>
            </Flex>
          </Stack>
        )}

        {/* PASO 3 */}
        {step === 3 && (
          <Stack
            gap="16px"
            maxW="480px"
            w="full"
            mx="auto"
            py="14px"
            align="center"
            textAlign="center"
          >
            <ContractConfirmIllustration />

            <Text
              fontSize={{ base: '22px', md: '26px' }}
              fontWeight="700"
              color={UI_TOKENS.headingColor}
              letterSpacing="-0.02em"
              mt="4px"
            >
              ¿Confirmar inscripción?
            </Text>

            <Box
              px="14px"
              py="5px"
              borderRadius="8px"
              bg={UI_TOKENS.brandOrangeSoft}
              color={UI_TOKENS.brandOrange}
              fontSize="13px"
              fontWeight="500"
            >
              Vas a inscribir <b>{newlySelectedIds.length}</b> {countLabel}
            </Box>

            <Text fontSize="13px" color={UI_TOKENS.textMuted} lineHeight="1.5" maxW="380px">
              Al confirmar, aceptas los términos y condiciones de esta inscripción. Esta acción no
              se puede deshacer
            </Text>

            <HStack gap="12px" pt="8px">
              <Button
                h="40px"
                px="24px"
                borderRadius="full"
                variant="plain"
                bg={UI_TOKENS.mutedBg}
                color={UI_TOKENS.textPrimary}
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: '#E4E4E7' }}
                onClick={() => setStep(2)}
              >
                Volver
              </Button>
              <Button
                h="40px"
                px="28px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={confirmStep3}
              >
                Confirmar inscripción
              </Button>
            </HStack>
          </Stack>
        )}

        {/* PASO 4 */}
        {step === 4 && (
          <Stack
            gap="14px"
            maxW="460px"
            w="full"
            mx="auto"
            py="18px"
            align="center"
            textAlign="center"
          >
            <ConfirmedCheckBadge />

            <Text
              fontSize={{ base: '24px', md: '28px' }}
              fontWeight="700"
              color={UI_TOKENS.headingColor}
              letterSpacing="-0.02em"
              mt="2px"
            >
              ¡Gracias!
            </Text>

            <Text fontSize="14px" fontWeight="500" color={UI_TOKENS.headingColor}>
              Tu inscripción ha sido confirmada
            </Text>

            <Box pt="8px">
              <Button
                h="40px"
                px="26px"
                borderRadius="full"
                bg={UI_TOKENS.brandOrange}
                color="white"
                fontSize="13px"
                fontWeight="600"
                _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                onClick={onCancel}
              >
                Ir al dashboard
              </Button>
            </Box>
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
