# 0095 An optional photo of the back of an unknown beer

- Status: Accepted, completes [0052](0052-one-good-photo-checked-on-the-phone.md) and changes one proof of [0065](0065-claude-repairs-the-catalog-alone.md)
- Date: 2026-12-31

## Context

Checking a new beer often stops on what the front does not say: the digits of the barcode, the strength, the brewery. They are printed on the back, and the web does not always know the beer. Two beers of a supermarket waited for that reason alone. Adrien asked for an optional photo of the back, for the unknown beers only, and chose its screen among three.

[0052](0052-one-good-photo-checked-on-the-phone.md) keeps one photo, because a second one brings nothing to the cut-out. This one is not cut out: it is read.

## Decision

- **The camera asks for the back right after the front**, without closing. "Skip" is as large as a button of the camera, and nothing asks again. The form then shows both photos.
- **Only for an unknown code that may be a beer.** The barcode of a maker of energy drinks skips the step, and a member who says that it is not a beer sends the front alone.
- **The frame is the one of a label, not of a can**, so that the member comes close to the small print. Only what is around the frame is sent, in the full detail of the camera, unlike the front. The phone checks the sharpness and not the light, which changes nothing to a text.
- **It serves the check, then it is erased.** The admin and Claude see it while the addition waits. No page shows it, not even to its author. The night that follows the answer erases it.
- **It can prove the barcode.** The rule of 0065 stays for the front. A photo of the back proves the barcode when its printed digits can be read there, are the ones of the addition, and the same photo names this very beer.

## Alternatives ruled out

- **An empty frame in the form**: the member has put the beer down, and has to pick it up again.
- **Asking once the beer is added**: nothing slows the addition, but the beer is often already put away.
- **Reading the barcode of the photo by code**: the digits on the picture are enough, and an EAN code that was misread by the camera could be misread again.
- **Keeping it after the check**: the front stays because a photo can be redone from it. Nothing is redone from the back.

## Consequences

- An addition can weigh twice as much, 4 MB at most, so its route has a limit of its own.
- For the beer of a supermarket, the address on the back is often the one of the shop. Only what the can says about who brewed it names a brewery.
- The version before does not know the column, and ignores it. If the site goes back to it, the photos of the back stay in the storage until the next version erases them.
- Nobody tried the frame on a real label yet: the photos of the first members say whether the small print can be read.
