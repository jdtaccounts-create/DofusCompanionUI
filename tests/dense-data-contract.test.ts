import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DC_DENSE_STAT_VALUE_ENVELOPE,
  resolveDcDenseStatState,
} from '../src/compositions/denseStatReadoutContract'
import { cssRule, readRepositoryFile } from './helpers/repo'

test('dense-stat layout is content-driven and keeps distinct vertical and inline gaps', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const styles = readRepositoryFile('src/compositions/denseStatReadout.css')
  const root = cssRule(styles, '.dc-dense-stat-readout')
  const grid = cssRule(styles, '.dc-dense-stat-readout__grid')
  const column = cssRule(styles, '.dc-dense-stat-readout__column')
  const row = cssRule(styles, '.dc-dense-stat-readout__row')
  assert.match(root, /--dc-dense-stat-row-gap:\s*4px/)
  assert.match(tokens, /--dc-dense-inline-gap:\s*4px/)
  assert.match(grid, /repeat\(var\(--dc-dense-stat-column-count, 2\), minmax\(0, 1fr\)\)/)
  assert.match(grid, /column-gap:\s*var\(--dc-space-content\)/)
  assert.match(column, /gap:\s*var\(--dc-dense-stat-row-gap\)/)
  assert.match(row, /grid-template-columns:\s*var\(--dc-dense-stat-value-track-width\) 18px minmax\(0, 1fr\)/)
  assert.match(row, /column-gap:\s*var\(--dc-dense-inline-gap\)/)
  assert.doesNotMatch(row, /(?:min-)?height\s*:/)
  assert.doesNotMatch(styles, /30px|5ch/)
})

test('dense-stat value envelope formats to the approved fr-FR strings', () => {
  assert.equal(new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.positiveMaximum), '99\u202f999')
  assert.equal(new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.negativeMinimum), '-9\u202f999')
  assert.match(readRepositoryFile('src/tokens/theme.css'), /--dc-dense-stat-value-track-width:\s*36px/)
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
  assert.match(styles, /\.dc-dense-data-heading[\s\S]*?font: var\(--dc-type-label\)/)
  assert.match(styles, /\.dc-dense-data-label,[\s\S]*?font: var\(--dc-type-content\)/)
  assert.match(styles, /\.dc-dense-data-value,[\s\S]*?font-variant-numeric: tabular-nums/)
})
