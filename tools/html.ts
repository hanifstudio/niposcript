import { createHash } from 'node:crypto'

const inlineScript = /<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g

/**
 * The framework writes inline scripts whose content changes per page and per build. Listing their
 * hashes lets them run while every injected script stays blocked.
 */
export function addContentSecurityPolicy(html: string): string {
  const hashes = [...html.matchAll(inlineScript)].map(
    ([, code = '']) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
  )
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`.trim(),
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ')
  const page = html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${policy}">`)
  if (page === html) throw new Error('The page has no <head>, so the policy cannot be added')
  return page
}

/** Every script file the page loads on start, including preloaded modules. */
export function scriptPaths(html: string): string[] {
  const paths = [...html.matchAll(/(?:src|href)="(\/[^"]+\.js)"/g)].map(([, path = '']) => path)
  return [...new Set(paths)]
}
