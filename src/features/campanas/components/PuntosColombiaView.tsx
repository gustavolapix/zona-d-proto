import {
  Box,
  Flex,
  HStack,
  IconButton,
  Menu,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowLeft,
  LuEllipsisVertical,
  LuGlobe,
  LuHandshake,
  LuHeartHandshake,
  LuMessageSquare,
  LuPencil,
  LuPower,
  LuSparkles,
  LuTrash2,
} from 'react-icons/lu'
import { UI_TOKENS } from '../../operadores/domain'
import type { CampanaEntity } from '../domain'

function PuntosColombiaLogo() {
  return (
    <HStack gap="10px" align="center" justify="center">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M24 4C12.954 4 4 12.954 4 24V42C4 43.105 4.895 44 6 44H13C14.105 44 15 43.105 15 42V38.9A20 20 0 0 0 24 41C35.046 41 44 32.046 44 21C44 11.611 35.046 4 24 4Z"
          fill="#5E00CC"
        />
        <path
          d="M31.8 25.5C30.4 28.4 27.4 30.3 23.9 30.3C18.9 30.3 15 26.5 15 21.5C15 16.5 18.9 12.7 23.9 12.7C27.4 12.7 30.3 14.5 31.7 17.4"
          stroke="white"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
      </svg>
      <Box textAlign="left" lineHeight="1">
        <Text
          fontSize="26px"
          fontWeight="800"
          color="#09090B"
          letterSpacing="-0.03em"
        >
          Puntos
        </Text>
        <Text
          fontSize="13px"
          fontWeight="600"
          color="#09090B"
          letterSpacing="-0.01em"
          mt="2px"
        >
          Colombia
        </Text>
      </Box>
    </HStack>
  )
}

const KPI_ITEMS = [
  { value: '92%', label: 'Cobertura Nacional', Icon: LuGlobe },
  { value: '4.500', label: 'Marcas Aliadas dentro del Ecosistema', Icon: LuHandshake },
  { value: '29%', label: 'Top of Mind en programas de lealtad', Icon: LuMessageSquare },
]

const BENEFITS = [
  {
    title: 'Atracción',
    description:
      'Al formar parte de la red de Puntos Colombia, la marca gana visibilidad ante un público más amplio.',
    Icon: LuSparkles,
  },
  {
    title: 'Retención',
    description:
      'La posibilidad de acumular puntos por cada compra motiva a los clientes. Además, la opción de redimir puntos en productos impulsa nuevas compras.',
    Icon: LuHeartHandshake,
  },
  {
    title: 'Fidelización',
    description:
      'Los clientes se sienten recompensados por su lealtad y es más probable que vuelvan a comprar en la marca.',
    Icon: LuHeartHandshake,
  },
]

const CAMPAIGNS = [
  {
    num: '1',
    title: 'Ecosistema',
    text: 'Aquellas iniciativas que lidera Puntos Colombia y Primax participa como Aliado.',
    bullets: [],
  },
  {
    num: '2',
    title: 'Propias y alianzas',
    text: 'Campañas lideradas por Primax en el marco del Programa Puntos Colombia para lograr:',
    bullets: [
      'Incrementar el número de clientes nuevos y recuperados.',
      'Aumentar la frecuencia y/o Ticket Promedio de clientes recurrentes.',
    ],
  },
  {
    num: '3',
    title: 'Fidelización',
    text: '',
    bullets: [
      'Apoyo y acompañamiento a EDS',
      'Acumulación: Doble o Triple Acumulación + Redención: Campañas de Points Back',
    ],
  },
]

