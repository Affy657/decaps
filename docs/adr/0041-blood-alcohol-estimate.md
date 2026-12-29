# 0041 The blood alcohol estimate stays on the phone and never clears anyone to drive

- Status: Accepted
- Date: 2026-12-28

## Context

Adrien asked for an estimate of the blood alcohol level in the tools (ticket 69). The weight and the drinks of a person say something about their health. A figure that looks exact, or low, can make someone take the wheel.

## Decision

**The app gives a range, worked out on the phone, and never says that someone can drive.**

- **Two averages, one range.** The grams of alcohol are divided by the weight and by the liters of water per kilo, 0.5 for a woman and 0.6 for a man according to the Inserm. Then 0.10 to 0.15 g/L goes away each hour, according to the Sécurité routière. The low end takes the most favorable pair, the high end the least favorable. The app asks for the weight, and not for the sex, because the range covers both.
- **Nothing sounds safe.** The high end is rounded up and never reaches zero. The warning is always there, whatever the estimate. No color, no legal limit and no countdown sits next to it.
- **The method is one touch away.** The formula, its sources and what the phone keeps open from the information button, so that the page itself only holds the figure and the warning.
- **Nothing to beat.** Above 3 g/L the app stops counting and shows how to call for help.
- **Nothing leaves the phone.** The weight and the drinks are kept there, a drink goes away the first time the app opens after two days, and signing out erases everything. The privacy page says so. The last five beers chosen in a calculator stay too, without a date or a count, until the member erases them or signs out: they save typing, and cannot tell when or how much someone drank. The last twenty prices compared follow the same rule.

## Alternatives ruled out

- **One figure**: it promises a precision that no formula has.
- **The official 0.20 to 0.25 g/L for each unit, without a weight**: simpler, but too low for a light person.
- **The time when the level is back under the limit**: it is the answer that someone wants before driving, and the one that the app cannot give.

## Consequences

- Changing phones loses the drinks and the weight.
- The averages live in `features/tools/bloodAlcohol.ts`, and their sources in `alcoholFacts.ts`. A new figure is read in its source first.
