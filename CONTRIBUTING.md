# Contributing

Thanks for your interest! AI Usage Monitor is MIT-licensed and welcomes
contributions.

## Ground rules

- **Honesty over coverage.** Never fabricate quota, selectors, APIs, or capability
  levels. If a read isn't verified, mark it `experimental`/`manual_only`.
- **Privacy first.** Never read chat content, prompts, responses, files, cookies,
  or tokens. Don't add a general fetch/XHR listener. Don't add analytics or a
  backend.
- **Least privilege.** No new permission without justification in
  `docs/PERMISSIONS.md`, the narrowest scope, and privacy-policy/disclosure
  updates.

## Dev setup

```bash
npm ci
npm run icons
npm run build
```

Before opening a PR:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e   # requires a build first
```

## Adding / fixing a platform adapter

- Structure: `src/platforms/<id>/{adapter,selectors,parser,theme,capabilities}.ts`
  (basic entries may use `makeBasicDescriptor`).
- Selectors must be multi-candidate and semantic-first; parsing must fail soft.
- Add a de-identified fixture in `tests/fixtures/` and a parser test.
- Register the platform in `src/platforms/index.ts`.

## Code style

- TypeScript strict mode, English identifiers/comments/commits.
- UI strings go through the i18n catalogs (`src/shared/i18n/`); every key must be
  present in both `en` and `zh_CN` (enforced by a test).
- Run Prettier (`npm run format`).

## Commit messages

- English, imperative mood, focused changes.

## Reporting security issues

See [SECURITY.md](./SECURITY.md).
