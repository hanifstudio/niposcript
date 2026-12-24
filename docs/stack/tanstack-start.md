# TanStack Start

How we use TanStack Start with React, and which built-in feature to use when the project needs more. Checked against version 1.170 in December 2026.

**In use now:** static prerendering, route metadata, file routes. **Everything under "When you need it" is guidance, not existing code.**

The [official documentation](https://tanstack.com/start/latest/docs/framework/react/overview) is the source for API details. Check it before you use a feature for the first time.

## How the build works

`pnpm build` renders every route to HTML in `dist/client` and then runs `tools/finalize-build.ts`. That script adds the security policy, checks the JavaScript budget and compresses the files. The web server serves `dist/client`. Nothing from `dist/server` runs in production.

The preview uses port 4173. Set `PORT` when another project already uses it, also for `pnpm test:e2e`.

Restart `pnpm preview` after every build. A running preview keeps the old file list and returns 404 for new files.

## Conventions

- A route file contains `head`, `loader` and a component that lists sections. Logic belongs in a feature.
- Import with `#/` across folders and with `./` inside a feature. Include the file extension.
- Set `title`, `description` and `canonical` in the `head` of every public route.
- React renders once at build time and again in the browser. Both results must be identical. Do not read the date, random numbers or `window` while rendering. Use an effect or `useSyncExternalStore`.
- Import photos with a query, for example `photo.jpg?w=480;800&format=avif;webp&as=picture`, and show them with `src/shared/ui/picture.tsx`.
- Define colors, fonts and animations once in `src/styles/app.css`. Use animation classes only behind `motion-safe:`.
- Files named `*.server.ts` can never reach the browser. The build fails if browser code imports them.

## When you need it

### Rendering options

[Data](../standards/data.md#rendering-pages) explains which option to choose. All options except the first need a [running server](#server-code).

| Option               | In Start                                                                                |
| -------------------- | --------------------------------------------------------------------------------------- |
| Static               | Prerendering, the current setup                                                         |
| Cached on the server | `Cache-Control` from the route `headers` option, with a cache in front                  |
| Per request          | The default for a route that is not prerendered. Send `private, no-store` for user data |
| In the browser       | `ssr: false` on the route, or `ssr: 'data-only'` to still load the data on the server   |

See the [selective SSR guide](https://tanstack.com/start/latest/docs/framework/react/guide/selective-ssr).

### Content from a CMS

| Situation                                                   | Use                                                                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Up to a few hundred pages, changes a few times per day      | Load content in the route `loader`, and let the CMS start a build and deployment when someone publishes       |
| Changes must appear within seconds, or builds take too long | Render on the server with a cache, and let the CMS call a server route that removes the changed pages from it |

Start has no built-in page regeneration. Its [ISR guide](https://tanstack.com/start/latest/docs/framework/react/guide/isr) uses `Cache-Control` with a CDN in front of the server. Without a CDN, you need a web server with a cache. Caddy has none built in.

Prerendering discovers pages by following links. A page that no other page links to needs an entry in `pages` in `vite.config.ts`.

### Server code

1. Install a server adapter. The [hosting guide](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) uses Nitro for Node.js. Its Vite plugin is described as under active development, so pin the version.
2. Keep prerendering public pages. Only new dynamic routes need the server.
3. Replace the script hashes with a nonce per request: `ssr.nonce` in `createRouter`, plus the matching header.

### Server functions and routes

- Use `createServerFn` for calls from our own interface, and server routes for webhooks and external callers.
- Every server function is a public endpoint. Give each one a `.validator()` with a [schema](#validation) and a permission check.
- CSRF protection is automatic only while `src` has no `start.ts` file. When you create one, add `createCsrfMiddleware` yourself. Server routes always need it explicitly, except webhooks, which verify a signature instead.
- Read `process.env` inside the handler. Values read at the top of a file can end up in browser code. Only `VITE_` variables may be public.

### Validation

Use Zod 4, see [0004](../decisions/0004-zod.md). Install it with the first input that needs it.

| Where the schema runs                              | Import     | Why                                        |
| -------------------------------------------------- | ---------- | ------------------------------------------ |
| Only on the server: `.validator()`, webhooks       | `zod`      | The build removes it from the browser code |
| In the browser: `validateSearch`, checks in a form | `zod/mini` | Regular Zod exceeds our JavaScript budget  |

- Both have the same features. `zod/mini` uses functions instead of methods: `z.optional(z.string())`. See its [documentation](https://zod.dev/packages/mini).
- `zod/mini` reports only "Invalid input" by default. Write your own message for each rule.
- Pass a schema directly to `validateSearch`. Zod 4 needs no adapter. Use `catch` for the default when a value is invalid.
- Use `safeParse` for expected failures, such as form input. It returns the problems instead of throwing.
- For simple forms, native attributes such as `required` and `type="email"` are enough in the browser. The server still checks everything.

### Login

- Protect data with a function middleware that loads the session and passes it on as `context`. A redirect in `beforeLoad` only improves navigation and does not protect data.
- Use an established library with sessions in your own database. Better Auth is the first candidate to evaluate, because it is self-hosted. Write a decision record.

### Data in the browser

- Route loaders cache and preload data. Start with them.
- Add TanStack Query when screens need shared data between routes, background refresh or optimistic updates.
- Keep filters and page numbers in validated search parameters. Do not add a state library for them. Pass them to the loader with `loaderDeps`, so it runs again when they change.
- After a change, call `router.invalidate()` to load the current route data again.
- Set `pendingComponent`, `errorComponent` and `notFoundComponent` on routes with a loader. Empty and success states belong in the feature.

### Database

- Put queries in `*.server.ts` files inside the feature that owns the data.
- Use SQLite for one server, and PostgreSQL when the conditions in [Data](../standards/data.md) apply.
- Prefer SQL with generated types or a thin query builder over an ORM that hides queries.

### Streaming and real-time

- Return slow, less important data from a loader as a promise, and show it with `Await`. The page appears before that data is ready.
- A server function can return a stream or an async generator. Use this for progress and one-way updates.
- The guides we read do not cover WebSockets. Run them as a separate process if you need them.

### Avoid for now

These parts are marked experimental in the documentation: React Server Components, static server functions, asset URL transformation and the OpenTelemetry integration.

## Upgrades

Read the release notes, upgrade all `@tanstack` packages together, and run every check. The browser tests catch hydration errors and blocked scripts.