export function PuntosColombiaView({
  campana,
  isAdmin,
  onBack,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  campana: CampanaEntity
  isAdmin: boolean
  onBack: () => void
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
}) {
  return (
    <Stack gap="18px" flex="1" w="full">
      <Flex
        bg="white"
        px="24px"
        py="16px"
        borderRadius="20px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
        align="center"
        gap="12px"
      >
        <IconButton
          aria-label="Volver"
          borderRadius="full"
          boxSize="36px"
          minW="36px"
          bg={UI_TOKENS.mutedBg}
          color={UI_TOKENS.textPrimary}
          variant="plain"
          _hover={{ bg: '#E4E4E7' }}
          onClick={onBack}
        >
          <LuArrowLeft size={16} />
        </IconButton>

        <Text
          fontSize={{ base: '19px', md: '22px' }}
          fontWeight="700"
          color={UI_TOKENS.headingColor}
          letterSpacing="-0.02em"
        >
          {campana.nombre}
        </Text>

        {isAdmin && (
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton
                aria-label="Acciones de programa"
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
                  <Menu.Item
                    value="edit"
                    borderRadius="8px"
                    fontSize="13px"
                    fontWeight="500"
                    onClick={onEdit}
                  >
                    <LuPencil size={14} />
                    Editar programa
                  </Menu.Item>
                  <Menu.Item
                    value="toggle"
                    borderRadius="8px"
                    fontSize="13px"
                    fontWeight="500"
                    onClick={onToggleStatus}
                  >
                    <LuPower size={14} />
                    {campana.estado === 'activo' ? 'Desactivar' : 'Activar'}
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
        )}
      </Flex>

      <Box
        bg="white"
        p={{ base: '20px', md: '28px' }}
        borderRadius="24px"
        border="1px solid"
        borderColor="#F4F4F5"
        boxShadow={UI_TOKENS.cardShadow}
      >
        <Stack gap="26px">
          <Stack gap="12px" align="center" textAlign="center" pt="6px">
            <PuntosColombiaLogo />
            <Text
              maxW="680px"
              fontSize="15px"
              color={UI_TOKENS.textMuted}
              lineHeight="1.5"
            >
              Puntos Colombia es el Programa de Lealtad de mayor reconocimiento entre los
              colombianos, valorado por la facilidad de redimir puntos gracias a su Ecosistema.
            </Text>
          </Stack>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
            {KPI_ITEMS.map(({ value, label, Icon }) => (
              <Flex
                key={label}
                p="18px 20px"
                borderRadius="16px"
                border="1px solid"
                borderColor="#E4E4E7"
                justify="space-between"
                align="flex-start"
                gap="12px"
              >
                <Box>
                  <Text
                    fontSize="28px"
                    fontWeight="700"
                    color={UI_TOKENS.headingColor}
                    lineHeight="1.15"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {value}
                  </Text>
                  <Text fontSize="13px" color={UI_TOKENS.textMuted} mt="4px">
                    {label}
                  </Text>
                </Box>
                <Box color={UI_TOKENS.brandOrange} flexShrink={0} mt="2px">
                  <Icon size={22} />
                </Box>
              </Flex>
            ))}
          </SimpleGrid>

          <Stack gap="14px">
            <Box textAlign="center">
              <Text fontSize="20px" fontWeight="700" color={UI_TOKENS.brandOrange}>
                Beneficios para las estaciones
              </Text>
              <Text fontSize="14px" color={UI_TOKENS.textMuted} mt="4px">
                Primax tiene la exclusividad de ser el aliado del programa de Lealtad más importante
                del país en Estaciones de Servicio.
              </Text>
            </Box>

            <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
              {BENEFITS.map(({ title, description, Icon }) => (
                <Box
                  key={title}
                  p="18px"
                  borderRadius="16px"
                  border="1px solid"
                  borderColor="#E4E4E7"
                >
                  <HStack gap="10px" mb="10px">
                    <Flex
                      boxSize="32px"
                      borderRadius="full"
                      bg="#F4F4F5"
                      color={UI_TOKENS.brandOrange}
                      align="center"
                      justify="center"
                      flexShrink={0}
                    >
                      <Icon size={16} />
                    </Flex>
                    <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      {title}
                    </Text>
                  </HStack>
                  <Text fontSize="13px" color={UI_TOKENS.textPrimary} lineHeight="1.5">
                    {description}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Stack>

          <Box
            p={{ base: '18px', md: '22px' }}
            borderRadius="18px"
            border="1px solid"
            borderColor="#E4E4E7"
          >
            <Box textAlign="center" mb="18px">
              <Text fontSize="20px" fontWeight="700" color={UI_TOKENS.brandOrange}>
                Campañas
              </Text>
              <Text fontSize="14px" color={UI_TOKENS.textMuted} mt="4px">
                Participación en Campañas propias y del ecosistema de Puntos Colombia
              </Text>
            </Box>

            <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
              {CAMPAIGNS.map((c) => (
                <Box
                  key={c.num}
                  p="18px"
                  borderRadius="16px"
                  border="1px solid"
                  borderColor="#E4E4E7"
                >
                  <HStack gap="10px" mb="10px">
                    <Flex
                      boxSize="28px"
                      borderRadius="full"
                      bg="#FFF1E6"
                      color={UI_TOKENS.brandOrange}
                      fontWeight="700"
                      fontSize="14px"
                      align="center"
                      justify="center"
                      flexShrink={0}
                    >
                      {c.num}
                    </Flex>
                    <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                      {c.title}
                    </Text>
                  </HStack>

                  {c.text && (
                    <Text
                      fontSize="13px"
                      color={UI_TOKENS.textPrimary}
                      lineHeight="1.5"
                      mb={c.bullets.length > 0 ? '8px' : '0'}
                    >
                      {c.text}
                    </Text>
                  )}

                  {c.bullets.length > 0 && (
                    <Stack as="ul" gap="4px" pl="16px" style={{ listStyleType: 'disc' }}>
                      {c.bullets.map((b) => (
                        <Text
                          key={b}
                          as="li"
                          fontSize="13px"
                          color={UI_TOKENS.textPrimary}
                          lineHeight="1.45"
                        >
                          {b}
                        </Text>
                      ))}
                    </Stack>
                  )}
                </Box>
              ))}
            </SimpleGrid>
          </Box>
        </Stack>
      </Box>
    </Stack>
  )
}

export function PuntosColombiaContent() {
  return (
    <Box
      bg="white"
      p={{ base: '20px', md: '28px' }}
      borderRadius="24px"
      border="1px solid"
      borderColor="#F4F4F5"
      boxShadow={UI_TOKENS.cardShadow}
    >
      <Stack gap="26px">
        <Stack gap="12px" align="center" textAlign="center" pt="6px">
          <PuntosColombiaLogo />
          <Text
            maxW="680px"
            fontSize="15px"
            color={UI_TOKENS.textMuted}
            lineHeight="1.5"
          >
            Puntos Colombia es el Programa de Lealtad de mayor reconocimiento entre los
            colombianos, valorado por la facilidad de redimir puntos gracias a su Ecosistema.
          </Text>
        </Stack>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
          {KPI_ITEMS.map(({ value, label, Icon }) => (
            <Flex
              key={label}
              p="18px 20px"
              borderRadius="16px"
              border="1px solid"
              borderColor="#E4E4E7"
              justify="space-between"
              align="flex-start"
              gap="12px"
            >
              <Box>
                <Text
                  fontSize="28px"
                  fontWeight="700"
                  color={UI_TOKENS.headingColor}
                  lineHeight="1.15"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {value}
                </Text>
                <Text fontSize="13px" color={UI_TOKENS.textMuted} mt="4px">
                  {label}
                </Text>
              </Box>
              <Box color={UI_TOKENS.brandOrange} flexShrink={0} mt="2px">
                <Icon size={22} />
              </Box>
            </Flex>
          ))}
        </SimpleGrid>

        <Stack gap="14px">
          <Box textAlign="center">
            <Text fontSize="20px" fontWeight="700" color={UI_TOKENS.brandOrange}>
              Beneficios para las estaciones
            </Text>
            <Text fontSize="14px" color={UI_TOKENS.textMuted} mt="4px">
              Primax tiene la exclusividad de ser el aliado del programa de Lealtad más importante
              del país en Estaciones de Servicio.
            </Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
            {BENEFITS.map(({ title, description, Icon }) => (
              <Box
                key={title}
                p="18px"
                borderRadius="16px"
                border="1px solid"
                borderColor="#E4E4E7"
              >
                <HStack gap="10px" mb="10px">
                  <Flex
                    boxSize="32px"
                    borderRadius="full"
                    bg="#F4F4F5"
                    color={UI_TOKENS.brandOrange}
                    align="center"
                    justify="center"
                    flexShrink={0}
                  >
                    <Icon size={16} />
                  </Flex>
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    {title}
                  </Text>
                </HStack>
                <Text fontSize="13px" color={UI_TOKENS.textPrimary} lineHeight="1.5">
                  {description}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>

        <Box
          p={{ base: '18px', md: '22px' }}
          borderRadius="18px"
          border="1px solid"
          borderColor="#E4E4E7"
        >
          <Box textAlign="center" mb="18px">
            <Text fontSize="20px" fontWeight="700" color={UI_TOKENS.brandOrange}>
              Campañas
            </Text>
            <Text fontSize="14px" color={UI_TOKENS.textMuted} mt="4px">
              Participación en Campañas propias y del ecosistema de Puntos Colombia
            </Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap="14px">
            {CAMPAIGNS.map((c) => (
              <Box
                key={c.num}
                p="18px"
                borderRadius="16px"
                border="1px solid"
                borderColor="#E4E4E7"
              >
                <HStack gap="10px" mb="10px">
                  <Flex
                    boxSize="28px"
                    borderRadius="full"
                    bg="#FFF1E6"
                    color={UI_TOKENS.brandOrange}
                    fontWeight="700"
                    fontSize="14px"
                    align="center"
                    justify="center"
                    flexShrink={0}
                  >
                    {c.num}
                  </Flex>
                  <Text fontSize="14px" fontWeight="700" color={UI_TOKENS.headingColor}>
                    {c.title}
                  </Text>
                </HStack>

                {c.text && (
                  <Text
                    fontSize="13px"
                    color={UI_TOKENS.textPrimary}
                    lineHeight="1.5"
                    mb={c.bullets.length > 0 ? '8px' : '0'}
                  >
                    {c.text}
                  </Text>
                )}

                {c.bullets.length > 0 && (
                  <Stack as="ul" gap="4px" pl="16px" style={{ listStyleType: 'disc' }}>
                    {c.bullets.map((b) => (
                      <Text
                        key={b}
                        as="li"
                        fontSize="13px"
                        color={UI_TOKENS.textPrimary}
                        lineHeight="1.45"
                      >
                        {b}
                      </Text>
                    ))}
                  </Stack>
                )}
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </Stack>
    </Box>
  )
}
