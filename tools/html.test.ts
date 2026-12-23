import { createHash } from 'node:crypto'
import { expect, test } from 'vitest'
import { addContentSecurityPolicy, scriptPaths } from './html.ts'

test('allows exactly the inline scripts that are on the page', () => {
  const html = addContentSecurityPolicy('<html><head></head><body><script class="x">run()</script></body></html>')
  const hash = createHash('sha256').update('run()').digest('base64')
  expect(html).toContain(`script-src 'self' 'sha256-${hash}'`)
  expect(html).not.toContain('unsafe-inline')
})

test('ignores external scripts and structured data', () => {
  const html = addContentSecurityPolicy(
    '<head><script type="application/ld+json">{}</script><script type="module" src="/a.js"></script></head>',
  )
  expect(html).not.toContain('sha256-')
})

test('refuses a page it cannot protect', () => {
  expect(() => addContentSecurityPolicy('<p>no head</p>')).toThrow('no <head>')
})

test('counts each script file once', () => {
  const html = '<link rel="modulepreload" href="/a.js"><script src="/a.js"></script><script src="/b.js"></script>'
  expect(scriptPaths(html)).toEqual(['/a.js', '/b.js'])
})
