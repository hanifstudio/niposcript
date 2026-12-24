# 0005: Documentation site on GitHub Pages

Status: accepted. Date: 2026-12-24.

## Context

People review the standards more easily with a menu, search and diagrams than in the file list on GitHub. Maintaining a second copy of the text is not acceptable.

## Decision

`.github/workflows/docs-site.yml` builds the site from the Markdown files with GitHub's own Jekyll action and the Just the Docs theme. `_config.yml` holds the settings. Nothing is added to `package.json`, and only the template repository publishes.

Diagrams are Mermaid text in the Markdown files. GitHub shows them too.

## Rejected options

- **VitePress:** version 2 is still an alpha, Mermaid needs a third-party plugin, and every project from this template would inherit the packages.
- **Material for MkDocs:** in maintenance mode. Its successor Zensical is at version 0.1.
- **Only GitHub's file view:** no menu or search for the documentation alone. It stays available as the fallback.

## Consequences

- The site is public, like the repository.
- The browser loads Mermaid from the jsDelivr CDN.
- `_config.yml` pins the theme and Mermaid versions. Dependabot does not update them.
- A new folder under `docs` needs an entry in `_config.yml` for its place in the menu.

## Reconsider when

GitHub stops maintaining the Jekyll action, or the site needs something the theme cannot do.
