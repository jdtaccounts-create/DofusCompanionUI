import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'

const args = process.argv.slice(2)
const strict = args.includes('--strict')
const json = args.includes('--json')
const rootIndex = args.indexOf('--root')
const root = resolve(rootIndex >= 0 ? args[rootIndex + 1] : process.cwd())
const sourceRoots = ['src']
const materialAuthorityPaths = ['src/tokens', 'src/materials']
const primitivePaths = ['src/primitives']
const allowedRadii = new Set(['0', '10px', '14px', '18px', '50%'])
const materialProperties = new Set([
  'background', 'background-color', 'background-image', 'background-blend-mode',
  'border', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left',
  'border-inline', 'border-block', 'border-inline-start', 'border-inline-end',
  'border-block-start', 'border-block-end', 'border-radius', 'box-shadow', 'outline',
  'backdrop-filter', 'filter',
])
const findings = []

function normalize(path) { return path.replaceAll('\\', '/') }
function within(path, prefixes) {
  const normalized = normalize(path)
  return prefixes.some((prefix) => normalized === normalize(prefix) || normalized.startsWith(`${normalize(prefix)}/`))
}
function filesIn(directory) {
  const full = join(root, directory)
  if (!existsSync(full)) return []
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesIn(path) : [path]
  })
}
function lineAt(source, offset) {
  let line = 1
  for (let index = 0; index < offset; index += 1) if (source[index] === '\n') line += 1
  return line
}
function add(path, line, rule, value, details = {}) {
  findings.push({ path: normalize(path), line, rule, value, ...details })
}
function tokenized(value) { return /var\(--dc-[\w-]+\)/.test(value) }
function physical(value) {
  return /#(?:[\da-f]{3,8})\b|\brgba?\(|\bhsla?\(|\bcolor-mix\(|\b(?:linear|radial|conic)-gradient\(|\bblur\(|\b\d+(?:\.\d+)?px\b/i.test(value)
}
function borderProperty(property) {
  return /^border(?:-color|-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?(?:-(?:color|style|width))?|-(?:inline|block)-(?:start|end)(?:-(?:color|style|width))?)?$/.test(property)
}
function primitiveSelector(selector) {
  return /\.dc-(?:frost-panel|frost-overlay|frost-action|frost-field|frost-compact-control|frost-compact-rack|frost-tooltip|frost-colored|liquid-panel|liquid-overlay|menu-action|scroll-area)\b/.test(selector)
}

function stripComments(source) {
  let result = ''
  let quote = ''
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    const next = source[index + 1]
    if (quote) {
      result += char
      if (char === '\\') result += source[++index] ?? ''
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; result += char; continue }
    if (char === '/' && next === '*') {
      result += '  '
      index += 2
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
        result += source[index] === '\n' ? '\n' : ' '
        index += 1
      }
      result += '  '
      index += 1
      continue
    }
    result += char
  }
  return result
}

function splitDeclarations(body, bodyOffset) {
  const declarations = []
  let start = 0
  let depth = 0
  let quote = ''
  const push = (end) => {
    const raw = body.slice(start, end)
    const match = raw.match(/^\s*([\w-]+)\s*:/)
    if (!match) return
    const property = match[1]
    const colon = raw.indexOf(':', match.index)
    const value = raw.slice(colon + 1).trim()
    if (value) declarations.push({ property, value, offset: bodyOffset + start + (match.index ?? 0) })
  }
  for (let index = 0; index <= body.length; index += 1) {
    const char = body[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') { depth += 1; continue }
    if (char === ')' || char === ']') { depth = Math.max(0, depth - 1); continue }
    if ((char === ';' || index === body.length) && depth === 0) { push(index); start = index + 1 }
  }
  return declarations
}

function parseCssRules(source, baseOffset = 0) {
  const css = stripComments(source)
  const rules = []
  let boundary = 0
  let quote = ''
  let parentheses = 0
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') { parentheses += 1; continue }
    if (char === ')' || char === ']') { parentheses = Math.max(0, parentheses - 1); continue }
    if (char !== '{' || parentheses) continue
    const selector = css.slice(boundary, index).trim()
    let depth = 1
    let end = index + 1
    let blockQuote = ''
    let blockParentheses = 0
    for (; end < css.length && depth; end += 1) {
      const blockChar = css[end]
      if (blockQuote) {
        if (blockChar === '\\') end += 1
        else if (blockChar === blockQuote) blockQuote = ''
        continue
      }
      if (blockChar === '"' || blockChar === "'") { blockQuote = blockChar; continue }
      if (blockChar === '(' || blockChar === '[') { blockParentheses += 1; continue }
      if (blockChar === ')' || blockChar === ']') { blockParentheses = Math.max(0, blockParentheses - 1); continue }
      if (blockParentheses) continue
      if (blockChar === '{') depth += 1
      if (blockChar === '}') depth -= 1
    }
    const body = css.slice(index + 1, Math.max(index + 1, end - 1))
    if (selector.startsWith('@')) rules.push(...parseCssRules(body, baseOffset + index + 1))
    else if (selector) rules.push({ selector, declarations: splitDeclarations(body, baseOffset + index + 1) })
    boundary = end
    index = end - 1
  }
  return rules
}

