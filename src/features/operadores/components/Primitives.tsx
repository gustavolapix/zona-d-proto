import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  HoverCard,
  IconButton,
  Image,
  Portal,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowUpDown,
  LuBuilding2,
  LuChevronLeft,
  LuChevronRight,
  LuEllipsis,
  LuExternalLink,
  LuPencil,
  LuPower,
  LuTrash2,
  LuUsers,
} from 'react-icons/lu'
import logoZonaD from '../../../assets/logo-zona-d.svg'
import {
  AVATAR_TINTS,
  UI_TOKENS,
  type EntityStatus,
  type RelatedUser,
  type SortDirection,
} from '../domain'
import { Tooltip } from '../../../components/ui/tooltip'

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ZonaDLogo() {
  return (
    <Image
      src={logoZonaD}
      alt="Zona D"
      h="28px"
      w="auto"
      display="block"
      userSelect="none"
      draggable={false}
    />
  )
}

export function EntityCircleIcon({
  index = 0,
  uniformBlue = true,
}: {
  index?: number
  uniformBlue?: boolean
}) {
  const tint = uniformBlue ? AVATAR_TINTS[0] : AVATAR_TINTS[index % AVATAR_TINTS.length]
  return (
    <Flex
      boxSize="24px"
      borderRadius="full"
      bg={tint.bg}
      color={tint.color}
      align="center"
      justify="center"
      flexShrink={0}
    >
      <LuBuilding2 size={13} />
    </Flex>
  )
}

export function StatusPill({
  estado,
  inactivoPorHerencia,
}: {
  estado: EntityStatus
  inactivoPorHerencia?: boolean
}) {
  if (estado === 'activo') {
    return (
      <Badge
        borderRadius="4px"
        px="8px"
        py="2px"
        h="20px"
        display="inline-flex"
        alignItems="center"
        bg={UI_TOKENS.successBg}
        color={UI_TOKENS.successText}
        fontWeight="500"
        fontSize="11px"
        lineHeight="1"
        textTransform="none"
      >
        Activo
      </Badge>
    )
  }
  const badge = (
    <Badge
      borderRadius="4px"
      px="8px"
      py="2px"
      h="20px"
      display="inline-flex"
      alignItems="center"
      bg={UI_TOKENS.errorBg}
      color={UI_TOKENS.errorText}
      fontWeight="500"
      fontSize="11px"
      lineHeight="1"
      textTransform="none"
    >
      Inactivo
    </Badge>
  )
  return inactivoPorHerencia ? <Tooltip content="Inactivo por herencia">{badge}</Tooltip> : badge
}

export function MetricKpiCard({
  label,
  value,
  highlighted = false,
  flat = false,
}: {
  label: string
  value: string | number
  highlighted?: boolean
  flat?: boolean
}) {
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
      <Text
        fontFamily="body"
        fontSize={{ base: '28px', md: '34px' }}
        fontWeight="700"
        lineHeight="1"
        letterSpacing="-0.02em"
        style={{ fontVariantNumeric: 'tabular-nums' }}
        color={highlighted ? 'white' : UI_TOKENS.headingColor}
      >
        {typeof value === 'number' ? value.toLocaleString('en-US') : value}
      </Text>
    </Flex>
  )
}

export function SortableColumnHeader({
  label,
  active,
  direction,
  onClick,
  align = 'start',
  first = false,
  last = false,
}: {
  label: string
  active: boolean
  direction?: SortDirection
  onClick: () => void
  align?: 'start' | 'end'
  first?: boolean
  last?: boolean
}) {
  return (
    <Table.ColumnHeader
      h="44px"
      py="0"
      px="14px"
      bg="#F4F4F5"
      borderBottom="none"
      borderLeftRadius={first ? '8px' : undefined}
      borderRightRadius={last ? '8px' : undefined}
      fontSize="12px"
      fontWeight="500"
      color={UI_TOKENS.headingColor}
      cursor="pointer"
      userSelect="none"
      textAlign={align}
      _hover={{ color: UI_TOKENS.textPrimary }}
      onClick={onClick}
    >
      <HStack
        gap={1}
        display="inline-flex"
        align="center"
        justify={align === 'end' ? 'flex-end' : 'flex-start'}
      >
        <Text as="span" fontSize="12px" fontWeight={active ? '600' : '500'}>
          {label}
        </Text>
        <Box
          as="span"
          display="inline-flex"
          opacity={active ? 1 : 0.4}
          color={active ? UI_TOKENS.brandOrange : UI_TOKENS.textMuted}
          transform={active && direction === 'desc' ? 'scaleY(-1)' : undefined}
          transition="opacity 0.15s ease, transform 0.15s ease"
        >
          <LuArrowUpDown size={12} />
        </Box>
      </HStack>
    </Table.ColumnHeader>
  )
}

