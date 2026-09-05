import assert from 'node:assert/strict'
import { test } from 'node:test'
import ts from 'typescript'
import { resolve } from 'node:path'
import { repositoryRoot } from './helpers/repo'

test('public scroll props reject invalid combinations at type level', () => {
  const program = ts.createProgram([resolve(repositoryRoot, 'tests/type-fixtures/scroll-area-props.ts')], {
    noEmit: true, strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  })
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')), [])
})
