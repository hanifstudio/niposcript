/**
 * Prepares the static build for the web server:
 * 1. adds a Content-Security-Policy to every page,
 * 2. fails when a page loads more JavaScript than the budget allows,
 * 3. writes compressed copies, so the server never spends CPU on compression.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import { addContentSecurityPolicy, scriptPaths } from './html.ts'

const outputDir = 'dist/client'
// The framework takes about 112 KB of this. Raise the limit only with a decision record.
const maxScriptKilobytes = 125
const compressible = /\.(html|js|css|svg|json|txt|xml)$/

const files = readdirSync(outputDir, { recursive: true, encoding: 'utf8' })

for (const file of files.filter((name) => name.endsWith('.html'))) {
  const path = join(outputDir, file)
  const html = readFileSync(path, 'utf8')

  const kilobytes = scriptPaths(html)
    .map((script) => gzipSync(readFileSync(join(outputDir, script))).length / 1024)
    .reduce((total, size) => total + size, 0)
  console.log(`${file}: ${kilobytes.toFixed(1)} KB of JavaScript (limit ${maxScriptKilobytes} KB)`)
  if (kilobytes > maxScriptKilobytes) throw new Error(`${file} exceeds the JavaScript budget`)

  writeFileSync(path, addContentSecurityPolicy(html))
}

for (const file of files.filter((name) => compressible.test(name))) {
  const path = join(outputDir, file)
  const content = readFileSync(path)
  writeFileSync(`${path}.br`, brotliCompressSync(content))
  writeFileSync(`${path}.gz`, gzipSync(content))
}
