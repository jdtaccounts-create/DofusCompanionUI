/** Geometry-only projection boundary. Reference values live in theme.css.
 * A host may resolve these lengths from an unscaled root and quantize them
 * together. No viewport, breakpoint, scale or remainder policy belongs here.
 * Material/radius/focus/scroll-signal properties are deliberately excluded.
 */
export const DC_GEOMETRY_CONTEXT_CLASS = 'dc-geometry-context'
export const DC_GEOMETRY_METRIC_PROPERTIES = [
  '--dc-type-heading-size', '--dc-type-heading-line-box',
  '--dc-type-data-size', '--dc-type-data-line-box',
  '--dc-type-body-size', '--dc-type-body-line-box',
  '--dc-type-compact-size', '--dc-type-compact-line-box',
  // Deprecated compatibility metrics, not semantic choices for new consumers.
  '--dc-type-content-size', '--dc-type-label-size',
  '--dc-type-content-multiline-line-box', '--dc-type-label-multiline-line-box',
  '--dc-action-control-size', '--dc-action-icon-size',
  '--dc-control-compact-height', '--dc-field-search-height',
  '--dc-item-media-primary-size-48',
  '--dc-field-number-dense-capacity-3-width', '--dc-field-number-dense-padding-inline',
  '--dc-action-text-padding-inline', '--dc-menu-action-padding-inline',
  '--dc-dense-inline-gap', '--dc-dense-row-gap',
  '--dc-data-value-track-capacity-4', '--dc-data-value-track-capacity-5',
  '--dc-data-icon-track-size-dense', '--dc-data-icon-track-size-roomy',
  '--dc-space-panel', '--dc-space-content', '--dc-space-compact-inset',
] as const
export type DcGeometryMetricProperty = typeof DC_GEOMETRY_METRIC_PROPERTIES[number]
