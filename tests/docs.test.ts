import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, test } from 'vitest'

/** Keeps documentation in step with the repository. Rules: docs/standards/documentation.md */

const documents = [
  'AGENTS.md',
  'README.md',
  ...readdirSync('docs', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md'))
    .map((file) => join('docs', file)),
]
const read = (file: string) => readFileSync(file, 'utf8')
const withoutCodeBlocks = (text: string) => text.replaceAll(/```[\s\S]*?```/g, '')

test.each(documents)('%s links only to files that exist', (file) => {
  const links = [...read(file).matchAll(/\]\((?!https?:|mailto:|#)([^)#]+)/g)].map(([, link = '']) => link)
  expect(links.filter((link) => !existsSync(join(dirname(file), link)))).toEqual([])
})

/** The address that GitHub gives a heading. */
const anchorOf = (heading: string) =>
  heading
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replaceAll(' ', '-')
const anchorsIn = (file: string) =>
  [...withoutCodeBlocks(read(file)).matchAll(/^#+ (.+)$/gm)].map(([, heading = '']) => anchorOf(heading))

test.each(documents)('%s links only to headings that exist', (file) => {
  const links = [...read(file).matchAll(/\]\((?!https?:|mailto:)([^)#]*)#([^)]+)\)/g)]
  const broken = links.filter(([, path, anchor = '']) => {
    const target = path ? join(dirname(file), path) : file
    return target.endsWith('.md') && existsSync(target) && !anchorsIn(target).includes(anchor)
  })
  expect(broken.map(([link]) => link)).toEqual([])
})

test.each(documents)('%s names only paths and commands that exist', (file) => {
  const code = [...withoutCodeBlocks(read(file)).matchAll(/`([^`\n]+)`/g)].map(([, text = '']) => text)
  const paths = code.filter((text) => /^(src|docs|tests|tools|deploy|public|\.github)\/[\w./-]+$/.test(text))
  const scripts = Object.keys(JSON.parse(read('package.json')).scripts)
  const commands = code.flatMap((text) => text.match(/^pnpm ([\w:]+)$/)?.[1] ?? [])
  expect(paths.filter((path) => !existsSync(path))).toEqual([])
  expect(commands.filter((command) => !['install', ...scripts].includes(command))).toEqual([])
})

test('the reusable standards name no framework', () => {
  const portable = documents.filter((file) => file.startsWith('docs/standards/'))
  const specific = /\b(tanstack|react|tailwind|vite|caddy)\b/i
  expect(portable.length).toBeGreaterThan(0)
  expect(portable.filter((file) => specific.test(read(file)))).toEqual([])
})

test('agent instructions stay short enough to load in every session', () => {
  expect(read('AGENTS.md').split('\n').length).toBeLessThanOrEqual(120)
})
