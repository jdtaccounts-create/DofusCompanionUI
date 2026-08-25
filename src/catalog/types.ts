import type { UiMaterial, UiStatus } from '../contracts'

export interface UiCatalogEntry {
  id: string
  role: string
  material: UiMaterial
  status: UiStatus
  variants: readonly string[]
  allowedProps: readonly string[]
  tokenRefs: readonly string[]
  /** Fondations réellement consommées : navigables depuis le catalogue. */
  foundationRefs: readonly string[]
  states: readonly string[]
  documentation: string
  forbiddenCustomizations: readonly string[]
}