function styleBlocks(path, content) {
  if (extname(path) === '.css') return [{ source: content, offset: 0 }]
  if (extname(path) !== '.vue') return []
  const blocks = []
  for (const match of content.matchAll(/<style\b[^>]*>/gi)) {
    const start = (match.index ?? 0) + match[0].length
    const end = content.indexOf('</style>', start)
    if (end >= 0) blocks.push({ source: content.slice(start, end), offset: start })
  }
  return blocks
}

function auditDeclaration(path, content, selector, declaration, authority) {
  const { property, value, offset } = declaration
  const line = lineAt(content, offset)
  const usesToken = tokenized(value)
  if (property === 'border-radius' && !usesToken && !allowedRadii.has(value)) add(path, line, 'non-canonical-radius', value)
  if (/^background(?:-|$)/.test(property) && !authority && physical(value) && !usesToken) add(path, line, 'local-material-background', value)
  if (borderProperty(property) && !authority && physical(value) && !usesToken) add(path, line, 'local-material-border', value, property === 'border' || property === 'border-color' ? {} : { detector: 'side-border' })
  if (property === 'box-shadow' && !authority && !usesToken && value !== 'none') add(path, line, 'local-material-shadow', value)
  if (property === 'outline' && !authority && !usesToken && value !== 'none' && !/^0(?:px)?$/i.test(value)) add(path, line, 'local-material-outline', value)
  if ((property === 'backdrop-filter' || (property === 'filter' && /blur\(/.test(value))) && !authority && value !== 'none') add(path, line, 'local-material-blur', value)
  if (!authority && primitiveSelector(selector) && (materialProperties.has(property) || borderProperty(property))) add(path, line, 'primitive-material-override', `${selector} -> ${property}`)
  if (property.startsWith('--') && !property.startsWith('--dc-') && !authority && physical(value)) add(path, line, 'physical-constant-outside-token', `${property}: ${value}`)
}

for (const path of sourceRoots.flatMap(filesIn).filter((file) => ['.css', '.vue', '.ts', '.tsx'].includes(extname(file)))) {
  const content = readFileSync(join(root, path), 'utf8')
  const authority = within(path, materialAuthorityPaths)
  for (const block of styleBlocks(path, content)) {
    for (const rule of parseCssRules(block.source, block.offset)) {
      for (const declaration of rule.declarations) auditDeclaration(path, content, rule.selector, declaration, authority)
    }
  }
  if (!within(path, primitivePaths)) {
    for (const match of content.matchAll(/\bdata-(?:liquid|frost)-[\w-]+/g)) add(path, lineAt(content, match.index ?? 0), 'direct-material-attribute', match[0])
  }
}

const registryPath = join(root, 'src/catalog/registry.ts')
if (existsSync(registryPath)) {
  const registry = readFileSync(registryPath, 'utf8')
  const ids = new Set()
  for (const match of registry.matchAll(/id:\s*'([^']+)'/g)) {
    if (ids.has(match[1])) add(normalize(relative(root, registryPath)), lineAt(registry, match.index ?? 0), 'duplicate-catalog-id', match[1])
    ids.add(match[1])
  }
}

if (json) console.log(JSON.stringify({ errors: findings, strictErrors: findings, baseline: null }))
else if (findings.length) {
  for (const finding of findings) console.error(`[strict] ${finding.path}:${finding.line} ${finding.rule} - ${finding.value}`)
  console.error(`Design-system validation: ${findings.length} strict error(s), no baseline.`)
} else console.log('Design-system validation: 0 strict errors, no baseline.')

if (strict && findings.length) process.exitCode = 1
