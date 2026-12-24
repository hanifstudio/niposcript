export const site = {
  name: 'Niposcript',
  /** Language of the interface text, as a BCP 47 tag. */
  language: 'en',
} as const

const configuredUrl = import.meta.env.VITE_SITE_URL

/** Search engines may index the site only after its content is confirmed. */
export const isIndexable = import.meta.env.VITE_SITE_INDEXABLE === 'true'

if (isIndexable && !configuredUrl) throw new Error('Set VITE_SITE_URL before allowing search engines to index the site')

/** Canonical and social links need absolute URLs. */
export const siteUrl = configuredUrl ?? 'http://localhost:4173'
