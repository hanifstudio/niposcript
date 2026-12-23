import { createFileRoute } from '@tanstack/react-router'
import { NotFound } from '#/features/site-layout/not-found.tsx'

/** Built as 404.html, which the web server sends for every unknown address. */
export const Route = createFileRoute('/404')({
  head: () => ({ meta: [{ title: 'Page not found' }, { name: 'robots', content: 'noindex' }] }),
  component: NotFound,
})
