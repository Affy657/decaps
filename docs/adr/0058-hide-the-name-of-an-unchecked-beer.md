# 0058 The name of a beer stays hidden from the others until it is checked

- Status: Accepted
- Date: 2026-12-29

## Context

A member who scans an unknown code types the name of the beer. That name showed at once to everyone who follows them, before the admin had read it. Between friends it is harmless. Once the app opens to the public, anyone could make anything show on the phone of someone else.

## Decision

Until the admin has checked it, the others see "Bière en vérification" in place of the name of an added beer. Adrien chose it on 2026-12-29, for the beta already.

- **What the page tells is hidden with the name**: the brand, the variant, the style, the strength, the photos, the brewery and the story. The color stays, since it only comes from the admin and draws the beer.
- **Three members see the whole beer**: the one who added it, whoever has or had it in their collection, and whoever scans its code, because they hold the beer in their hand.
- **It holds everywhere a member reads the beers of someone else**: the activity, the collection and the favorites of a member, the page of a beer, the beers sent and the wish list. The search leaves the beer out, because a line without a name helps nobody choose, and a code cannot be put on the beer either, since having it would show its name.
- **Everything keeps counting.** The beer is in the totals, the levels and the leaderboard from the first day, and friends can raise a glass to it.
- **The API sends no name**, and the front says the sentence in the language of the member, see [0009](0009-several-languages-from-the-start.md). `SeenBeer` holds the whole beer only when the reader may see it, and the responses read from it.

## Alternatives ruled out

- **Hiding the beer everywhere**: it would come into the activity days later, at its real date, so too low to be seen, and the count of a profile would not match its list.
- **Showing the name to those who follow the member**: anyone can follow anyone without asking, so it protects nobody.

## Consequences

- During the beta, friends wait for the admin to read the name of a beer that one of them discovered.
- Two members can add the same beer the same evening, each with their code, since the search no longer offers the first one. The queue already puts beers that look alike next to each other, to merge them.
- A member who scans the beer without adding it reads its name on the scan, then no longer on its page. Nothing keeps who scanned what, see [0051](0051-count-what-gets-used-without-names.md).
- The admin sees the same thing as the others in the activity. The name is in their queue.
- Every new response that shows the beer of someone else goes through `SeenBeer`, and `UncheckedBeerTests` gets its case.
