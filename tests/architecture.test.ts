import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, test } from 'vitest'

/** Enforces the import rules in docs/standards/architecture.md. */

const importPath = /(?:from|import)\s*\(?\s*['"]((?:#\/|\.{1,2}\/)[^'"?]+)/g

type Import = { from: string; to: string }

/** Every import between files of the project, with paths from the project root. */
const imports: Import[] = ['src', 'tools']
  .filter((folder) => existsSync(folder))
  .flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.tsx?$/.test(file) && !file.endsWith('.gen.ts'))
      .map((file) => join(folder, file)),
  )
  .flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(importPath)].map(([, path = '']) => ({
      from: file,
      to: path.startsWith('#/') ? join('src', path.slice(2)) : join(dirname(file), path),
    })),
  )

const folderOf = (path: string) => path.split('/')[0]
const layerOf = (path: string) => (folderOf(path) === 'src' ? path.split('/')[1] : undefined)
const featureOf = (path: string) => (layerOf(path) === 'features' ? path.split('/')[2] : undefined)
const describe = ({ from, to }: Import) => `${from} imports ${to}`

test('finds imports to check', () => {
  expect(imports.length).toBeGreaterThan(0)
})

test('shared code does not depend on features or routes', () => {
  const violations = imports.filter(
    ({ from, to }) => layerOf(from) === 'shared' && ['features', 'routes'].includes(layerOf(to) ?? ''),
  )
  expect(violations.map(describe)).toEqual([])
})

test('features do not depend on routes or on other features', () => {
  const violations = imports.filter(({ from, to }) => {
    const feature = featureOf(from)
    if (!feature) return false
    return layerOf(to) === 'routes' || (layerOf(to) === 'features' && featureOf(to) !== feature)
  })
  expect(violations.map(describe)).toEqual([])
})

test('source code and tools do not depend on each other', () => {
  const violations = imports.filter(({ from, to }) => folderOf(from) !== folderOf(to))
  expect(violations.map(describe)).toEqual([])
})
