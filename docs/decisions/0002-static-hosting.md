# 0002: Static hosting with Caddy

Status: proposed. Accept or replace it when the project chooses its server. Date: 2026-12-24.

## Context

The starter shows every visitor the same pages. The expected server is a small VPS, and nobody should have to maintain more on it than necessary.

## Decision

- CI builds the site. The VPS runs only Caddy, which serves the files.
- Each release gets its own folder. A `current` link points to the active one. To go back, change the link.
- Pages use `no-cache`, and hashed files are cached for one year.
- Each page contains its own Content-Security-Policy with the hashes of its inline scripts. The framework writes different inline scripts for each page and build, so one fixed header cannot list them.

`tools/check-server.sh` tests `deploy/Caddyfile` in CI: status codes, compression, caching and security headers.

## Rejected options

- **Node.js on the VPS:** needs a process manager, updates and more memory, and gives static pages no advantage.
- **Nginx:** equally fast, but certificates need a second tool. Reconsider it when we need a server-side page cache, because Caddy has none built in.
- **Docker on the VPS:** useful for several services. For one web server it adds a layer without a benefit.

## Consequences

Content changes need a build and a deployment. This also works with a CMS that starts the build when someone publishes.

## Reconsider when

Content must appear within seconds, a build takes more than about 5 minutes, or a feature needs server code.
