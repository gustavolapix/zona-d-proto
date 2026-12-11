import { Tooltip as ChakraTooltip, Portal } from "@chakra-ui/react"
import * as React from "react"

export interface TooltipProps extends ChakraTooltip.RootProps {
  showArrow?: boolean
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
  content: React.ReactNode
  contentProps?: ChakraTooltip.ContentProps
  disabled?: boolean
}

export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip(props, ref) {
    const {
      showArrow = false,
      children,
      disabled,
      portalled = true,
      content,
      contentProps,
      portalRef,
      positioning = { placement: "bottom", gutter: 6 },
      openDelay = 120,
      closeDelay = 80,
      ...rest
    } = props

    if (disabled) return children

    return (
      <ChakraTooltip.Root
        openDelay={openDelay}
        closeDelay={closeDelay}
        positioning={positioning}
        {...rest}
      >
        <ChakraTooltip.Trigger asChild>{children}</ChakraTooltip.Trigger>
        <Portal disabled={!portalled} container={portalRef}>
          <ChakraTooltip.Positioner zIndex={1800}>
            <ChakraTooltip.Content
              ref={ref}
              bg="#E4E4E7"
              color="#27272A"
              border="1px solid"
              borderColor="#D4D4D8"
              borderRadius="8px"
              px={2.5}
              py={1}
              fontSize="xs"
              fontWeight="600"
              boxShadow="0 4px 12px rgba(24, 24, 27, 0.08)"
              {...contentProps}
            >
              {showArrow && (
                <ChakraTooltip.Arrow>
                  <ChakraTooltip.ArrowTip bg="#E4E4E7" />
                </ChakraTooltip.Arrow>
              )}
              {content}
            </ChakraTooltip.Content>
          </ChakraTooltip.Positioner>
        </Portal>
      </ChakraTooltip.Root>
    )
  },
)
