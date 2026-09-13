import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DC_DENSE_STAT_VALUE_ENVELOPE,
  resolveDcDenseStatState,
} from '../src/compositions/denseStatReadoutContract'
import {
  DC_DENSE_STAT_LINE_ICON_TRACKS,
  DC_DENSE_STAT_LINE_VALUE_CAPACITIES,
  DC_DENSE_STAT_LINE_VALUE_ENVELOPES,
} from '../src/compositions/denseStatLineContract'
import { cssRule, readRepositoryFile } from './helpers/repo'

test('dense-stat layout is content-driven and keeps distinct vertical and inline gaps', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const styles = readRepositoryFile('src/compositions/denseStatReadout.css')
  const root = cssRule(styles, '.dc-dense-stat-readout')
  const grid = cssRule(styles, '.dc-dense-stat-readout__grid')
  const column = cssRule(styles, '.dc-dense-stat-readout__column')
  assert.equal((tokens.match(/--dc-dense-row-gap:\s*4px/g) ?? []).length, 1)
  assert.match(tokens, /--dc-dense-stat-row-gap:\s*var\(--dc-dense-row-gap\)/)
  assert.doesNotMatch(root, /--dc-dense-(?:stat-)?row-gap:/)
  assert.match(tokens, /--dc-dense-inline-gap:\s*4px/)
  assert.match(grid, /repeat\(var\(--dc-dense-stat-column-count, 2\), minmax\(0, 1fr\)\)/)
  assert.match(grid, /column-gap:\s*var\(--dc-space-content\)/)
  assert.match(column, /gap:\s*var\(--dc-dense-row-gap\)/)
  assert.doesNotMatch(styles, /grid-template-columns:\s*var\(--dc-dense-stat-value-track-width\)/)
  assert.doesNotMatch(styles, /30px|5ch/)
})

test('dense-stat-line exposes only the approved icon tracks and numeric capacities', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const styles = readRepositoryFile('src/compositions/denseStatLine.css')
  assert.deepEqual(DC_DENSE_STAT_LINE_ICON_TRACKS, ['dense', 'roomy'])
  assert.deepEqual(DC_DENSE_STAT_LINE_VALUE_CAPACITIES, ['capacity-4', 'capacity-5'])
  assert.match(tokens, /--dc-data-icon-track-size-dense:\s*18px/)
  assert.match(tokens, /--dc-data-icon-track-size-roomy:\s*24px/)
  assert.match(tokens, /--dc-data-value-track-capacity-4:\s*36px/)
  assert.match(tokens, /--dc-data-value-track-capacity-5:\s*44px/)
  assert.match(styles, /grid-template-columns:\s*var\(--dc-dense-stat-line-icon-track-size\) var\(--dc-dense-stat-line-value-track-size\) minmax\(0, 1fr\)/)
  assert.match(styles, /column-gap:\s*var\(--dc-dense-inline-gap\)/)
  assert.match(styles, /text-align:\s*right/)
  assert.match(styles, /font-size:\s*var\(--dc-dense-stat-line-icon-track-size\)/)
  assert.doesNotMatch(styles, /iconSize|valueWidth|--dc-dense-stat-value-track-width/)
})

test('dense-stat-line capacity envelopes format to the approved fr-FR number-only strings', () => {
  const capacity4 = DC_DENSE_STAT_LINE_VALUE_ENVELOPES['capacity-4']
  const capacity5 = DC_DENSE_STAT_LINE_VALUE_ENVELOPES['capacity-5']
  const format = new Intl.NumberFormat('fr-FR')
  assert.equal(format.format(capacity4.positiveMaximum), '9\u202f999')
  assert.equal(format.format(capacity4.negativeMinimum), '-999')
  assert.equal(format.format(capacity5.positiveMaximum), '99\u202f999')
  assert.equal(format.format(capacity5.negativeMinimum), '-9\u202f999')
  for (const value of [capacity4.positiveMaximum, capacity4.negativeMinimum, capacity5.positiveMaximum, capacity5.negativeMinimum]) {
    assert.doesNotMatch(format.format(value), /[+%]/)
  }
})

test('dense-stat capacity-5 keeps the approved dense readout envelope', () => {
  assert.equal(new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.positiveMaximum), '99\u202f999')
  assert.equal(new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.negativeMinimum), '-9\u202f999')
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const designSystem = readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md')
  assert.match(tokens, /--dc-data-value-track-capacity-5:\s*44px/)
  assert.match(designSystem, /valueTrackWidth = ceil\(max\(renderedWidth\(format\(value\), typography\)\)\)/)
  assert.match(designSystem, /Il n'existe donc aucun token\s+générique `--dc-numeric-track-width`/)
})

test('dense-stat state priority is Negative then Buff then Capped then Normal', () => {
  assert.equal(resolveDcDenseStatState({ value: -1, buffModified: true, maximum: 0 }), 'negative')
  assert.equal(resolveDcDenseStatState({ value: 101, buffModified: true, maximum: 100 }), 'buff')
  assert.equal(resolveDcDenseStatState({ value: 101, buffModified: false, maximum: 100 }), 'capped')
  assert.equal(resolveDcDenseStatState({ value: 100, buffModified: false, maximum: 100 }), 'normal')
})

test('dense-stat state selectors consume only the common data pigments', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const styles = readRepositoryFile('src/compositions/denseStatReadout.css')
  assert.match(tokens, /--dc-data-state-negative:\s*oklch\(70% 0\.17 25\)/)
  assert.match(tokens, /--dc-data-state-capped:\s*oklch\(70% 0\.17 55\)/)
  assert.match(tokens, /--dc-data-state-buff:\s*oklch\(70% 0\.17 145\)/)
  assert.match(styles, /data-dense-stat-state='negative'[\s\S]*?var\(--dc-data-state-negative\)/)
  assert.match(styles, /data-dense-stat-state='buff'[\s\S]*?var\(--dc-data-state-buff\)/)
  assert.match(styles, /data-dense-stat-state='capped'[\s\S]*?var\(--dc-data-state-capped\)/)
  assert.doesNotMatch(styles, /(?:text-)?shadow|glow/)
})

test('dense-data typography is autonomous and tabular', () => {
  const styles = readRepositoryFile('src/compositions/denseData.css')
  assert.match(styles, /\.dc-dense-data-heading[\s\S]*?font: var\(--dc-type-heading\)/)
  assert.match(styles, /\.dc-dense-data-label[\s\S]*?font: var\(--dc-type-data\)/)
  assert.match(styles, /\.dc-dense-data-footer-label[\s\S]*?font: var\(--dc-type-body\)/)
  assert.match(styles, /\.dc-dense-data-value,[\s\S]*?font: var\(--dc-type-data\)/)
  assert.match(styles, /\.dc-dense-data-value,[\s\S]*?font-variant-numeric: tabular-nums/)
})
