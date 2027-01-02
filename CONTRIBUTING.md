# Contributing

Thanks for your interest in contributing to **ogimg**.

By participating in this project, you agree to follow our Code of Conduct:
see `CODE_OF_CONDUCT.md`.

## Ways to contribute

- Report bugs and request features via GitHub issues
- Improve documentation
- Submit code changes via pull requests

## Development setup

### Prerequisites

- Node.js 24, the version CI uses
- npm (this repo includes `package-lock.json`)

### Install

```bash
npm ci
```

### Run locally

```bash
npm run dev
```

Then open `http://localhost:3000`. [DEVELOPMENT.md](DEVELOPMENT.md) shows where
everything is and how to add templates, wallpapers, fonts and more.

## Quality checks

A commit hook (husky and lint-staged) runs Biome on the files you are committing.
It fixes what it can and stops the commit on errors. `npm ci` sets it up.

CI runs Biome, TypeScript, the tests, and the Next.js production build. Before opening a
pull request, run the same checks locally.

```bash
npm run lint
npm run typecheck
npm test
npm run build

# lint + auto-fix
npm run lint:fix

# format
npm run format
```

## Submitting a pull request

- Open feature and fix PRs against `staging`.
- Pick one type label from `feature`, `fix`, `refactor`, `docs`, or `chore`.
- GitHub applies the `landing`, `editor`, `branding`, and `ci` labels based on
  changed files.
- Keep PRs focused and reasonably sized
- Describe the problem and the approach
- Include screenshots/screen recordings for UI changes when possible
- Mention any follow-ups or known limitations

### Suggested PR checklist

- [ ] Lint, typecheck, and build pass
- [ ] I verified the change locally with `npm run dev`
- [ ] I updated docs/README if behavior changed

## Promoting staging to main

When staging is ready to release, open a
[promotion PR](https://github.com/ogimg/ogimg/compare/main...staging?expand=1).
The PR Labeler gives new promotion PRs the title **Release: Staging → Production**
and applies the `release` label. CI checks that the PR comes from this
repository's `staging` branch. Once all required checks pass, use **Create a merge
commit** so Git retains the shared history for the next promotion.

## Reporting bugs

When opening an issue, please include:

- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Your environment (OS, browser, Node.js version)

## License

By contributing, you agree that your contributions will be licensed under the
Apache License 2.0 (see `LICENSE`).