export function StatusFilterBar({
  value,
  onChange,
}: {
  value: 'todos' | 'activo' | 'inactivo'
  onChange: (next: 'todos' | 'activo' | 'inactivo') => void
}) {
  const options: { id: 'todos' | 'activo' | 'inactivo'; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'activo', label: 'Activo' },
    { id: 'inactivo', label: 'Inactivo' },
  ]

  return (
    <HStack gap={1} align="center" flexWrap="wrap">
      <Text fontSize="12px" color={UI_TOKENS.textMuted} mr={1.5}>
        Filtrar por:
      </Text>
      {options.map((opt) => {
        const active = value === opt.id
        return (
          <Button
            key={opt.id}
            size="xs"
            h="28px"
            px={3}
            borderRadius="full"
            variant="plain"
            bg={active ? UI_TOKENS.darkPill : 'transparent'}
            color={active ? 'white' : UI_TOKENS.textPrimary}
            fontWeight={active ? '600' : '500'}
            fontSize="12px"
            _hover={{
              bg: active ? UI_TOKENS.darkPillHover : UI_TOKENS.mutedBg,
            }}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </Button>
        )
      })}
      {value !== 'todos' && (
        <Button
          size="xs"
          h="28px"
          px={3}
          ml={1}
          borderRadius="full"
          variant="plain"
          bg={UI_TOKENS.brandOrangeSoft}
          color={UI_TOKENS.brandOrange}
          fontWeight="600"
          fontSize="12px"
          _hover={{ bg: '#FFDAC0' }}
          onClick={() => onChange('todos')}
        >
          Limpiar filtros
        </Button>
      )}
    </HStack>
  )
}

export function RowActionButtons({
  onEdit,
  onToggleStatus,
  onDelete,
  isActive,
  align = 'start',
}: {
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
  isActive: boolean
  align?: 'start' | 'end'
}) {
  const btnProps = {
    size: '2xs' as const,
    boxSize: '24px',
    minW: '24px',
    borderRadius: '6px',
    bg: UI_TOKENS.mutedBg,
    color: UI_TOKENS.textPrimary,
    variant: 'plain' as const,
  }

  const toggleLabel = isActive ? 'Desactivar' : 'Activar'

  return (
    <HStack gap="8px" justify={align === 'end' ? 'flex-end' : 'flex-start'}>
      <Tooltip content="Editar" positioning={{ placement: 'bottom', gutter: 6 }}>
        <IconButton
          aria-label="Editar"
          {...btnProps}
          _hover={{ bg: '#E4E4E7' }}
          onClick={onEdit}
        >
          <LuPencil size={12} />
        </IconButton>
      </Tooltip>
      <Tooltip
        content={toggleLabel}
        positioning={{ placement: 'bottom', gutter: 6 }}
      >
        <IconButton
          aria-label={toggleLabel}
          {...btnProps}
          color={isActive ? UI_TOKENS.textPrimary : UI_TOKENS.brandOrange}
          _hover={{ bg: UI_TOKENS.brandOrangeSoft, color: UI_TOKENS.brandOrange }}
          onClick={onToggleStatus}
        >
          <LuPower size={12} />
        </IconButton>
      </Tooltip>
      <Tooltip content="Eliminar" positioning={{ placement: 'bottom', gutter: 6 }}>
        <IconButton
          aria-label="Eliminar"
          {...btnProps}
          _hover={{ bg: UI_TOKENS.errorBg, color: UI_TOKENS.errorText }}
          onClick={onDelete}
        >
          <LuTrash2 size={12} />
        </IconButton>
      </Tooltip>
    </HStack>
  )
}

