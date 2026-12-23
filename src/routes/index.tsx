import { createFileRoute } from '@tanstack/react-router'
import { PageLayout } from '#/features/site-layout/page-layout.tsx'
import socialImage from '#/features/welcome/images/blocks.png?w=1200&h=630&fit=cover&format=jpg&as=url'
import { Welcome } from '#/features/welcome/welcome.tsx'
import { site, siteUrl } from '#/shared/config/site.ts'

const description = 'A starter for web projects with engineering standards, tests and automated checks.'
const homeUrl = new URL('/', siteUrl).href
const socialImageUrl = new URL(socialImage, siteUrl).href

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: site.name },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: site.name },
      { property: 'og:description', content: description },
      { property: 'og:url', content: homeUrl },
      { property: 'og:image', content: socialImageUrl },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: homeUrl }],
  }),
  component: Home,
})

function Home() {
  return (
    <PageLayout>
      <Welcome />
    </PageLayout>
  )
}
