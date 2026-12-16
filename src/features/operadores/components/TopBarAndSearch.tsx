import { useEffect, useRef, useState } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Input,
  InputGroup,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuBell,
  LuFuel,
  LuLayers,
  LuPlus,
  LuSearch,
  LuSettings,
  LuX,
} from 'react-icons/lu'
import {
  UI_TOKENS,
  getVisibleEdsByOperador,
  getVisibleRsByOperador,
  searchGlobalEntities,
  type OperadoresStore,
  type PersonProfile,
} from '../domain'
import { EntityCircleIcon, StatusPill, ZonaDLogo } from './Primitives'

export interface SearchJumpTarget {
  operadorId: string
  rsId?: string
  edsId?: string
}

type SearchCategory = 'todos' | 'operadores' | 'rs' | 'eds' | 'usuarios'

interface GlobalSearchBarProps {
  store: OperadoresStore
  onSelectEntity: (target: SearchJumpTarget) => void
  onSelectUser: (profile: PersonProfile) => void
  onQuickCreateOperador?: () => void
  focusSignal?: number
  width?: Record<string, string> | string
}

export function GlobalSearchBar({
  store,
  onSelectEntity,
  onSelectUser,
  onQuickCreateOperador,
  focusSignal = 0,
  width = { base: 'full', md: '340px', xl: '406px' },
}: GlobalSearchBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<SearchCategory>('todos')
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (focusSignal > 0) {
      inputRef.current?.focus()
      setOpen(true)
    }
  }, [focusSignal])

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (ev: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(ev.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const hasQuery = query.trim().length > 0
  const results = searchGlobalEntities(store, query)

  const counts = {
    operadores: results.operadores.length,
    rs: results.razonesSociales.length,
    eds: results.estaciones.length,
    usuarios: results.usuarios.length,
  }
  const totalMatches = counts.operadores + counts.rs + counts.eds + counts.usuarios

  const showOperadores = (category === 'todos' || category === 'operadores') && counts.operadores > 0
  const showRs = (category === 'todos' || category === 'rs') && counts.rs > 0
  const showEds = (category === 'todos' || category === 'eds') && counts.eds > 0
  const showUsuarios = (category === 'todos' || category === 'usuarios') && counts.usuarios > 0
  const visibleSectionHasItems = showOperadores || showRs || showEds || showUsuarios

  const maxPerSection = category === 'todos' ? 4 : 12

  const closeAndReset = () => {
    setOpen(false)
    setQuery('')
    setCategory('todos')
  }

  const categoryTabs: { id: SearchCategory; label: string; count: number }[] = [
    { id: 'todos', label: 'Todos', count: totalMatches },
    { id: 'operadores', label: 'Operadores', count: counts.operadores },
    { id: 'rs', label: 'Razones sociales', count: counts.rs },
    { id: 'eds', label: 'EDS', count: counts.eds },
    { id: 'usuarios', label: 'Usuarios', count: counts.usuarios },
  ]

  return (
    <Box ref={wrapperRef} position="relative" w={width}>
      <InputGroup
        startElement={<LuSearch size={14} color={UI_TOKENS.brandOrange} />}
        endElement={
          hasQuery ? (
            <IconButton
              aria-label="Limpiar búsqueda"
              size="2xs"
              boxSize="20px"
              minW="20px"
              borderRadius="full"
              variant="plain"
              bg={UI_TOKENS.mutedBg}
              color={UI_TOKENS.textMuted}
              _hover={{ bg: '#E4E4E7', color: UI_TOKENS.textPrimary }}
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              <LuX size={11} />
            </IconButton>
          ) : undefined
        }
      >
        <Input
          ref={inputRef}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!open) setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.stopPropagation()
              setOpen(false)
              inputRef.current?.blur()
            }
          }}
          placeholder="Buscar operador, razón social, EDS o usuario"
          h="36px"
          borderRadius="full"
          bg="white"
          border="1px solid"
          borderColor={open ? UI_TOKENS.brandOrange : '#F4F4F5'}
          boxShadow={UI_TOKENS.cardShadow}
          fontSize="12px"
          color={UI_TOKENS.textPrimary}
          _placeholder={{ color: UI_TOKENS.textMuted }}
          _focus={{
            borderColor: UI_TOKENS.brandOrange,
            outline: 'none',
          }}
        />
      </InputGroup>

      {open && (
        <Box
          position="absolute"
          top="calc(100% + 8px)"
          right="0"
          w={{ base: 'full', sm: '400px', md: '460px' }}
          bg="white"
          borderRadius="20px"
          border="1px solid"
          borderColor={UI_TOKENS.border}
          boxShadow="0 18px 44px rgba(24, 24, 27, 0.14)"
          p="12px"
          zIndex={1600}
        >
          {/* Filtros rápidos por entidad */}
          <HStack gap="4px" pb="10px" borderBottom="1px solid" borderColor={UI_TOKENS.rowBorder} flexWrap="wrap">
            {categoryTabs.map((tab) => {
              const active = category === tab.id
              return (
                <Button
                  key={tab.id}
                  size="2xs"
                  h="24px"
                  px="9px"
                  borderRadius="full"
                  variant="plain"
                  bg={active ? UI_TOKENS.darkPill : UI_TOKENS.mutedBg}
                  color={active ? 'white' : UI_TOKENS.textPrimary}
                  fontSize="11px"
                  fontWeight={active ? '600' : '500'}
                  gap="4px"
                  _hover={{
                    bg: active ? UI_TOKENS.darkPillHover : '#E4E4E7',
                  }}
                  onClick={() => setCategory(tab.id)}
                >
                  <Text as="span">{tab.label}</Text>
                  <Text
                    as="span"
                    opacity={active ? 0.85 : 0.65}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {tab.count}
                  </Text>
                </Button>
              )
            })}
          </HStack>

          {/* Contenido de resultados */}
          <Box maxH="min(420px, 60vh)" overflowY="auto" pt="8px" pr="2px">
            {!hasQuery && category === 'todos' ? (
              <Box py="16px" px="8px" textAlign="center">
                <Text fontSize="12px" color={UI_TOKENS.textMuted}>
                  Escribe un nombre, NIT, código PBL, correo o rol, o elige una categoría arriba.
                </Text>
              </Box>
            ) : !visibleSectionHasItems ? (
              <Stack py="20px" px="8px" align="center" gap="10px" textAlign="center">
                <Text fontWeight="600" fontSize="13px" color={UI_TOKENS.headingColor}>
                  Sin resultados{hasQuery ? ` para "${query}"` : ''}
                </Text>
                {onQuickCreateOperador && (
                  <Button
                    size="xs"
                    h="32px"
                    px="14px"
                    borderRadius="full"
                    bg={UI_TOKENS.brandOrange}
                    color="white"
                    fontSize="12px"
                    fontWeight="600"
                    gap={1}
                    _hover={{ bg: UI_TOKENS.brandOrangeHover }}
                    onClick={() => {
                      closeAndReset()
                      onQuickCreateOperador()
                    }}
                  >
                    <LuPlus size={13} />
                    Crear operador
                  </Button>
                )}
              </Stack>
            ) : (
              <Stack gap="12px">
                {showOperadores && (
                  <Stack gap="2px">
                    <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} px="8px" pb="2px">
                      Operadores ({counts.operadores})
                    </Text>
                    {results.operadores.slice(0, maxPerSection).map((op, idx) => {
                      const rsCount = getVisibleRsByOperador(store, op.id).length
                      const edsCount = getVisibleEdsByOperador(store, op.id).length
                      return (
                        <Flex
                          key={op.id}
                          px="8px"
                          py="7px"
                          borderRadius="10px"
                          align="center"
                          justify="space-between"
                          gap={2}
                          cursor="pointer"
                          _hover={{ bg: UI_TOKENS.subCardBg }}
                          onClick={() => {
                            onSelectEntity({ operadorId: op.id })
                            closeAndReset()
                          }}
                        >
                          <HStack gap="10px" minW={0}>
                            <EntityCircleIcon index={idx} uniformBlue />
                            <Box minW={0}>
                              <Text fontWeight="500" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                                {op.nombre}
                              </Text>
                              <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                                {rsCount} {rsCount === 1 ? 'razón social' : 'razones sociales'} · {edsCount} EDS
                              </Text>
                            </Box>
                          </HStack>
                          <StatusPill estado={op.estado} />
                        </Flex>
                      )
                    })}
                  </Stack>
                )}

                {showRs && (
                  <Stack gap="2px">
                    <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} px="8px" pb="2px">
                      Razones sociales ({counts.rs})
                    </Text>
                    {results.razonesSociales.slice(0, maxPerSection).map(({ rs, operador }) => (
                      <Flex
                        key={rs.id}
                        px="8px"
                        py="7px"
                        borderRadius="10px"
                        align="center"
                        justify="space-between"
                        gap={2}
                        cursor="pointer"
                        _hover={{ bg: UI_TOKENS.subCardBg }}
                        onClick={() => {
                          onSelectEntity({ operadorId: rs.operadorId, rsId: rs.id })
                          closeAndReset()
                        }}
                      >
                        <HStack gap="10px" minW={0}>
                          <Flex
                            boxSize="24px"
                            borderRadius="full"
                            bg={UI_TOKENS.mutedBg}
                            color={UI_TOKENS.headingColor}
                            align="center"
                            justify="center"
                            flexShrink={0}
                          >
                            <LuLayers size={13} />
                          </Flex>
                          <Box minW={0}>
                            <Text fontWeight="500" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                              {rs.nombre}
                            </Text>
                            <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                              NIT {rs.nit} · {operador?.nombre} · {rs.ciudad}
                            </Text>
                          </Box>
                        </HStack>
                        <StatusPill estado={rs.estado} inactivoPorHerencia={rs.inactivoPorHerencia} />
                      </Flex>
                    ))}
                  </Stack>
                )}

                {showEds && (
                  <Stack gap="2px">
                    <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} px="8px" pb="2px">
                      Estaciones · EDS ({counts.eds})
                    </Text>
                    {results.estaciones.slice(0, maxPerSection).map(({ eds, rs, operador }) => (
                      <Flex
                        key={eds.id}
                        px="8px"
                        py="7px"
                        borderRadius="10px"
                        align="center"
                        justify="space-between"
                        gap={2}
                        cursor="pointer"
                        _hover={{ bg: UI_TOKENS.subCardBg }}
                        onClick={() => {
                          onSelectEntity({
                            operadorId: eds.operadorId,
                            rsId: eds.razonSocialId,
                            edsId: eds.id,
                          })
                          closeAndReset()
                        }}
                      >
                        <HStack gap="10px" minW={0}>
                          <Flex
                            boxSize="24px"
                            borderRadius="full"
                            bg={UI_TOKENS.brandOrangeSoft}
                            color={UI_TOKENS.brandOrange}
                            align="center"
                            justify="center"
                            flexShrink={0}
                          >
                            <LuFuel size={13} />
                          </Flex>
                          <Box minW={0}>
                            <Text fontWeight="500" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                              {eds.nombre}
                            </Text>
                            <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                              {eds.pbl} · {operador?.nombre} · {rs?.nombre}
                            </Text>
                          </Box>
                        </HStack>
                        <StatusPill estado={eds.estado} inactivoPorHerencia={eds.inactivoPorHerencia} />
                      </Flex>
                    ))}
                  </Stack>
                )}

                {showUsuarios && (
                  <Stack gap="2px">
                    <Text fontSize="11px" fontWeight="600" color={UI_TOKENS.textMuted} px="8px" pb="2px">
                      Usuarios ({counts.usuarios})
                    </Text>
                    {results.usuarios.slice(0, maxPerSection).map((person) => (
                      <Flex
                        key={person.id}
                        px="8px"
                        py="7px"
                        borderRadius="10px"
                        align="center"
                        justify="space-between"
                        gap={2}
                        cursor="pointer"
                        _hover={{ bg: UI_TOKENS.subCardBg }}
                        onClick={() => {
                          onSelectUser(person)
                          closeAndReset()
                        }}
                      >
                        <HStack gap="10px" minW={0}>
                          <Avatar.Root boxSize="24px" flexShrink={0}>
                            <Avatar.Fallback
                              name={person.nombre}
                              bg={UI_TOKENS.brandOrangeSoft}
                              color={UI_TOKENS.brandOrange}
                              fontSize="10px"
                              fontWeight="700"
                            />
                          </Avatar.Root>
                          <Box minW={0}>
                            <Text fontWeight="500" fontSize="13px" color={UI_TOKENS.textPrimary} truncate>
                              {person.nombre}
                            </Text>
                            <Text fontSize="11px" color={UI_TOKENS.textMuted} truncate>
                              {person.rol} · {person.correo}
                            </Text>
                          </Box>
                        </HStack>
                        <Badge
                          borderRadius="full"
                          px="8px"
                          h="20px"
                          display="inline-flex"
                          alignItems="center"
                          bg={UI_TOKENS.mutedBg}
                          color={UI_TOKENS.headingColor}
                          fontSize="10px"
                          fontWeight="500"
                          textTransform="none"
                          flexShrink={0}
                        >
                          {person.vinculos.length} {person.vinculos.length === 1 ? 'entidad' : 'entidades'}
                        </Badge>
                      </Flex>
                    ))}
                  </Stack>
                )}
              </Stack>
            )}
          </Box>
        </Box>
      )}
    </Box>
  )
}