export function UsersHoverCell({
  users,
  onSelectUser,
  onOpenModal,
}: {
  users: RelatedUser[]
  onSelectUser: (user: RelatedUser) => void
  onOpenModal?: () => void
  compact?: boolean
}) {
  return (
    <Box
      display="inline-block"
      onClick={(e) => e.stopPropagation()}
    >
      <HoverCard.Root
        openDelay={100}
        closeDelay={220}
        positioning={{ placement: 'right', flip: true, gutter: 8 }}
      >
        <HoverCard.Trigger asChild>
          <Button
            size="2xs"
            h="26px"
            px="10px"
            minW="auto"
            borderRadius="full"
            variant="plain"
            bg={UI_TOKENS.mutedBg}
            color={UI_TOKENS.textPrimary}
            fontWeight="600"
            fontSize="12px"
            gap="6px"
            _hover={{
              bg: UI_TOKENS.brandOrangeSoft,
              color: UI_TOKENS.brandOrange,
            }}
            onClick={(e) => {
              e.stopPropagation()
              onOpenModal?.()
            }}
          >
            <LuUsers size={13} />
            <Text as="span" fontSize="12px" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {users.length}
            </Text>
          </Button>
        </HoverCard.Trigger>

        <Portal>
          <HoverCard.Positioner zIndex={1850}>
            <HoverCard.Content
              w="330px"
              p="14px"
              bg="white"
              borderRadius="18px"
              border="1px solid"
              borderColor={UI_TOKENS.border}
              boxShadow="0 16px 40px rgba(24, 24, 27, 0.14)"
              onClick={(e) => e.stopPropagation()}
            >
              <HoverCard.Arrow>
                <HoverCard.ArrowTip bg="white" borderColor={UI_TOKENS.border} />
              </HoverCard.Arrow>

              <HStack justify="space-between" mb="10px">
                <HStack gap="6px">
                  <LuUsers size={14} color={UI_TOKENS.brandOrange} />
                  <Text fontWeight="700" fontSize="13px" color={UI_TOKENS.headingColor}>
                    Usuarios relacionados ({users.length})
                  </Text>
                </HStack>
                {onOpenModal && users.length > 0 && (
                  <Button
                    size="2xs"
                    h="22px"
                    px="8px"
                    borderRadius="full"
                    variant="plain"
                    bg={UI_TOKENS.mutedBg}
                    color={UI_TOKENS.textPrimary}
                    fontSize="10px"
                    fontWeight="500"
                    _hover={{ bg: '#E4E4E7' }}
                    onClick={onOpenModal}
                  >
                    Ver todos
                  </Button>
                )}
              </HStack>

              {users.length === 0 ? (
                <Box py="12px" px="8px" borderRadius="10px" bg={UI_TOKENS.subCardBg} textAlign="center">
                  <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                    Sin usuarios vinculados actualmente.
                  </Text>
                </Box>
              ) : (
                <Stack gap="6px" maxH="230px" overflowY="auto" pr={0.5}>
                  {users.map((u) => (
                    <Flex
                      key={u.id}
                      p="8px 10px"
                      borderRadius="12px"
                      bg={UI_TOKENS.subCardBg}
                      border="1px solid"
                      borderColor={UI_TOKENS.rowBorder}
                      align="center"
                      justify="space-between"
                      gap={2}
                      cursor="pointer"
                      _hover={{ borderColor: UI_TOKENS.brandOrange, bg: UI_TOKENS.brandOrangeSoft }}
                      onClick={() => onSelectUser(u)}
                    >
                      <HStack gap="8px" minW={0}>
                        <Avatar.Root size="2xs">
                          <Avatar.Fallback
                            name={u.nombre}
                            bg={UI_TOKENS.brandOrangeSoft}
                            color={UI_TOKENS.brandOrange}
                            fontWeight="700"
                          />
                        </Avatar.Root>
                        <Box minW={0}>
                          <Text fontWeight="600" fontSize="12px" color={UI_TOKENS.textPrimary} truncate>
                            {u.nombre}
                          </Text>
                          <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                            {u.rol} · {u.correo}
                          </Text>
                        </Box>
                      </HStack>

                      <Button
                        size="2xs"
                        h="22px"
                        px="8px"
                        borderRadius="full"
                        variant="outline"
                        bg="white"
                        borderColor={UI_TOKENS.border}
                        fontSize="10px"
                        flexShrink={0}
                        gap={1}
                        _hover={{
                          borderColor: UI_TOKENS.brandOrange,
                          color: UI_TOKENS.brandOrange,
                        }}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectUser(u)
                        }}
                      >
                        Perfil <LuExternalLink size={10} />
                      </Button>
                    </Flex>
                  ))}
                </Stack>
              )}
            </HoverCard.Content>
          </HoverCard.Positioner>
        </Portal>
      </HoverCard.Root>
    </Box>
  )
}

