import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path'

const args = process.argv.slice(2)
const rootIndex = args.indexOf('--root')
const root = resolve(rootIndex >= 0 ? args[rootIndex + 1] : process.cwd())
const sourceRoot = resolve(root, 'src')
const json = args.includes('--json')
const extensions = new Set(['.ts', '.tsx', '.vue', '.css'])
const packageManifestPath = resolve(root, 'package.json')
const packageManifest = existsSync(packageManifestPath)
  ? JSON.parse(readFileSync(packageManifestPath, 'utf8'))
  : {}
const allowedExternalPackages = new Set([
  ...Object.keys(packageManifest.dependencies ?? {}),
  ...Object.keys(packageManifest.peerDependencies ?? {}),
  ...Object.keys(packageManifest.optionalDependencies ?? {}),
])

function filesIn(directory) {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    return entry.isDirectory() ? filesIn(path) : extensions.has(extname(entry.name)) ? [path] : []
  })
}

function inside(path, parent) {
  const offset = relative(parent, path)
  return offset === '' || (!offset.startsWith('..') && !isAbsolute(offset))
}

function lineAt(source, offset) {
  return source.slice(0, offset).split(/\r?\n/).length
}

function importSpecifiers(source) {
  const matches = []
  const patterns = [
    /\b(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /@import\s+(?:url\()?\s*['"]([^'"]+)['"]/g,
  ]
  for (const pattern of patterns) for (const match of source.matchAll(pattern)) matches.push({ value: match[1], offset: match.index ?? 0 })
  return matches
}

function assetReferences(source) {
  return [...source.matchAll(/url\(\s*['"]?([^'"\)]+)['"]?\s*\)/g)].map((match) => ({ value: match[1].trim(), offset: match.index ?? 0 }))
}

function externalPackageName(specifier) {
  const segments = specifier.split('/')
  return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}

const violations = []
for (const path of filesIn(sourceRoot)) {
  const source = readFileSync(path, 'utf8')
  for (const reference of importSpecifiers(source)) {
    const specifier = reference.value
    if (specifier.startsWith('.')) {
      const target = resolve(dirname(path), specifier)
      if (!inside(target, sourceRoot)) violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'source-import-escapes-package', value: specifier })
    } else if (specifier.startsWith('/') || specifier.startsWith('file:') || /^[a-z]:[\\/]/i.test(specifier)) {
      violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'absolute-source-import', value: specifier })
    } else if (/buildplanner/i.test(specifier)) {
      violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'host-domain-import', value: specifier })
    } else if (!allowedExternalPackages.has(externalPackageName(specifier))) {
      violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'undeclared-external-import', value: specifier })
    }
  }

  for (const reference of assetReferences(source)) {
    const value = reference.value
    if (/^(?:data:|https?:|#)/i.test(value)) continue
    if (value.startsWith('/') || value.startsWith('file:') || /^[a-z]:[\\/]/i.test(value)) {
      violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'absolute-asset-reference', value })
      continue
    }
    if (value.startsWith('.') && !inside(resolve(dirname(path), value), sourceRoot)) {
      violations.push({ path: relative(root, path).replaceAll('\\', '/'), line: lineAt(source, reference.offset), rule: 'asset-reference-escapes-package', value })
    }
  }
}

if (json) console.log(JSON.stringify({ violations }))
else if (violations.length) {
  console.error('Package boundary violations:')
  for (const violation of violations) console.error(`- ${violation.path}:${violation.line} [${violation.rule}] ${violation.value}`)
} else console.log('UI package boundaries: OK')

if (violations.length) process.exitCode = 1
