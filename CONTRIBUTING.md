# Contributing

Décaps' is a small personal project, but a bug report or an idea is welcome.

- **A bug or an idea**: [open an issue](https://github.com/Affy657/decaps/issues/new/choose), in English or in French.
- **A security flaw**: never in an issue, see [SECURITY.md](SECURITY.md).
- **Code**: open an issue first, so that we agree on the change before you spend time on it.

## Before you write code

1. Start the app with `pnpm dev`, see the [README](README.md#getting-started).
2. Read [AGENTS.md](AGENTS.md), the single source of the rules, for people as for coding agents. The ones that surprise most:
   - the test comes first, and you see it fail;
   - no comments, the names carry the intent;
   - everything is in English, except the text that the app displays in French;
   - a coverage threshold is never lowered.
3. Read the file of the area that you touch, in [.claude/rules](.claude/rules).

## Before you open a pull request

- One subject per pull request, on a branch that starts from `next` and targets `next`.
- Run `pnpm run verify:quick`, then the groups that your change touches, such as `pnpm run verify web`.
- Sign your commits, and write them as [Conventional Commits](https://www.conventionalcommits.org).
- Add a file in [changes](changes/README.md) when a member can see the difference.
- Only use invented beers in the tests and in the screenshots, never the name or the logo of a real one.
