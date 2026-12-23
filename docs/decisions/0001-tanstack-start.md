# 0001: TanStack Start

Status: accepted. Date: 2026-12-24.

## Context

New projects range from one landing page to applications with accounts and data. Learning and maintaining one framework for all of them costs less than one per type. Requirements: fast pages, content visible to search engines, low server load, strong types and few dependencies.

## Decision

Use TanStack Start with React and TypeScript, and prerender every page to static HTML.

One framework then covers content pages, login and interactive applications, with types from the URL to the server call.

## Rejected options

- **Astro:** ships no JavaScript by default, so it is the better choice for a site that stays a set of content pages. An application with accounts, filters and shared state needs an interactive framework on top of it.
- **React Router:** similar size and features. It does not type search parameters, which lists with filters depend on.
- **React without server rendering:** the HTML is empty until JavaScript runs, which harms search results and loading time.

## Consequences

- Every page loads about 110 KB of compressed framework JavaScript, even without interaction. The content is visible before it loads. CI fails above 125 KB.
- Version 1.0 was released [in October 2026](https://tanstack.com/blog/tanstack-start-1-0). Expect more frequent changes than in older frameworks.
- Business logic stays in plain functions without framework imports, so it can move to another framework.

## Reconsider when

The project will stay a set of content pages without accounts, or measured loading time on phones misses the targets in [Quality](../standards/quality.md).
