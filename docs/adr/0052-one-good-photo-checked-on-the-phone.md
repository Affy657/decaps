# 0052 One good photo, guided and checked on the phone

- Status: Accepted, completed by [0096](0096-an-optional-photo-of-the-back.md) for the back of an unknown beer
- Date: 2026-12-29

## Context

On the evening of 2026-12-28, Adrien photographed 15 beers with the app. The screen did not say what to do nor how much of the beer to show, and several photos could not be cut out cleanly. Adrien would rather have no photo than one that is badly cut out.

What the 15 photos show:

- The beer is held in the hand on all of them, and fills 46 to 68% of the height. Half of them give fewer pixels than the catalog photo needs.
- Four of the five glass bottles have a bottom that melts into a dark background.
- One was taken under a violet light, two are soft, and two have their logo turned away.

He also asked whether several photos, from several angles, would help.

## Decision

- **One photo.** A second one would have the same light, the same blur and the same dark background. Only the two turned logos would gain from it, and the advice "logo facing you" settles them in the first photo.
- **The screen shows the shape to fill**, a can or a bottle, at the largest size the phone allows. It asks to put the beer down, in the light, logo facing, without fingers.
- **The whole picture is sent**, without cropping it around the shape. On the 15 photos, a crop made the cut-out swallow a good part of the hand on four or five of them, where the whole picture did not.
- **The shutter takes five pictures and keeps the sharpest.** That is the one with the most fine detail.
- **The phone checks the light before the photo**, and the sharpness after it. A doubtful photo is shown with its problem, and taking it again is the main button.
- **The member can keep it anyway.** The checks can be wrong, and the admin still decides what enters the catalog.
- **Nothing is sent for these checks.** They read the colors of the picture on the phone, without a model.

## Alternatives ruled out

- **Two or three angles**: more work for the member, on every beer, for two photos out of 15.
- **Refusing a doubtful photo**: a wrong refusal would block the addition, which needs a photo.
- **Detecting the hand or cutting the beer out on the phone**: a model of tens of megabytes to download.

## Consequences

- The thresholds come from the same 15 photos that they were tried on. The next batch says whether they hold.
- A dark background is only a problem for a bottle: a can stands out from it. A bottle photographed in the shape of a can is therefore not warned about.
- Only a blue or violet light is recognized. A red or green one is not: the warm light of a bar and the colors of a table look too much like it.
- A photo picked from the files, when the camera does not work, is not checked.
- The second angle was judged from the causes of the failures. No pair of photos of the same beer was there to compare.
