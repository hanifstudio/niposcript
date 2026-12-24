# Agent instructions

Starter for web projects. TanStack Start builds it to static HTML. There is no server code, database or login yet.

These instructions apply to people and AI agents equally.

## Commands

| Command         | Use it to                                                      |
| --------------- | -------------------------------------------------------------- |
| `pnpm install`  | Install dependencies                                           |
| `pnpm dev`      | Start the development server                                   |
| `pnpm fix`      | Format the code and apply safe lint fixes                      |
| `pnpm check`    | Lint, check types, run unit tests, find unused code            |
| `pnpm build`    | Create the production build in `dist/client`                   |
| `pnpm test:e2e` | Test the production build in a browser. Run `pnpm build` first |

## Where code goes

| Path           | Contains                                                               | May import         |
| -------------- | ---------------------------------------------------------------------- | ------------------ |
| `src/routes`   | One file per URL: metadata and the list of sections                    | features, shared   |
| `src/features` | One folder per business capability, with its UI, data, logic and tests | shared             |
| `src/shared`   | Code that two or more features use, and site settings                  | shared             |
| `tools`        | Scripts that run during build and CI                                   | nothing from `src` |

Features never import each other. A route combines them and passes data between them. `tests/architecture.test.ts` enforces this.

## Rules

1. Read the nearest existing example before you write new code, and follow its pattern.
2. Change only what the task needs. Report other problems instead of fixing them silently.
3. Do not add a dependency, service or architectural layer without a decision record. See [decisions](docs/standards/decisions.md).
4. Do not weaken a type, test, lint rule or budget to make a check pass. Fix the cause.
5. Never invent facts about the business, such as clients, testimonials, prices or promises. See [the project notes](docs/project/README.md).
6. Interface text, code, comments and documentation are English.
7. Do not edit `src/routeTree.gen.ts`. The build generates it.
8. Do not write `style` attributes. The security policy blocks them. Use Tailwind classes.
9. Verify claims about a library in its official documentation or its installed types, not from memory.

## A change is done when

- `pnpm check`, `pnpm build` and `pnpm test:e2e` pass.
- You looked at visual changes at 390 px and 1440 px wide.
- New behavior that could break has a test.
- Documentation that the change made wrong is corrected in the same change.

State what you could not verify.

## Read before you work on

| Task                                                                         | Document                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------ |
| Adding a dependency, abstraction or service                                  | [Decisions](docs/standards/decisions.md)         |
| Adding, changing or removing a feature                                       | [Architecture](docs/standards/architecture.md)   |
| Naming, types, validation, errors, comments                                  | [Code](docs/standards/code.md)                   |
| Databases, files, APIs, lists, rendering, caching, webhooks, jobs, real-time | [Data](docs/standards/data.md)                   |
| Forms, login, secrets, permissions, headers                                  | [Security](docs/standards/security.md)           |
| Tests, interface states, performance, accessibility, Git, CI                 | [Quality](docs/standards/quality.md)             |
| Deployment, monitoring, scaling                                              | [Operations](docs/standards/operations.md)       |
| Any document                                                                 | [Documentation](docs/standards/documentation.md) |
| Routes, server functions, prerendering                                       | [TanStack Start](docs/stack/tanstack-start.md)   |
| Text, brand rules, launch blockers                                           | [Project notes](docs/project/README.md)          |
| Why something is the way it is                                               | [Decision records](docs/decisions/README.md)     |
