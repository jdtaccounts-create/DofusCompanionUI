/**
 * Géométrie commune de DcContextMenu.
 *
 * Les libellés Roboto et les glyphes Material peuvent produire une largeur
 * intrinsèque fractionnaire. Le menu conserve sa largeur dictée par le
 * contenu, mais son rectangle final est toujours calé vers l'extérieur sur
 * des pixels CSS entiers : aucun caractère n'est rogné et le liseré unique
 * ne se répartit jamais sur deux colonnes de pixels.
 */
export type DcContextMenuSize = Readonly<{ width: number; height: number }>

export type DcContextMenuAnchor = Readonly<{
  left: number
  top: number
  width: number
  bottom: number
}>

export type DcContextMenuViewport = Readonly<{ width: number; height: number }>

export type DcContextMenuPosition = Readonly<{
  left: number
  top: number
  width: number
  height: number
}>

export function snapDcContextMenuSize(size: DcContextMenuSize): DcContextMenuSize {
  return {
    width: Math.ceil(size.width),
    height: Math.ceil(size.height),
  }
}

/** Place un menu sous son ancre, ou au-dessus lorsqu'il ne tient pas. */
export function positionDcContextMenu(
  anchor: DcContextMenuAnchor,
  size: DcContextMenuSize,
  viewport: DcContextMenuViewport,
  edge = 14,
  offset = 8,
): DcContextMenuPosition {
  const snapped = snapDcContextMenuSize(size)
  const left = Math.max(edge, Math.min(
    anchor.left + (anchor.width - snapped.width) / 2,
    viewport.width - snapped.width - edge,
  ))
  const below = anchor.bottom + offset
  const top = below + snapped.height <= viewport.height - edge
    ? below
    : anchor.top - offset - snapped.height

  return {
    left: Math.round(left),
    top: Math.round(Math.max(edge, Math.min(top, viewport.height - snapped.height - edge))),
    width: snapped.width,
    height: snapped.height,
  }
}
