# 0003: Dependencies and tools

Status: accepted. Date: 2026-12-24.

## Decision

Runtime, sent to the browser:

| Package                                           | Why it is needed                                  |
| ------------------------------------------------- | ------------------------------------------------- |
| `@tanstack/react-start`, `@tanstack/react-router` | The framework, see [0001](0001-tanstack-start.md) |
| `react`, `react-dom`                              | Required by the framework                         |

Development and build only:

| Package                                    | Why it is needed                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `vite`, `@vitejs/plugin-react`             | Build tool required by the framework                                                            |
| `typescript`, `@types/*`                   | Type checking. Version 7 is the native compiler                                                 |
| `tailwindcss`, `@tailwindcss/vite`         | Styling next to the markup. Produces one small CSS file                                         |
| `vite-imagetools`                          | Creates AVIF and WebP in several sizes. By hand this would be many files per photo              |
| `@biomejs/biome`                           | One tool for formatting, linting and class order, instead of Prettier, ESLint and their plugins |
| `vitest`                                   | Unit tests with the same module handling as the build                                           |
| `@playwright/test`, `@axe-core/playwright` | Tests in a real browser, including accessibility rules                                          |
| `knip`                                     | Finds unused files, exports and dependencies, so removed features leave nothing behind          |

## Built without a dependency

- **Animations:** CSS and the browser's animation functions.
- **Icons:** copy the few SVG paths you use into one component.
- **Fonts:** the starter uses system fonts. Host added fonts yourself, so no request goes to another company.
- **Dialogs, form checks and carousels:** native browser features.
- **State:** React state is enough.

## Rules for updates

- `pnpm-workspace.yaml` delays new releases by three days, because a malicious release is often found within days.
- Dependabot proposes updates every week. Merge them when CI passes.

## Reconsider when

A tool stops being maintained, or `pnpm check` takes longer than a minute.
