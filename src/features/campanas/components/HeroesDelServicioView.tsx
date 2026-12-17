import { useState } from 'react'
import {
  Box,
  Button,
  Flex,
  HStack,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuAward,
  LuCheck,
  LuCircleCheck,
  LuGem,
  LuMedal,
  LuTrophy,
} from 'react-icons/lu'
import { UI_TOKENS } from '../../operadores/domain'

type BillingMode = 'inmediato' | 'cuotas'

interface TrainingPlan {
  id: 'bronce' | 'plata' | 'oro' | 'diamante'
  tierLabel: string
  title: string
  priceImmediate: string
  priceCuotas: string
  priceNote: string
  highlight?: boolean
  enrolled?: boolean
  introLabel: string
  features: string[]
  accentColor: string
  Icon: typeof LuTrophy
}

const TRAINING_PLANS: TrainingPlan[] = [
  {
    id: 'bronce',
    tierLabel: 'BRONCE',
    title: 'Aprendo',
    priceImmediate: 'Gratuito',
    priceCuotas: 'Gratuito',
    priceNote: 'Financiado por UNO Corp',
    enrolled: true,
    introLabel: 'Incluye:',
    features: [
      'Plataforma LMS IMPULSO + Overlap TV',
      'Cursos virtuales, webinars y microlearning',
      'Podcast para administradores + comunidad de práctica',
      'Gamificación + certificados digitales',
      'Ruta de onboarding para nuevos vendedores',
      'Reconocimientos: Administrador Multiplicador, Top Vendedor Aprendiz',
      'Premios de reconocimiento, desarrollo y visibilidad',
    ],
    accentColor: '#1E22AA',
    Icon: LuTrophy,
  },
  {
    id: 'plata',
    tierLabel: 'PLATA',
    title: 'Evoluciono',
    priceImmediate: '$1.260.000',
    priceCuotas: '$126.000 / mes',
    priceNote: '+ IVA · Precio del programa (10 meses)',
    introLabel: 'Todo lo del Plan Bronce, más:',
    features: [
      '2 mediciones Mystery Shopper al año',
      '1 VAN anual + dashboard de gestión',
      'Ranking regional + ruta de evolución',
      'Certificación Plata',
      'Reconocimientos: EDS Formadora, EDS Experiencia Cliente, Administrador Plata Destacado',
      'Premiación trimestral y anual para administradores, vendedores y EDS',
    ],
    accentColor: UI_TOKENS.brandOrange,
    Icon: LuMedal,
  },
  {
    id: 'oro',
    tierLabel: 'Oro',
    title: 'Excelencia',
    priceImmediate: '$2.520.000',
    priceCuotas: '$252.000 / mes',
    priceNote: '+ IVA · Precio del programa (10 meses)',
    highlight: true,
    introLabel: 'Todo lo del Plan Plata, más:',
    features: [
      '4 mediciones Mystery Shopper',
      '1 VAN de Excelencia + 2 Coach especializado',
      'Medición de NPS + dashboard avanzado',
      'Benchmark nacional + Score Nacional UNO Corp',
      'Certificación Oro + prioridad en contenidos',
      'Categorías: Mejor EDS Oro Regional, Mejor Experiencia Cliente, Mejor Administrador Oro',
      'Premiación trimestral y anual con reconocimiento nacional',
    ],
    accentColor: '#FFFFFF',
    Icon: LuAward,
  },
  {
    id: 'diamante',
    tierLabel: 'DIAMANTE',
    title: 'Inspiro',
    priceImmediate: '$4.680.000',
    priceCuotas: '$468.000 / mes',
    priceNote: '+ IVA · Precio del programa (10 meses)',
    introLabel: 'Todo lo del Plan Oro, más:',
    features: [
      '6 mediciones Mystery Shopper',
      '2 VAN de Excelencia + 4 Coach Especializados',
      'Benchmark avanzado + socialización de mejores prácticas',
      'Certificación Diamante + visibilidad nacional',
      'Invitación Experience Day',
      'Categorías: Mentor Nacional, Referente Nacional, Embajador UNO Corp',
      'Premiación trimestral y anual con máximo reconocimiento corporativo',
    ],
    accentColor: UI_TOKENS.brandOrange,
    Icon: LuGem,
  },
]

