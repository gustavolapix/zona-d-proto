"use client"

import { ChakraProvider } from "@chakra-ui/react"
import { zonaDSystem } from "../../theme"
import {
  ColorModeProvider,
  type ColorModeProviderProps,
} from "./color-mode"

export function Provider(props: ColorModeProviderProps) {
  return (
    <ChakraProvider value={zonaDSystem}>
      <ColorModeProvider forcedTheme="light" defaultTheme="light" {...props} />
    </ChakraProvider>
  )
}
