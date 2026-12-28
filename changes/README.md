# Changes waiting for a version

A pull request that changes something visible adds one file here for each change. `pnpm run release` gathers them into `CHANGELOG.md` and the news of the app, then deletes them. Two pull requests never write in the same file, so one merge does not hold back the others, see [0033](../docs/adr/0033-merge-in-parallel.md).

The name says what changes, in lowercase words: `raise-a-glass.json`.

```json
{
  "kind": "added",
  "changelog": "**Raise a glass to a friend's new beer**: a button under each beer of the activity.",
  "news": {
    "fr": "Trinque à la découverte d’un ami dans l’actualité.",
    "en": "Raise a glass to a friend’s new beer in the activity."
  }
}
```

- `kind` is `added`, `changed`, `fixed` or `removed`. An `added` change raises the minor number of the version.
- `changelog` is one line of Markdown, in English, without jargon.
- `news` is what the members read under "What's new". Leave it out when they notice nothing, such as a change of the admin. A version where no change has news does not appear there.

`pnpm run test:scripts` checks these files.
