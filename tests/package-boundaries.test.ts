import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { repositoryRoot } from './helpers/repo'

const validator = resolve(repositoryRoot, 'scripts/validate-ui-package-boundaries.mjs')

function run(root: string) {
  try {
    return { status: 0, output: execFileSync(process.execPath, [validator, '--json', '--root', root], { encoding: 'utf8' }) }
  } catch (error: any) {
    return { status: error.status as number, output: error.stdout as string }
  }
}

function withFixture(files: Record<string, string>, callback: (root: string) => void) {
  const root = mkdtempSync(join(tmpdir(), 'dc-ui-boundaries-'))
  try {
    for (const [path, content] of Object.entries(files)) {
      const target = join(root, path)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, content)
    }
    callback(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('the standalone package has no source boundary violation', () => {
  const result = run(repositoryRoot)
  assert.equal(result.status, 0, result.output)
  assert.deepEqual(JSON.parse(result.output).violations, [])
})

test('internal relative imports and declared external packages are accepted', () => {
  withFixture({
    'package.json': '{"peerDependencies":{"vue":"^3.5.0"}}\n',
    'src/index.ts': "export { value } from './feature/value'\nimport { ref } from 'vue'\n",
    'src/feature/value.ts': 'export const value = 1\n',
    'src/styles.css': "@import './theme.css';\n.icon { background-image: url('./icon.svg'); }\n",
    'src/theme.css': ':root { color: black; }\n',
    'src/icon.svg': '<svg/>',
  }, (root) => {
    const result = run(root)
    assert.equal(result.status, 0, result.output)
    assert.deepEqual(JSON.parse(result.output).violations, [])
  })
})

test('undeclared packages and host-domain imports are rejected', () => {
  withFixture({
    'package.json': '{"peerDependencies":{"vue":"^3.5.0"}}\n',
    'src/bad.ts': "import 'unknown-library'\nimport '@dofus-companion/buildplanner/runtime'\n",
  }, (root) => {
    const result = run(root)
    assert.equal(result.status, 1)
    const rules = new Set(JSON.parse(result.output).violations.map((entry: { rule: string }) => entry.rule))
    assert.ok(rules.has('undeclared-external-import'))
    assert.ok(rules.has('host-domain-import'))
  })
})

test('imports and assets escaping the package are rejected', () => {
  withFixture({
    'src/feature/bad.ts': "import '../../outside.js'\n",
    'src/bad.css': ".bad { background-image: url('../../outside.png'); }\n",
  }, (root) => {
    const result = run(root)
    assert.equal(result.status, 1)
    const rules = new Set(JSON.parse(result.output).violations.map((entry: { rule: string }) => entry.rule))
    assert.ok(rules.has('source-import-escapes-package'))
    assert.ok(rules.has('asset-reference-escapes-package'))
  })
})

test('absolute source and asset references are rejected', () => {
  withFixture({
    'src/bad.ts': "import 'file:///external/module.js'\n",
    'src/bad.css': ".bad { background-image: url('file:///external/image.png'); }\n",
  }, (root) => {
    const result = run(root)
    assert.equal(result.status, 1)
    const rules = new Set(JSON.parse(result.output).violations.map((entry: { rule: string }) => entry.rule))
    assert.ok(rules.has('absolute-source-import'))
    assert.ok(rules.has('absolute-asset-reference'))
  })
})