export function HeroesDelServicioContent() {
  const [billingMode, setBillingMode] = useState<BillingMode>('inmediato')

  return (
    <Box
      bg="white"
      p={{ base: '20px', md: '28px' }}
      borderRadius="24px"
      border="1px solid"
      borderColor="#F4F4F5"
      boxShadow={UI_TOKENS.cardShadow}
    >
      <Stack gap="22px">
        <Stack gap="8px" align="center" textAlign="center" pt="4px">
          <Text
            fontSize={{ base: '20px', md: '24px' }}
            fontWeight="700"
            color={UI_TOKENS.headingColor}
            letterSpacing="-0.02em"
          >
            Elige tu Plan de Entrenamiento
          </Text>
          <Text
            maxW="680px"
            fontSize="14px"
            color={UI_TOKENS.textMuted}
            lineHeight="1.5"
          >
            Ecosistema nacional de aprendizaje, desarrollo y reconocimiento para las EDS de UNO
            Corp.{' '}
            <Text as="span" fontWeight="700" color={UI_TOKENS.headingColor}>
              Vigencia:
            </Text>{' '}
            10 meses, del 01 de febrero al 30 de noviembre de 2027.
          </Text>
        </Stack>

        <Flex justify="center">
          <HStack
            bg="#F4F4F5"
            p="4px"
            borderRadius="full"
            gap="2px"
          >
            {(
              [
                { id: 'inmediato', label: 'Pago inmediato' },
                { id: 'cuotas', label: 'Pago a cuotas' },
              ] as { id: BillingMode; label: string }[]
            ).map((opt) => {
              const active = billingMode === opt.id
              return (
                <Button
                  key={opt.id}
                  size="sm"
                  h="34px"
                  px="20px"
                  borderRadius="full"
                  variant="plain"
                  bg={active ? 'white' : 'transparent'}
                  color={active ? UI_TOKENS.headingColor : UI_TOKENS.textMuted}
                  boxShadow={active ? '0 1px 4px rgba(24,24,27,0.08)' : 'none'}
                  fontSize="13px"
                  fontWeight={active ? '600' : '500'}
                  onClick={() => setBillingMode(opt.id)}
                >
                  {opt.label}
                </Button>
              )
            })}
          </HStack>
        </Flex>

        <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} gap="16px" alignItems="stretch">
          {TRAINING_PLANS.map((plan) => {
            const isGold = Boolean(plan.highlight)
            const price = billingMode === 'inmediato' ? plan.priceImmediate : plan.priceCuotas
            const Icon = plan.Icon

            return (
              <Flex
                key={plan.id}
                direction="column"
                p="22px"
                borderRadius="20px"
                bg={isGold ? UI_TOKENS.brandOrange : 'white'}
                border="1px solid"
                borderColor={isGold ? UI_TOKENS.brandOrange : '#E4E4E7'}
                color={isGold ? 'white' : UI_TOKENS.headingColor}
                boxShadow={
                  isGold
                    ? '0 14px 30px rgba(255, 105, 0, 0.24)'
                    : '0 2px 8px rgba(24, 24, 27, 0.03)'
                }
                gap="16px"
              >
                <Stack gap="10px">
                  <HStack gap="8px" align="center">
                    <Box color={plan.accentColor}>
                      <Icon size={18} />
                    </Box>
                    <Text
                      fontSize="12px"
                      fontWeight="700"
                      color={plan.accentColor}
                      letterSpacing="0.02em"
                    >
                      {plan.tierLabel}
                    </Text>
                  </HStack>

                  <Text fontSize="22px" fontWeight="700" lineHeight="1.15">
                    {plan.title}
                  </Text>

                  <Box>
                    <Text
                      fontSize={billingMode === 'cuotas' && !plan.enrolled ? '24px' : '28px'}
                      fontWeight="800"
                      lineHeight="1.15"
                      color={
                        plan.id === 'bronce'
                          ? '#1E22AA'
                          : isGold
                            ? 'white'
                            : UI_TOKENS.headingColor
                      }
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {price}
                    </Text>
                    <Text
                      fontSize="11px"
                      mt="4px"
                      color={isGold ? 'rgba(255,255,255,0.88)' : UI_TOKENS.textMuted}
                    >
                      {billingMode === 'cuotas' && !plan.enrolled
                        ? '+ IVA · 10 cuotas mensuales'
                        : plan.priceNote}
                    </Text>
                  </Box>

                  {plan.enrolled && (
                    <HStack
                      gap="6px"
                      pt="2px"
                      fontSize="12px"
                      fontWeight="600"
                      color={UI_TOKENS.headingColor}
                    >
                      <LuCheck size={14} color="#1E22AA" />
                      <Text>Ya estas inscrito</Text>
                    </HStack>
                  )}
                </Stack>

                <Box
                  pt="14px"
                  borderTop="1px solid"
                  borderColor={isGold ? 'rgba(255,255,255,0.28)' : '#F4F4F5'}
                  flex="1"
                >
                  <Text
                    fontSize="13px"
                    fontWeight="700"
                    mb="12px"
                    color={isGold ? 'white' : UI_TOKENS.headingColor}
                  >
                    {plan.introLabel}
                  </Text>

                  <Stack gap="10px">
                    {plan.features.map((feat) => (
                      <HStack key={feat} align="flex-start" gap="8px">
                        <Box
                          mt="2px"
                          flexShrink={0}
                          color={isGold ? 'white' : UI_TOKENS.textSubtle}
                        >
                          <LuCircleCheck size={15} />
                        </Box>
                        <Text
                          fontSize="13px"
                          lineHeight="1.4"
                          color={isGold ? 'rgba(255,255,255,0.95)' : UI_TOKENS.textPrimary}
                        >
                          {feat}
                        </Text>
                      </HStack>
                    ))}
                  </Stack>
                </Box>
              </Flex>
            )
          })}
        </SimpleGrid>
      </Stack>
    </Box>
  )
}
