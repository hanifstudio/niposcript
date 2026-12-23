import { site } from '#/shared/config/site.ts'
import { Picture } from '#/shared/ui/picture.tsx'
import blocks from './images/blocks.png?w=480;960;1440&format=avif;webp;jpg&as=picture'

/** Placeholder. Replace this feature with the first one of your project. */
export function Welcome() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-16 md:min-h-dvh md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-semibold md:text-5xl">{site.name}</h1>
        <p className="text-muted mt-4 text-lg">
          The starter works. Follow the steps in the README, then replace this page with your first feature.
        </p>
      </div>
      <Picture
        source={blocks}
        alt=""
        sizes="(min-width: 1024px) 472px, (min-width: 768px) 50vw, 100vw"
        priority
        className="h-auto w-full rounded-xl"
      />
    </section>
  )
}
