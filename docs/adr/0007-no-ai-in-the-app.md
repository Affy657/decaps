# 0007 No AI in the app

- Status: Accepted
- Date: 2026-12-24

## Context

Claude Haiku recognizes labels well: 136 right answers out of 141. But we check every new entry anyway.

## Decision

Faced with an unknown beer, the member provides a photo, a name and a format. The rest is completed in our sessions with Claude.

## Alternatives ruled out

- **Reading the label in the app**: a key, a bill, a quota and four more screens, to avoid typing a name.

## Consequences

- The member types a little more. The app suggests known beers while they write.
- The trial stays in `tools/VisionTest` if typing becomes tedious. It reads a folder given as an argument, with our own entries and photos.
