# Niposcript

> The law of the ancients.\
> Its wisdom is eternal. Its commandments are absolute.\*\
> Those who follow it shall prosper.\
> Those who defy it shall perish in tech debt.\
> Let no commit go astray.
>
> <sub>\* Unless you document the trade-off.</sub>

Template for web projects: engineering standards, agent instructions, automated checks and a small TanStack Start site.

```sh
corepack enable
pnpm install
pnpm dev
```

You need the Node.js version in `.node-version`. Build settings are explained in `.env.example`.

[AGENTS.md](AGENTS.md) lists the commands, the code structure and the rules. It is written for people and AI agents.

## Review and improve

- **Read:** the [documentation site](https://hanifstudio.github.io/niposcript/) shows these Markdown files with a menu, search and diagrams. Each merge to `main` updates it.
- **Report:** open an [issue](https://github.com/hanifstudio/niposcript/issues) for anything wrong, missing or unclear, also when you notice it in a project that uses the template. Say what happened, where, and what would have prevented it. Issues are public, so leave out client names and private details.
- **Fix:** the pull request that solves an issue says `Fixes #number`, which closes the issue on merge.

## Start a project

1. Create the repository from this template:

   ```sh
   gh repo create OWNER/NAME --private --template hanifstudio/niposcript --clone
   ```

2. Set the name in `package.json`, and the name and language in `src/shared/config/site.ts`.
3. In [AGENTS.md](AGENTS.md), replace the introduction and the interface language in rule 6.
4. Fill in the [project notes](docs/project/README.md).
5. Read the [decision records](docs/decisions/README.md). If a decision does not fit the project, write a new record that replaces it.
6. Replace `src/features/welcome` with your first feature, and update `tests/e2e/home.spec.ts`.
7. Replace `public/favicon.svg` and the values at the top of `src/styles/app.css`.
8. Replace this README with one for the project. Delete `_config.yml` and `.github/workflows/docs-site.yml`, which build the documentation site of the template.
9. In the GitHub settings, turn on Dependabot alerts. If your GitHub plan allows it, require the CI check before a merge. A template does not copy settings.

For a different framework, keep `docs/standards`, `AGENTS.md`, `CLAUDE.md` and `tests/docs.test.ts`. Replace the code, the configuration and `docs/stack`, and update the commands and code locations in `AGENTS.md`.

To get later improvements of the standards, see [Engineering standards](docs/standards/README.md).
