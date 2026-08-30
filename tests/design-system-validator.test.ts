import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { repositoryRoot } from './helpers/repo'

const validator = resolve(repositoryRoot, 'scripts/validate-design-system.mjs')

function validate(root: string) {
  try {
    return { status: 0, output: execFileSync(process.execPath, [validator, '--strict', '--json', '--root', root], { encoding: 'utf8' }) }
  } catch (error: any) {
    return { status: error.status as number, output: error.stdout as string }
  }
}

function fixture(name: string) {
  return resolve(repositoryRoot, 'tests/fixtures/design-system', name)
}

test('the standalone package has zero strict findings and no baseline', () => {
  const result = validate(repositoryRoot)
  assert.equal(result.status, 0, result.output)
  const output = JSON.parse(result.output)
  assert.deepEqual(output.errors, [])
  assert.equal(output.baseline, null)
})

test('material authority accepts a complete physical recipe', () => {
  const result = validate(fixture('valid'))
  assert.equal(result.status, 0, result.output)
  assert.deepEqual(JSON.parse(result.output).errors, [])
})

test('strict validation rejects local physical materials and direct markers', () => {
  const result = validate(fixture('invalid'))
  assert.equal(result.status, 1)
  const rules = new Set(JSON.parse(result.output).errors.map((entry: { rule: string }) => entry.rule))
  for (const rule of ['non-canonical-radius', 'local-material-background', 'local-material-border', 'local-material-shadow', 'local-material-blur', 'direct-material-attribute', 'physical-constant-outside-token']) {
    assert.ok(rules.has(rule), rule)
  }
})

test('strict validation detects a physical side border', () => {
  const result = validate(fixture('side-border'))
  assert.equal(result.status, 1)
  const errors = JSON.parse(result.output).errors
  assert.deepEqual(errors.map((entry: { rule: string }) => entry.rule), ['local-material-border'])
  assert.equal(errors[0].detector, 'side-border')
})

test('CSS parsing preserves multiline functions and declarations', () => {
  const result = validate(fixture('multiline'))
  assert.equal(result.status, 1)
  const errors = JSON.parse(result.output).errors as Array<{ rule: string, value: string }>
  for (const rule of ['local-material-background', 'local-material-border', 'local-material-shadow', 'local-material-outline', 'local-material-blur', 'non-canonical-radius']) {
    assert.ok(errors.some((entry) => entry.rule === rule), rule)
  }
  assert.ok(errors.some((entry) => entry.value.includes('linear-gradient')))
  assert.ok(errors.some((entry) => entry.value.includes('0 3px 8px')))
})
