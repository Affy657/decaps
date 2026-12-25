# 0022 Screens that move with the view transitions of React

- Status: Accepted
- Date: 2026-12-25

## Context

Every screen replaced the previous one at once. A beer opened from the collection had no link with the tile that the finger had just touched.

## Decision

**The browser animates the move, and React starts it**, with `<ViewTransition>` and a transition type.

- `app/screenMoves.ts` wraps the router: each change of page becomes a move, `tab`, `forward`, `back`, `rise` or `fall`. `styles/moves.css` says how each one looks.
- **The page carries the name `screen`, set on the element itself.** React cancels the animation of the whole page when it finds no name there.
- **A return waits for the end of the browser event.** React shows at once what changes during `popstate`, without a move.
- **Only a change of page moves.** `useTransitions={false}` keeps the first screen, the filters and the sorting out of it: during a move, the browser ignores the finger.
- **A swipe that the browser animates is left alone**, otherwise the screen would move twice.
- **A photo of a page loads with `loading="lazy"`**, otherwise React holds the new screen until the photo is there.
- A photo that opens a beer shares its name with the one of the page, through `OpenedBeer`. Two elements of one screen never share a name.

## Alternatives ruled out

- **The `viewTransition` option of React Router**: deprecated in favor of the one of React.
- **An animation library**: more to download, for what browsers do by themselves.

## Consequences

- A browser without view transitions changes screen at once, as before.
- The WebKit of the tests on Linux leaves the new image of a named element empty during a move. The look of the photo and of the bar on an iPhone is judged on a real one.
