# 0072 Notifications stay in the app for 30 days

- Status: Accepted
- Date: 2026-12-30

## Context

A notification only lived on the phone. Once swept away, or when the member never turned them on, nothing told them who followed them or tried their beer. Adrien asked for a place in the app that shows the notifications received, and chose the bell among three versions, see [0069](0069-adrien-chooses-each-screen.md).

## Decision

1. **The server keeps each notification** in `received_notifications` when it sends it, even to a member without a phone to notify. The gesture that comes again within a day adds none, since it sends none.
2. **It keeps facts, not a sentence**: the kind, the sender, the beer and the date. The app writes the words, in the language of the member, with the name that the beer has today.
3. **30 days, and the page shows the latest 100.** The night erases what is older than 30 days. A row also goes with either member or with the beer.
4. **What the reader may no longer see stays hidden**: a suspended or blocked sender, a follower who left, a beer sent by someone whom the reader no longer follows.
5. **Opening the page marks as seen** everything up to the latest one that it shows, never what arrives afterwards. The red mark stays while the page is open.
6. **The bell is on Series, Friends and Profile**, with the number of new ones. The collection goes without, because Adrien wants its title on a single line. As the app opens there, **a red dot on the Profile tab** of the bottom bar tells that something is new, on every page: Adrien chose it over the number and over nothing.

## Alternatives ruled out

- **A tab beside the activity, or a block on the profile**: drawn, and not chosen.
- **Building the list from the follows, the cheers and the sent beers**: they do not remember an approval, and none of them knows what was seen.
- **Keeping the sentence**: it would stay in the old language and keep the name of a member who changed it.

## Consequences

- Nothing received before this version shows.
- A trial from the blue flask reaches the phone and leaves nothing in the list.
- The bottom bar and the three pages share one more number, asked when the app opens or comes back. It is a count on an index.