export function TablePaginationFooter({
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
  outlinedInactive = false,
}: {
  totalItems: number
  pageSize: number
  currentPage: number
  onPageChange: (page: number) => void
  outlinedInactive?: boolean
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const shownCount = Math.min(totalItems, safePage * pageSize) - (safePage - 1) * pageSize

  const buildPages = (): (number | 'dots')[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    if (safePage <= 3) return [1, 2, 3, 'dots', totalPages]
    if (safePage >= totalPages - 2) return [1, 'dots', totalPages - 2, totalPages - 1, totalPages]
    return [1, 'dots', safePage, 'dots', totalPages]
  }

  return (
    <Flex
      pt={4}
      mt={1}
      justify="space-between"
      align="center"
      gap={3}
      flexWrap="wrap"
    >
      <Text fontSize="12px" color={UI_TOKENS.textSubtle} fontWeight="400">
        Mostrando {totalItems === 0 ? 0 : shownCount} - {totalItems}
      </Text>

      <HStack gap={1.5}>
        <IconButton
          aria-label="Página anterior"
          size="xs"
          boxSize="32px"
          borderRadius="full"
          variant="plain"
          color={UI_TOKENS.textPrimary}
          disabled={safePage <= 1}
          _hover={{ bg: UI_TOKENS.mutedBg }}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
        >
          <LuChevronLeft size={14} />
        </IconButton>

        {buildPages().map((item, idx) =>
          item === 'dots' ? (
            <Flex
              key={`dots-${idx}`}
              boxSize="32px"
              borderRadius="full"
              border={outlinedInactive ? '1px solid' : 'none'}
              borderColor={UI_TOKENS.border}
              align="center"
              justify="center"
              color={UI_TOKENS.textPrimary}
            >
              <LuEllipsis size={13} />
            </Flex>
          ) : (
            <Button
              key={item}
              size="xs"
              boxSize="32px"
              minW="32px"
              p={0}
              borderRadius="full"
              variant="plain"
              bg={safePage === item ? UI_TOKENS.brandOrange : outlinedInactive ? 'white' : 'transparent'}
              color={safePage === item ? 'white' : UI_TOKENS.textPrimary}
              border={
                safePage === item
                  ? 'none'
                  : outlinedInactive
                    ? '1px solid'
                    : 'none'
              }
              borderColor={UI_TOKENS.border}
              fontWeight={safePage === item ? '600' : '500'}
              fontSize="12px"
              _hover={{
                bg: safePage === item ? UI_TOKENS.brandOrangeHover : UI_TOKENS.mutedBg,
              }}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}

        <IconButton
          aria-label="Página siguiente"
          size="xs"
          boxSize="32px"
          borderRadius="full"
          variant="plain"
          color={UI_TOKENS.textPrimary}
          disabled={safePage >= totalPages}
          _hover={{ bg: UI_TOKENS.mutedBg }}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
        >
          <LuChevronRight size={14} />
        </IconButton>
      </HStack>
    </Flex>
  )
}

export function DelegatePill({
  name,
  onClick,
}: {
  name: string
  onClick?: (name: string) => void
}) {
  return (
    <Button
      size="2xs"
      h="22px"
      px="10px"
      borderRadius="full"
      variant="plain"
      bg={UI_TOKENS.mutedBg}
      color={UI_TOKENS.headingColor}
      fontSize="11px"
      fontWeight="500"
      _hover={{
        bg: '#E4E4E7',
        color: UI_TOKENS.textPrimary,
      }}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(name)
      }}
    >
      {name}
    </Button>
  )
}
