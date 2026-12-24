# 0015 Code rules checked by the tools

- Status: Accepted
- Date: 2026-12-24

## Context

"Clean code" means nothing until it is written down and checked. The code will mostly be produced with Claude, so reviewed quickly: the tools must refuse what a tired eye lets through.

## Decision

**The principles**

1. **The name states the intent.** No comment, no abbreviation, a word from the app's vocabulary.
2. **A function does one thing**, and a class has a single reason to change.
3. **An impossible state cannot be built.** Domain types rather than `string` and `int`: `Gtin`, `Rating`, `BeerId`, `MemberId`.
4. **A rule is written only once.** However, two pieces of code that look alike by chance stay separate: we factor out at the third time.
5. **Test first**, and on a bug, the test shows the problem before the fix.
6. **We delete**: no dead code, no "just in case" option.

**On the API side**

- An entity protects its rules: we call `collection.Add(...)`, we do not change its fields from outside.
- An expected result is a type ("new beer", "already there"). A refusal is a business error with a stable code. An exception remains a real failure.
- Time goes through `TimeProvider`, and every asynchronous call passes its cancellation on.

**On the front-end side**

- A component displays. The logic lives in a hook or a pure function, tested on its own.
- Server data lives in TanStack Query, nowhere else. No global store.

**What refuses the code**

| Rule | Tool |
|---|---|
| Direction of dependencies | .NET projects, architecture tests, `check:architecture` |
| Warnings, nullability, style | .NET compiler and analyzers, every warning is an error |
| Bugs and complexity | `SonarAnalyzer.CSharp`, type-aware `oxlint` |
| Forgotten promise, `any`, import cycle | type-aware `oxlint` |
| Dead code and useless dependency | Knip |
| Duplicated code | jscpd |
| Tests that test nothing | Stryker on `Domain`, every week |

## Alternatives ruled out

- **Relying on review alone**: it gets tired, and changes its mind.
- **Enabling every possible rule**: too much noise, so exceptions everywhere.
- **100% coverage**: it encourages hollow tests. A floor that rises is enough.

## Consequences

- An exception to a rule is declared in a single place, with its reason.
- A threshold is never lowered to let a change through.
- The details per area go into `.claude/rules`, so that Claude reads them at the right time.
