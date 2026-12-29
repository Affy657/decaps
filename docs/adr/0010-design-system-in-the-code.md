# 0010 A design system in the code, without Storybook

- Status: Accepted
- Date: 2026-12-24

## Context

The "Foam and caps" art direction is approved on 96 screens. Without checked rules, the screens will drift one by one.

## Decision

Three levels: the **tokens** (`tokens.css`), the **components** (`shared/components`), then the screens, which assemble components.

- **The mockup** is the reference for a screen not built yet. Since [0069](0069-adrien-chooses-each-screen.md), it is the version that Adrien chose. **The code** is the reference as soon as a component exists.
- **The `/design` page** shows every component: all its states, in light and dark, with a long text, in both languages.
- **`docs/design-system.md`** says when to use each component, its variants and what it guarantees for accessibility. It changes in the same commit as the component.

What the verification refuses:

- a hard-coded value in a style sheet;
- a shared component that a screen uses and that is missing from `/design` or from `docs/design-system.md`;
- too weak a contrast between a text and its background, in light or dark, measured on the pixels because `axe` skips the gradients and the photos;
- a difference from the reference screenshots of `/design`, taken in a Docker image so that they are identical everywhere.

## Alternatives ruled out

- **Storybook**: a second tool to build and keep up to date, for what `/design` already does.
- **A component library**: the art direction is too particular, and the browser already provides modal windows.
- **Keeping the mockup up to date after the code**: two truths, so one of them false.

## Consequences

- A reference screenshot is updated by hand when the change is intended.
- `ART-DIRECTION.md` keeps the intent, `design-system.md` describes what exists.
