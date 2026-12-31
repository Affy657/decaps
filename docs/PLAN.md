# Décaps': product plan

> Updated on 2026-12-23, after the art direction and the full mockup were approved.
> Name kept for now: **Décaps'**. The `decaps.app` domain was free on 2026-11-02, to be checked again before registering it with OVH.

| Document | Content |
|---|---|
| This plan | The product, its rules and the history of the study |
| [ARCHITECTURE.md](ARCHITECTURE.md) | The technologies, the data, the API, the hosting, the costs |
| [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md) | The development stages |
| [ART-DIRECTION.md](ART-DIRECTION.md) | The art direction and the mockup |
| [VOCABULARY.md](VOCABULARY.md) | The words of the interface |
| [BACKLOG.md](BACKLOG.md) | The ideas for later |

---

## 1. The concept

A **fun PWA, between friends**.
You scan the barcode of an industrial beer, you say that you tasted it, it joins your collection, you can rate it, and you compare yourself with the friends you follow.

---

## 2. Decisions made

| Topic | Decision |
|---|---|
| Name | **Décaps'** (for now). |
| Audience | You and your friends, no app stores at first. Restricted to people aged 18 and over. |
| Beers | Industrial beers. |
| Adding | **Barcode required**, read by the camera or typed by hand. A **photo of the beer** is requested only when the code is unknown. No glasses served in bars. |
| Catalog | **Ours, made by us from zero** (2026-12-23). Open Food Facts data is no longer used, not even for tests (2026-12-24). |
| New beer | Added to the catalog **automatically**, checked afterwards by the admin. |
| Visuals | **Real photos** (2026-12-23), in a crimped frame. The drawn silhouettes are dropped. |
| Beer photos | **Managed by us** (2026-12-23): chosen, cut out and optimized by the admin, in batches, in a session with Claude. No automatic processing behind the app. One photo per format of a beer. A member does not put their own photo on a beer page. |
| Catalog quality | **Few entries, but clean ones** (2026-12-23). We start from the most common beers, and the beta members add the rest with good photos. |
| Back office | A queue receives every new entry. The admin goes through it before it counts as clean. |
| Catalog mistakes | A member suggests a change, the admin decides. See [the rules](#unknown-beers-abuse-and-corrections). |
| One beer, one card | Brand and variant. The scanned formats are kept on the same card. |
| Formats | As many as beer is sold in: 84 cans, bottles, large formats and kegs, from 13.5 cl to 50 L. **Packs do not count.** |
| Level | It rises with **XP** (2026-12-23), see [the scale](#xp-and-levels). |
| Collection | No empty slots: we show the beers that the member added. What is left to find lives in the series, on their own page, and the page of a beer shows its missing formats, see [decision 0067](adr/0067-formats-still-to-find.md). |
| Oddities | Cans that are not beers, starting with the energy drinks (2026-12-29). The scan makes the joke, "Ceci n'est pas une bière", then the can joins a shelf of its own, with a rating and a heart. No XP, no leaderboard, no shared tastes, and nothing about mixing it with alcohol. Members add the cans that the app does not know, and the admin checks them. See decisions [0059](adr/0059-cans-that-are-not-beers.md) and [0064](adr/0064-members-add-the-cans.md). |
| Joke about other products | A book, a shampoo or some pasta shows crossed out, with a short joke (2026-12-30). Recognized by the start of the code, with a list of makers written by hand. See decision [0083](adr/0083-joke-about-what-is-not-a-beer.md). |
| Deletion | A whole beer or a single format, immediately, with an undo for 6 seconds. |
| Friends | **You follow freely**, with no request to accept. You find someone by their username or their profile link, which is also a QR code that the scan of the app reads. Following is **never automatically mutual** (2026-12-23): someone with many followers does not have to follow everyone. |
| Who follows me | A counter and a list, with a follow button. Nothing in the activity feed, so as not to flood it. |
| Activity | The new beers of your friends, by day. **You raise a glass** to one of them (2026-12-25), your friend is told, and everyone who sees the beer there sees who did. No XP, see [decision 0028](adr/0028-raise-a-glass-to-a-new-beer.md). |
| Notifications | When a member follows you or raises a glass to your new beer, when a beer, a photo or a fact that you sent is approved, with a single notification for approvals that follow each other, when a friend sends you a beer and when they try one that you sent (2026-12-25). Off until you turn them on in the settings, where each kind can then be muted (2026-12-30). They are about you and never encourage drinking, so the beers of your friends send none. A bell opens the ones of the last 30 days, even for a member who left them off (2026-12-30). The icon of the installed app carries a mark while some are new, see [decision 0079](adr/0079-the-icon-of-the-app-counts-what-is-new.md). |
| Sending a beer | A member sends a beer that they have to the friends who follow them (2026-12-25), with one of four ready-made words. Once per friend and per beer, 20 a day at most, without XP. The friend finds it in their activity, on the beer page and when they scan it, and the sender is told once the friend adds it. See [decision 0031](adr/0031-send-a-beer-to-a-friend.md). |
| A member's profile | **Their statistics, favorites and full collection** (2026-12-25), with their ratings, then their formats, their series and their cans that are not beers (2026-12-30), see [decision 0078](adr/0078-every-collection-of-a-member-is-open.md). Their hearts, the tastes they noted and the photos they took stay theirs. No location. |
| The totals of a beer | The average rating, the hearts and the members who have it, for everyone, even without an account by a link (2026-12-25). Never a name. The hearts are counted from three members, and visitors see the average from three ratings. One member alone is not counted on the page. |
| Leaderboard | You and your friends, by number of different beers, or by one of seven other statistics (2026-12-30): formats, level, albums, breweries, countries, styles, and the beers that nobody had before. The same one for the whole world, which a member can leave from the settings. See [decision 0081](adr/0081-leaderboards-by-statistic.md). |
| Comparison | On the profile of a member: your statistics next to theirs, and **how many beers you both have**, which leads to their list with both ratings. **Shared tastes** (2026-12-25): from 3 beers rated by both, a percentage of agreement, 100% for the same ratings and 25 points less for each star apart on average, and the beer that divides you the most. |
| Profile picture | A photo, or a colored badge with the initial. |
| Ratings | From 0.5 to 5 stars, and a heart, on the beers of your own collection. |
| Taste | Five flavors from 1 to 5: bitter, sweet, sour, fruity, roasted (2026-12-25). Noting them is optional. The page of a beer shows the average of every member who noted them, from three members so that none is recognized, one profile per beer whatever the format. |
| Wish list | On the page of a beer that you do not have, **"I'd like to taste it"** keeps it in your list (2026-12-29), whether a friend sent it or you saw it on a profile. Nobody else sees the list, it gives no XP, and a beer leaves it by itself once it joins your collection, see [decision 0053](adr/0053-a-wish-list-that-empties-itself.md). |
| Series | Called **Albums** in the app since 2026-12-30. Lists of beers that go together, written by us (2026-12-29): every version of a beer, a brewery, a theme. A long list is sorted, searched and filtered by category. A beer fills its place once it is in the collection, and the missing ones show their name. No XP, no badge, no end date, see [decision 0063](adr/0063-series-of-chosen-beers.md). A "Formats" filter gathers the beers of the collection that exist in several formats, see [decision 0067](adr/0067-formats-still-to-find.md). |
| Map | The breweries of the catalog on a map drawn by the app (2026-12-29). A brewery is found once one of its beers is in the collection, and its country lights up. No XP, no badge, see [0066](adr/0066-map-of-the-breweries.md). |
| Reporting | A member can report a profile. Their name is never shown. The admin sees what was reported until they answer, even if the member changed it. |
| Feedback | A member sends an idea, a problem or a question from the settings (2026-12-25). It reaches the admin with their username, and no email leaves. |
| Game | Without a network, caps fall in rows and the member stacks the one that a queue asks for, a color after the other (2026-12-30). It has no bonus: the surprises of 2026-12-29 are gone. It works offline and also hides in the settings. The record is the highest pile, kept on the phone as soon as it is beaten. It gives no XP and says nothing about drinking. |
| Cost | **As cheap as possible**. |
| Scope | **Simple and effective**. No rarity, no badges to unlock. The ring that a badge wears follows the level alone (2026-12-25), see [decision 0026](adr/0026-badges-change-with-the-level.md). What comes next depends on usage. |
| Platform | PWA (installable web app). |
| Technology | React, .NET 10 API on Cloud Run, Postgres on Neon, Firebase Hosting. **No AI in the app** (2026-12-24): everything is prepared in our sessions. |
| Sign-in | **Google, or a 6-digit code by email** (2026-12-24). The code replaces the link. |
| Beta | Private, with a secret invitation link that can be switched off. Every member can send it to a friend, or show its QR code, from the sharing of their profile. |
| Art direction | **"Foam and caps"**, approved on 2026-12-23 with its 96 screens. |

**Rejected ideas, not to be suggested again**: shelf mode, wall of caps, first of the group, tasting notebook, monthly recap. Checking one beer in a shop is not the shelf mode: the scan stays the same, and only the addition waits for a button. The to-taste list left this list on 2026-12-25, and Adrien asked for it on 2026-12-29 without waiting for a larger catalog: it is the wish list.

### XP and levels

Approved on 2026-12-23, made slower on 2026-12-31 before the first members, see [decision 0086](adr/0086-slower-levels.md).

| Action | XP |
|---|---|
| New beer in your collection | 10 |
| New format of a beer already in your collection | 5 |
| First beer of a color, among 6 | 5 more |
| First beer of a style, among 11 | 5 more |
| First beer of a brand | 5 more |
| Beer still missing from the catalog, once checked | 5 more |
| Beer of the catalog that no other member has | 5 more |
| New barcode for a known beer, once checked | 5 |
| Photo of a beer of the catalog that has none, once checked | 5 |
| Each fact of a beer page that we checked and accepted, paid once | 5 |

- **The goal is to record beers**, and that is what gets rewarded. Rating, noting a taste, liking, following, scanning again or coming back every day earns nothing.
- **A first time rewards variety, never the quantity**, see [decision 0025](adr/0025-first-times-give-xp.md). It goes to the beer that arrived first, and counts as soon as the entry gives the color, the style or the brand.
- **The first member who adds a beer discovers it**, even when we had already written its page, see [decision 0045](adr/0045-discover-a-beer-of-the-catalog.md). The XP waits for no check. That first scan asks for the photo, the name and the format, as for a beer that nobody knows, and files them under the page that we had, see [decision 0074](adr/0074-a-beer-written-ahead-is-found-by-its-first-scan.md).
- **Level 1 costs 10 XP, and each level 15 more than the previous one.** Level 10 takes 775 XP in all, level 20 takes 3,050.
- **A badge wears a ring from some levels on**, and friends see it everywhere: copper at 3, silver at 6, gold at 10, ruby at 15, emerald at 20, brewer at 30.
- **Deleting** a beer or a format removes its XP. A first time then goes to the next beer that has it. The XP earned by helping the catalog stays.
- **Both leaderboards**, friends and world, open on the different beers. None of their statistics counts drinks: scanning the same format again changes nothing.

### Unknown beers, abuse and corrections

Approved on 2026-12-23.

**Adding an unknown beer**
1. The code is unknown: the app asks for a photo of the whole beer, with a can or a bottle to fill on the screen. It warns when the photo is too dark, under a blue or violet light, or blurry, see [decision 0052](adr/0052-one-good-photo-checked-on-the-phone.md). Then it asks for the back, which nothing makes them take, see [0097](adr/0097-an-optional-photo-of-the-back.md).
2. The member types the name, with known beers suggested along the way, then picks the format. We fill in the rest.
3. The beer enters their collection with 10 XP. The 5 discovery XP arrive after the check, and so do the first times, since we fill in the color, the style and the brand.

**The back office**: every new entry lands in a queue. It is processed in batches, in a session with Claude, who prepares the entry and the photo. The admin approves, corrects, merges or rejects. The same page lists the beers and the breweries that miss something, those without any data first, so that we look it up and fill them. The beers that we wrote ahead and that nobody scanned yet have a list of their own, "Bières à trouver", so that they do not hide what the members added. It also gives the whole catalog, beers and breweries, by name and with a search.

**Before the check**: during the beta, friends see the entry right away, without the member's photo. Once the app is open to the public, they will see it only after the check.

**Against abuse**
- The barcode and the photo are required to create an entry.
- A rejected entry leaves the collection, along with its XP.
- A collection takes at most 5 new beers in 10 minutes, 8 in 1 hour, 15 in 4 hours and 30 in 24 hours, after the first 10 of the member. The admin has no limit. The four numbers double during the opening week of the beta.
- At most 30 additions to the catalog, 60 during the opening week, and 50 corrections per member per day.
- The admin can block a member's additions.
- The admin can give a member a strike, by hand, for a fake beer, false information, an off-topic photo, offensive content or abusive reports. The first warns, the second blocks the additions for 30 days, the third suspends the account, and each one expires after 6 months. A serious case suspends at once.
- Refusing an addition or a suggested change can give a strike, when the admin chooses a reason. None is chosen in advance.
- Before a suggested change leaves, before the first missing fact that a member sends, and before their first addition, the app says that sending nonsense can earn a strike, what the first three do, and that an honest mistake risks nothing.
- A suspended account is hidden, and deleted after 30 days if the admin does not take the strike back. Its address cannot sign up again for a year.

**Sending a missing photo**: a format of the collection that has no photo offers to take one. The member sees it at once, and we cut it out before the others do. When it cannot be cut out, the app asks for another one, see [decision 0087](adr/0087-ask-for-another-photo.md) and [decision 0046](adr/0046-ask-members-for-missing-photos.md). A rejected photo leaves the beer in the collection. When the format already has a photo, "Suggest a change" takes a better one, see [decision 0096](adr/0096-members-suggest-a-better-photo.md).

**Sending a missing fact**: the page of a beer of the collection lists what it misses among its strength, its color, its style and its photo, and each one opens the right field. Right after an addition, the same screen asks for one of them at most, and the member can leave it. See [decision 0058](adr/0058-ask-for-one-missing-fact.md).

**Saying thank you**: the member is told when their photo or their fact is accepted, and the page of the beer says "Completed by Lucas" while what they sent is still there. No ranking of the contributors. See [decision 0062](adr/0062-thank-who-completes-a-page.md).

**Correcting an entry**: "Suggest a change" asks what is wrong and what the right values are, several at once if needed. What a member suggests on a beer before the admin answers makes a single request. Each accepted fact gives its XP when the admin accepts it, never when it is sent, and once: sending it again, or sending the same field again after a change, earns nothing. The admin can accept only a part of it. Nothing changes before the admin agrees. No votes and no discussion between members.

**Safeguards**
- **Variety, never quantity**: scanning a beer again earns nothing, no "drink X" challenge, no daily streak.
- **A name and visuals of our own**: "Pokédex" and the Pokémon universe are protected trademarks.
- **Free following**: someone who finds your username sees your statistics. A deliberate choice, to keep things simple.

---

## 3. What already exists

**Apps**

| App | What it does |
|---|---|
| Untappd | The giant: a social network for beer, with badges. |
| BeerPassport, BeerCounter | Collections and badges. |
| Sipstr | Barcode scanning, XP over 100 levels, daily quests. |
| Hopgrail (Sept. 2026, US) | Recognizes a beer from a photo of its label. |
| BeerSpin, BeerRate | Label reading with AI (paid option, or AI on the device). |

We found none that fully embraces the Pokédex-like collection angle (a research finding, not a certainty).

**Data sources**

| Source | Value | Limits |
|---|---|---|
| Open Food Facts | Free, full export available for download, with barcodes. | Uneven data, ODbL license. Ruled out, see [decision 0020](adr/0020-no-open-food-facts-data.md). |
| Untappd API | The best beer database. | 100 calls per hour, registration of new apps not confirmed. |
| Open Brewery DB | Breweries. | No beers, mostly US. |

---

## 4. Scanning

**A single path**: the camera looks for the barcode continuously. As soon as it is read, the app looks the code up in the catalog. It is instant, free and exact. The code can also be typed by hand.

**What the app answers**

| Case | Answer |
|---|---|
| Beer that you do not have | "New beer", with the rating to give, the XP to earn and the ratings of your friends. Nothing is added |
| Known beer, new format | "New format", and those that you already have. Nothing is added |
| Beer and format already there | "You already have it" |
| A can that is not a beer | "This is not a beer", with its rating, and a button that adds it to the oddities |
| Pack | Packs do not count, scan a bottle or a can |
| Code without a known format | "Which format?", on the same screen |
| Unknown code | Photo of the beer or of the can, then its name and its format. A can joins the oddities at once, with the joke |
| QR code of a member | Their profile. Any other QR code is ignored, since a beer often carries one |

**A scan never adds a beer by itself**, so that you can check in a shop what you already have. The scan opens the celebration itself, with the rating, the taste and the XP: "Add the beer" saves it all at once, then the page of the beer opens, for a new beer as for a new format, see [0082](adr/0082-the-celebration-comes-with-the-scan.md). Chosen by Adrien on 2026-12-25 over an addition to undo and over two modes on the scan screen. See [0030](adr/0030-a-scan-reads-a-button-adds.md).

**Barcodes in a PWA**
- Formats read: EAN-13, EAN-8, UPC, and the **GS1 Digital Link** QR code, which holds the same number. The QR code of a profile or of an invitation is read too, when it leads to the address of the app itself.
- Android: native reading, validated. iPhone: ZXing, **not validated yet**.

**The photo of an unknown beer** serves two purposes: reading the label and making the catalog photo. Both happen in our sessions, not in the app.

**Points to watch**
- Duplicates: the app suggests known beers while the member types, and the checking batch catches the rest.
- Photos are taken in the app only, with no import from the gallery.
- A photo of a screen is still possible: it will be rejected during the check.

---

## 5. The catalog

**One beer = brand + variant** (Leffe + Ruby). The container does not create a new beer: it is a format of the same beer. A beer often has several barcodes.

**Two separate data sets** (decided on 2026-12-23, without Open Food Facts since 2026-12-24)

| Set | Content | Where |
|---|---|---|
| Test | Invented beers, with codes that start with `02` | In `catalogue/` and in the tests, **never in production** |
| Décaps' | Our entries, our codes, our photos | In production, from day one |

**Why**: the catalog is ours, with no credit to display, and we have checked every entry ourselves. The Open Food Facts data holds too many mistakes: a quarter of the codes are packs, and at least 8 codes out of the 128 photos we looked at were filed under the wrong beer.

**The rule for staying independent**: a Décaps' entry comes from the label, from our own photo, from a member's, or from public sources that we noted (since 2026-12-28, see [decision 0038](adr/0038-entries-from-public-sources.md)). Nothing comes from Open Food Facts: no name, no code, no photo. The 21 photos of the 2026-12-23 trial are not reused either.

**The starting point**: the most common beers, photographed by Adrien. The beta is reserved for Adrien and people close to him, who fill in the rest.

**New beer**
- The entry joins the catalog marked "to check", and goes through the back office queue.
- Before it is added, the name is compared with the catalog. If a very similar beer exists, the app suggests that one.
- The admin corrects, merges or deletes. Collections and codes follow.
- A member agrees that Décaps' may use the photo they send.

**Photo trial of 2026-12-23**: 21 beers cut out during the session, with a free model (BiRefNet) running on the PC. 14 are good without retouching, 5 needed their edges reworked, 2 have to be redone because of the original photo. **Result approved by Adrien.** The files are in `data/essai-photos-2026-12-23`, outside the repository.

The full data model is in [ARCHITECTURE.md](ARCHITECTURE.md#4-the-data-model).

---

## 6. The MVP features

Each line has its screens in the [mockup](ART-DIRECTION.md).

**Arrival and account**
- Home, sign-in with Google or an email code, 18+ checkbox, profile creation.
- Settings, sign-out, account deletion.
- Installation on the home screen, which a window offers after the first sign-in, see [decision 0090](adr/0090-one-window-offers-to-install-the-app.md).
- A page that leads out of the browsers of Instagram, Messenger and the like, see [decision 0088](adr/0088-a-page-leads-out-of-the-browsers-of-other-apps.md).

**Scanning**
- Continuous scanning, flashlight, code typed by hand.
- "You don't have it" and "You already have it", which add nothing, then new beer and new format. Pack refused.
- Unknown code: photo, name, format, then a notification once the beer is approved.
- "Not the right one?" to dispute a beer.
- "Suggest a change" on a beer page.

**Collection**
- Beer counter.
- Cards or list, sorting and filters.
- Beer page: photo, formats, style, alcohol content, units of alcohol per format, rating, taste, heart, the friends who have it, and the totals of all the members. A link opens it without an account, with the totals and the average taste only.
- Delete a format or the beer, with an undo.
- Wish list: the beers to find, kept from the page of a beer that you do not have. It opens from the tab of the series.
- Series, shown as "Albums": lists of beers to complete, that open from the bottom bar. The screen of a new beer names those that move on.
- Breweries: a wall of beer mats, those found first, then those left to find. It opens from the tab of the series.
- Map: where the beers come from. The breweries found and those left to find, by place and by country. It opens from the tab of the series and from the breweries.

**Friends**
- Search, follow, unfollow, share your link.
- Leaderboard and activity feed, with a special cap when a friend discovers a beer nobody had recorded.
- See who follows me, and receive a notification when somebody new does.
- A member's profile: description, favorites, statistics.
- Report a profile.

**My profile**
- Username, photo or badge, description, statistics, 4 favorites.
- Level and remaining XP, with the path of the tiers and what gives how much XP.
- Tools: the facts about alcohol, from official sources, the price of a unit of alcohol, without a ranking or a reward, and an estimate of the blood alcohol level, worked out and kept on the phone.

**Admin (you only)**
- Queue of new entries: approve, correct, merge, reject.
- Changes suggested by members, and blocking a member's additions.
- Handle reports.
- Read the feedback of the members.

**Before opening to the public**: block a member, done on 2026-12-29, see [decision 0056](adr/0056-block-a-member.md), and keep the name of an added beer from the others until it is checked, done the same day, see [decision 0060](adr/0060-hide-the-name-of-an-unchecked-beer.md).

**Outside the MVP**: written reviews, badges, rarity, changes made offline, sharing cards on social networks, and the whole [backlog](BACKLOG.md).

**Extra ideas from the mockup**: the place of each one is proposed in the [development plan](DEVELOPMENT-PLAN.md#the-extra-ideas-from-the-mockup).

---

## 7. The art direction

**"Foam and caps"**, approved on 2026-12-23. The rules, the colors and the mockup are in [ART-DIRECTION.md](ART-DIRECTION.md).

**Dropped concepts**, kept for the record: the [merge, version 2](mockups/approved-art-direction.html), approved on 2026-11-04, the "Cards" art direction, chosen on 2026-11-06, and the [drawn silhouettes](mockups/silhouettes.html). The ideas we noted remain in [ART-DIRECTION-IDEAS.md](ART-DIRECTION-IDEAS.md).

**Logo**: the icon and the launch screen exist on the "Extra ideas" page of the mockup.

---

## 8. Technology

Everything is in [ARCHITECTURE.md](ARCHITECTURE.md). The choices approved on 2026-11-05 do not change: React and Vite, .NET 10 API on Cloud Run, Postgres on Neon, Firebase Hosting. Two things changed on 2026-12-24: AI leaves the app, and our API handles sign-in instead of Firebase Auth.

**Hosting, comparison of 2026-11-05**

| Option | Monthly price | Wake-up after inactivity | To manage |
|---|---|---|---|
| **Cloud Run and Neon** (chosen) | €0 at this volume | Yes, duration to be measured | Almost nothing |
| OVH VPS paid for Minecraft, with Postgres on it | No extra cost as long as Minecraft stays | None | Backups, updates, certificate, and only 1.8 GB of free memory |
| Azure Container Apps and Neon | €0 at this volume | Yes | Same as Cloud Run, with no advantage |
| Hetzner CX23, with Postgres on it | About €6 before tax | None | Same as the VPS, but paid |

- **Ruled out**: Supabase, whose free project pauses after a week without activity, and Cloudflare Workers, because it would mean giving up .NET.
- **Way out**: the API stays a Docker container and the database a standard Postgres. Moving to the VPS would remain simple.

---

## 9. Open points

| Topic | Proposal |
|---|---|
| iPhone, scanning and sign-in | We assume it works, with three safety nets, and we try it before the beta. See [0001](adr/0001-pwa-rather-than-native-app.md) |
| Extra ideas from the mockup | Four in the MVP, two right after |
| Domain | Later, but before inviting friends: changing the address forces everyone to reinstall the app |

---

## 10. Where we stand

1. Study, scan proof of concept and AI test: done.
2. [Code foundation](#12-the-foundation): done on 2026-11-06.
3. Art direction and full MVP mockup: done on 2026-12-23.
4. Architecture and development plan: reviewed with Adrien on 2026-12-23 and 2026-12-24.
5. Development: the features of the MVP are online, and what remains before the beta is in [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md#where-we-stand).

---

## 11. The proof of concept

> History. Scanning and AI were tested. The proof of concept screens will not be built separately: the MVP mockup replaces them.

Content approved on 2026-11-04.

**Goal**: check what could make the project fail, before designing the whole MVP.
1. The barcode reads quickly on a real phone.
2. The AI recognizes labels reliably.
3. The catalog knows enough beers.

**Included**
- The 8 screens of the [mockup](mockups/poc.html), light or dark depending on the phone.
- Continuous scanning, the photo of the label and the linking of unknown codes.
- A catalog of beers, reviewed once.
- Automatic addition of new beers.
- The collection saved on the server, without sign-in: each phone has its own collection.
- Installation on the home screen.
- A daily photo limit, to protect the AI budget.

**Excluded**: sign-in and accounts, friends, leaderboard, activity feed, filters, ratings, likes, favorites, profile, avatar, admin page (corrections made directly in the database), final logo.

**Technology**: the building blocks planned for the real app (React, .NET 10 API, Neon, GCP), so the code can be reused afterwards.

**Order**
1. Scanning alone, tested on Android. If it fails, we stop before the rest.
2. The catalog.
3. The AI test, then the choice of the model.
4. The [code foundation](#12-the-foundation).
5. The app with the 8 screens.
6. The real-life trial, in a shop or at home.

**Success criteria** (to be adjusted)
- Barcode read in under 2 seconds.
- 9 photos out of 10 recognized correctly, for beers in the catalog.
- Answer to a photo in under 3 seconds, not counting the first wake-up of the server.
- 8 scanned beers out of 10 already in the catalog.

**Results**
- Native scanning: **validated** on a OnePlus 13R on 2026-11-04, almost instant and always under 2 seconds, on the barcode of a 50 cl 3 Monts blonde.
- ZXing engine, planned for iPhone: still does not read on this OnePlus 13R, even when reinforced (2026-11-04). **Open risk**: to be solved and tested on a real iPhone before opening the app to iPhones. Trial of 2026-12-24 on photos: 20 codes read out of 24.

- Catalog, since dropped: 4,977 entries extracted from Open Food Facts, cleaned by Claude into **604 beers from 138 brands and 1,482 barcodes** (in `data/catalogue`, outside the repository), including **160 complete beers** (655 codes) in `complet` and 444 incomplete ones (827 codes) in `incomplet`. The other entries (craft breweries, entries too vague) stay in reserve in `data/reserve.jsonl`.
- AI test (2026-11-05): **Claude Haiku 5.5 chosen**, on 165 photos from Open Food Facts, with the whole catalog in every request and the lightest thinking mode.

| Model | Beers recognized | Out-of-catalog beers refused | Median time | Price per photo, cache active |
|---|---|---|---|---|
| Haiku 5.5 | 134 out of 136 (98.5%) | 23 out of 23 | 1.1 s | $0.0003 |
| Sonnet 5.5 | 135 out of 136 (99.3%) | 23 out of 23 | 1.5 s | $0.005 |
| Opus 5.5 | 135 out of 136 (99.3%) | 23 out of 23 | 2.1 s | $0.010 |

  - The raw score was 92% for all three models. Most misses came from our own data: the table counts the reviewed photos, without 6 photos that had no possible right answer (5 beers without an entry, 1 unreadable back of a carton). This correction was made after seeing the misses, so the figure is a little flattering.
  - The test revealed 10 wrong or misnamed entries out of 140 tested, or 7%, plus 2 beers left in reserve. They are fixed, except one, whose name differed from its photo. So the complete entries are not perfect, and the untested codes probably have the same flaw.
  - After the catalog was corrected, Haiku was run again alone: **136 out of 141 (96.5%)**, 23 refusals out of 23, no invented identifier. Its answers vary from one run to the next on difficult photos.
  - **The confidence is reliable**: 129 high-confidence answers, all correct. The 5 misses had low or medium confidence. Decision of 2026-11-05: add only with high confidence, and open the "Which one is it?" screen directly otherwise.
  - Limits: product photos, no real bar photos. Time measured from the PC, without the upload from the phone (Haiku: 90% under 1.8 s). Without an active cache, so with few users, a photo costs about $0.003.
  - Cost of the test: about $2.55 of the credits.

**Test conditions**
- Adrien tests alone, on his Android phone. He has no iPhone.
- The reading engine planned for iPhone (ZXing) can be forced on Android. That tests the reading, not how Safari behaves.
- Photos: as many beers as he can, with no target of 50 or 100. With fewer than 50 personal photos, the success rate remains indicative.

---

## 12. The foundation

> History. What changes with the new art direction is listed in [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md#what-changes-in-the-foundation).

Decided on 2026-11-05: we build a solid code base **before** the server and the screens of the proof of concept. We start from the Movie Picker rules, adapted to Décaps'.

**Finished on 2026-11-06**: built and pushed to the private repository `Affy657/decaps`. The full chain (camera, API, database, generated contract, components) is verified on the OnePlus 13R with a 3 Monts. The day-to-day rules are in [AGENTS.md](../AGENTS.md).

**Repository**
- One repository with `apps/web`, `apps/api`, `catalogue`, `tools` and `docs`, and a single rules file, `AGENTS.md`.
- Code and documentation in English, app texts in French. The documentation was in French until 2026-12-24.
- Commits in the Conventional Commits format, no comments in the code.

**Design tokens**
- Colors on two levels, primitives and roles, in light and dark.
- Spacing, typography, radii, shadows, motion, touch targets of at least 44 px.
- No hard-coded value in the CSS, checked automatically.

**Types**
- Strict TypeScript, without `any`.
- Domain types: GTIN, half-star rating, beer color, container.
- A single contract: the .NET API publishes its OpenAPI document, and the TypeScript types are generated from it.

**Components**
- Reusable primitives: button, card, chip, sheet, field, stars, silhouette, avatar, and the empty, error and loading states.
- A demo page with every component, in light and dark.
- Accessibility tested, and interface texts gathered in one place.

**Architecture**
- Front end: `app`, `features` and `shared`, with checked import boundaries.
- API: hexagonal like Movie Picker, Postgres with EF Core and migrations.

**Quality**
- The test is written before the code.
- Unit tests, API tests on a real Postgres, browser tests on Chromium and WebKit.
- Linting, formatting, .NET analyzers, warnings treated as errors, locked versions.
- One command, `verify:local`, and the same verification on GitHub Actions. Before a push, only the quick checks.
- Minimum coverage of 95% of lines and 90% of branches, on the front, the scripts and each API project, API Docker image built, browser tests on the final build too.
- Dependabot follows versions every month.

**Review of 2026-11-06**: full review of the foundation, 18 points fixed. The main ones: the Docker image did not build, loading the catalog could empty the database, and 30% of the codes showed the wrong container.

**Finished when**: the full verification passes, and a sample screen reads data through the whole chain (API, generated contract, components, tokens) on your phone.
