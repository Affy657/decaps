# 0001 A PWA rather than a native app

- Status: Accepted
- Date: 2026-11-05, completed on 2026-12-24

## Context

The app has to work on Android and iPhone, without an app store, with a single person to develop it. Scanning is validated on Android. No iPhone is available before the end of development.

## Decision

A React PWA, installable on the home screen. **We assume that the iPhone works, and we try it before the beta.**

What allows us to assume it:

- The camera has worked in an app installed on iPhone since iOS 13.4 ([WebKit 185448](https://bugs.webkit.org/show_bug.cgi?id=185448), fixed).
- The reader planned for the iPhone, ZXing, was tried on 2026-12-24 on 147 beer photos from Open Food Facts, most of them taken with a phone. 24 show a whole barcode: it reads 17 of them on the first attempt, 20 when tilting the image by 8 degrees, and no wrong code came out.

Three safety nets, in order:

1. the live camera, with attempts on the tilted image, in place;
2. **a photo of the code**, taken with the phone's camera app, then read by the same engine: the engine is ready, its screen comes with stage 4;
3. the code typed by hand.

## Alternatives ruled out

- **Native app** (React Native, .NET MAUI, Flutter): better on iPhone, but it means going through the app stores, a paid Apple account, and redoing the front end.
- **Capacitor right now**: it is the way out if the iPhone blocks. It wraps the same React code in a real app, so there is no hurry.

## Consequences

- **ZXing did not read video on the OnePlus 13R on 2026-11-04.** The photo trial says that the engine can read, not that video is solved. Adrien can check it on his Android phone, by forcing this engine.
- In an installed app, the iPhone asks for camera access again every time it opens ([WebKit 327237](https://bugs.webkit.org/show_bug.cgi?id=327237), opened on 2026-10-12).
- Changing address has long cut off this permission ([WebKit 215884](https://bugs.webkit.org/show_bug.cgi?id=215884)). The scan screen therefore keeps the same address and the same camera from one beer to the next.
- **The attempts were chosen by measure**, on 270 synthetic pictures of invented codes, tilted by 0 to 40 degrees, blurred, short or wrapped around a can: about 155 read in six frames, against 80 before, and no wrong code. A tilted attempt on the camera picture at its real size reads more than a straight one on an enlarged picture, for less time.
- **ZXing does not look for UPC-E**, the short code of some American cans. For about one EAN-13 in ten, the left half alone reads as a valid UPC-E, which would give the code of another product. On iPhone, these cans go through the code typed by hand.
- A second free engine, ZBar, reads one more code on these photos and misses four. We only add it if ZXing is not enough.
