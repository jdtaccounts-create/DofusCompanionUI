import type { DcScrollAreaProps } from '../../src/primitives/scrollAreaContract'

const accepts = (_props: DcScrollAreaProps) => {}
accepts({ label: 'Default' })
accepts({ label: 'Default explicit', viewportTabbable: true })
accepts({ label: 'Rail descendants', viewportTabbable: false })
accepts({ label: 'Fade descendants', visualCue: 'edge-fade', viewportTabbable: false })
// @ts-expect-error Tab policy is boolean, not a numeric or string tabindex API.
accepts({ label: 'Invalid', viewportTabbable: -1 })
accepts({ label: 'Rail', axis: 'both', gap: 8 })
accepts({ label: 'Rail', visualCue: 'rail', axis: 'horizontal', gap: 14 })
accepts({ label: 'Fade', visualCue: 'edge-fade' })
accepts({ label: 'Fade', visualCue: 'edge-fade', axis: 'vertical' })
// @ts-expect-error Edge-fade is vertical only.
accepts({ label: 'Invalid', visualCue: 'edge-fade', axis: 'horizontal' })
// @ts-expect-error Edge-fade cannot inherit a rail gap.
accepts({ label: 'Invalid', visualCue: 'edge-fade', gap: 14 })
// @ts-expect-error No free depth API.
accepts({ label: 'Invalid', visualCue: 'edge-fade', edgeFadeDepth: 32 })
// @ts-expect-error No blur API.
accepts({ label: 'Invalid', visualCue: 'edge-fade', maxBlur: 4 })
// @ts-expect-error A region needs its accessible name.
accepts({ visualCue: 'edge-fade' })