export type ZonaDModuleId = 'operadores' | 'campanas'

interface TopNavBarProps {
  store: OperadoresStore
  activeModule?: ZonaDModuleId
  onSelectModule?: (mod: ZonaDModuleId) => void
  onSelectSearchResult: (target: SearchJumpTarget) => void
  onSelectSearchUser: (profile: PersonProfile) => void
  onQuickCreateOperador: () => void
  searchFocusSignal?: number
  onGoRoot: () => void
}

export function TopNavBar({
  store,
  activeModule = 'operadores',
  onSelectModule,
  onSelectSearchResult,
  onSelectSearchUser,
  onQuickCreateOperador,
  searchFocusSignal = 0,
  onGoRoot,
}: TopNavBarProps) {
  const navItems: { id: ZonaDModuleId | 'suministros'; label: string; active: boolean }[] = [
    { id: 'operadores', label: 'Operadores', active: activeModule === 'operadores' },
    { id: 'campanas', label: 'Campañas y Promociones', active: activeModule === 'campanas' },
    { id: 'suministros', label: 'Suministros y Materiales', active: false },
  ]

  return (
    <Flex
      as="header"
      position="relative"
      zIndex={40}
      w="full"
      align="center"
      justify="space-between"
      gap="20px"
      flexWrap={{ base: 'wrap', lg: 'nowrap' }}
    >
      <HStack gap={{ base: 4, xl: 8 }} flexShrink={0} flexWrap="wrap">
        <Box cursor="pointer" onClick={onGoRoot}>
          <ZonaDLogo />
        </Box>

        <HStack
          bg="white"
          p="4px"
          h="36px"
          borderRadius="full"
          gap="2px"
          boxShadow={UI_TOKENS.cardShadow}
          border="1px solid"
          borderColor="#F4F4F5"
        >
          {navItems.map((item) => (
            <Button
              key={item.id}
              size="xs"
              h="28px"
              px="14px"
              borderRadius="full"
              variant="plain"
              background={item.active ? UI_TOKENS.brandOrangeGradient : 'transparent'}
              color={item.active ? 'white' : UI_TOKENS.textMuted}
              fontWeight={item.active ? '600' : '500'}
              fontSize="12px"
              _hover={{
                opacity: item.active ? 0.95 : 1,
                color: item.active ? 'white' : UI_TOKENS.textPrimary,
              }}
              onClick={() => {
                if (item.id === 'operadores' || item.id === 'campanas') {
                  if (item.id === activeModule) {
                    onGoRoot()
                  } else {
                    onSelectModule?.(item.id)
                  }
                }
              }}
            >
              {item.label}
            </Button>
          ))}
        </HStack>
      </HStack>

      <HStack gap="12px" flex="1" justify="flex-end" minW={{ base: 'full', lg: 'auto' }}>
        <GlobalSearchBar
          store={store}
          onSelectEntity={onSelectSearchResult}
          onSelectUser={onSelectSearchUser}
          onQuickCreateOperador={onQuickCreateOperador}
          focusSignal={searchFocusSignal}
          width={{ base: 'full', md: '340px', xl: '406px' }}
        />

        <HStack gap="10px" flexShrink={0}>
          <IconButton
            aria-label="Configuración"
            borderRadius="full"
            boxSize="36px"
            minW="36px"
            variant="plain"
            bg="white"
            color={UI_TOKENS.textPrimary}
            boxShadow={UI_TOKENS.cardShadow}
            border="1px solid"
            borderColor="#F4F4F5"
            _hover={{ bg: UI_TOKENS.mutedBg }}
          >
            <LuSettings size={16} />
          </IconButton>

          <IconButton
            aria-label="Notificaciones"
            borderRadius="full"
            boxSize="36px"
            minW="36px"
            variant="plain"
            bg="white"
            color={UI_TOKENS.textPrimary}
            boxShadow={UI_TOKENS.cardShadow}
            border="1px solid"
            borderColor="#F4F4F5"
            _hover={{ bg: UI_TOKENS.mutedBg }}
          >
            <LuBell size={16} />
          </IconButton>

          <Avatar.Root boxSize="36px">
            <Avatar.Fallback
              name="Mariana Ramirez"
              bg="#27272A"
              color="white"
              fontSize="12px"
              fontWeight="600"
            />
          </Avatar.Root>
        </HStack>
      </HStack>
    </Flex>
  )
}
