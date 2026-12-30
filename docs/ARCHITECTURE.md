# Décaps': architecture

> Reviewed with Adrien on 2026-12-23 and 2026-12-24. The reasons behind each choice are in [adr](adr/README.md). The product is in [PLAN.md](PLAN.md), the order of work in [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md), the art direction in [ART-DIRECTION.md](ART-DIRECTION.md).

**The three rules that guide the choices**

1. **Few parts.** One person develops and runs the app. Every extra service has to justify itself.
2. **Almost free.** And never a surprise bill: everything that costs money has a limit.
3. **One truth per piece of data.** No copied counter, no rule written twice.

---

## 1. Overview

```mermaid
flowchart LR
  phone["Phone, React PWA"]
  hosting["Firebase Hosting"]
  auth["Google, sign-in"]
  api[".NET 10 API, Cloud Run"]
  db[("Postgres, Neon")]
  photos["Photos, Cloud Storage"]
  mail["Resend, emails"]
  errors["Sentry, errors"]

  phone --> hosting
  api --> auth
  hosting -- "/api" --> api
  api --> db
  api --> photos
  api --> mail
  phone --> errors
  api --> errors
```

- The PWA and the API are on **the same domain**: no CORS, and a single address to remember.
- The photos go through the API, which alone reads the storage. A photo of the catalog is kept by Hosting and by the phone.
- **No AI in the app** (2026-12-24). Beer entries and photos are prepared in our sessions with Claude.

---

## 2. The technologies

| Building block | Choice | Status | Why |
|---|---|---|---|
| Front end | React 19, Vite, TypeScript, CSS Modules, PWA | in place | Same as Movie Picker. |
| Front-end data | TanStack Query, client generated from OpenAPI | in place | A single contract between the front end and the API. |
| Barcode reading | `BarcodeDetector`, otherwise ZXing | in place | Native reading validated on Android. On iPhone, ZXing, then a photo of the code, then typing: see [0001](adr/0001-pwa-rather-than-native-app.md). A code of the camera counts once several pictures agree on it, 3 for the native reader and 2 for ZXing: a single blurred picture can give a wrong code whose check digit is right. |
| API | ASP.NET Core .NET 10, hexagonal | in place | .NET 10 and .NET 11 lose support on the same day, 2028-11-14. Changing now brings nothing. |
| Database | Postgres on Neon, EF Core | in place | Free: 1 GB of storage and 100 compute hours per month. |
| Sign-in | Google, email code and passkey, handled by our API | in place | Same principle as Movie Picker. Resend sends the codes and the alerts about a new device, 100 free emails per day. See [section 8](#8-sign-in). |
| Photos | Cloud Storage, in Belgium | in place | Same Google account, about $0.02 per GB per month. |
| Hosting | Cloud Run and Firebase Hosting | in place | Same as Movie Picker. |
| Infrastructure | Terraform | in place | See [infra](../infra/README.md). |
| Errors | Sentry, front end and API | in place, the front end checked online | Already used on Movie Picker. |
| Delivery | GitHub Actions | in place | See [infra](../infra/README.md). |

**Why these choices**: each decision and its alternatives are in [adr](adr/README.md). The smaller ones are here.

| Ruled out | Reason |
|---|---|
| Cloudflare R2 for the photos | 10 GB free, but one more account to save less than $1 per month. |
| Photos in Postgres | They would eat up Neon's free gigabyte. |
| Image library on the server | The phone shrinks the photo itself. |
| Message queue, real time | Nothing in the MVP needs it. A single job runs twice a day: the backup and the big cleanup. |

---

## 3. The business rules

- **A beer** = brand and variant. Leffe Ruby is a beer.
- **A format** = a container and its volume, among 84.
- **A barcode** designates a beer and a format, or a pack.
- **The known formats of a beer** are those of its barcodes that do not wait for the admin, with those of the member who looks, see [0067](adr/0067-formats-still-to-find.md).
- **A collection** counts different beers. A new format does not add a beer.
- **The level** comes from XP, with the [scale of the plan](PLAN.md#xp-and-levels). Going from level N to the next costs 10 × (N + 1) XP. The scale lives in a single place in the code. Changing it recomputes everyone's level, so we avoid lowering a value after opening.
- **A pack** counts for nothing.
- **Scanning again** a beer that is already there earns nothing.

**The 84 formats**

| Group | Volumes |
|---|---|
| Cans | 13.5, 15, 23.7, 25, 32, 33, 35.5, 37.5, 44, 45, 47.3, 50, 56.8, 71, 75, 90 and 94.6 cl, 1 L |
| Slim cans | 20, 25, 26.9, 33 and 35.5 cl |
| Bottles | 18.9, 20, 21, 25, 27.5, 28.4, 30, 33, 34.1, 35.5, 37.5, 50, 56.8, 60, 62, 63.3, 64, 65, 66, 75 and 94.6 cl, 1 L, 1.2 L |
| Stubby bottles | 25, 33, 35.5, 37.5 and 50 cl |
| Swing-top bottles | 33, 45, 50, 65 and 75 cl, 1 L, 2 L |
| Aluminum bottles | 33, 35.5 and 47.3 cl |
| Plastic bottles | 50 cl, 1 L, 1.5 L, 2 L |
| Large bottles | 1.5 L magnum, 1.89 L growler, 3 L jeroboam, 4.5 L rehoboam, 6 L methuselah, 9 L salmanazar, 12 L balthazar, 15 L nebuchadnezzar, 18 L solomon |
| Kegs | 2, 4, 5, 6, 8, 10, 15, 20, 30 and 50 L |

A volume deserves its own format when beer is commonly sold in it somewhere in the world. A difference of half a centiliter is not enough.

In the code and in the contract, a format is named after its container and its volume in centiliters, without the decimal: `slimCan33`, `can56`, `stubbyBottle33`, `magnum150`, `keg500`.

A new format goes online in two versions, because the version before must still read the database if we go back. The first reads and draws it, the second offers it.

Any other volume, such as a Japanese can of 35 cl, takes the closest format. The code keeps its exact volume, and that is the one we display.

---

## 4. The data model

| Table | Content | Important rule |
|---|---|---|
| `beers` | name, brand, variant, style, alcohol content, color, origin, whether we wrote it ahead | The identifier never changes, even if the name is corrected. A beer added by a member only has a name until the check. |
| `beer_photos` | beer, format, photo | One photo per format of a beer, never shown on another format, see [0055](adr/0055-one-photo-per-format.md). |
| `breweries` | name, country, city, coordinates, year it was founded, story in French and in English, name of its logo | The name is unique, ignoring accents and case. The coordinates place it on the map, see [0066](adr/0066-map-of-the-breweries.md). The country of a beer is the one of its brewery. The logo is a picture in the storage, see [0080](adr/0080-the-logo-of-a-brewery.md). |
| `beer_infos` | beer, brewery, story in French and in English | One row per beer that has something to tell, apart from `beers` so that a list of beers never loads the stories, and so that correcting a beer never erases them. |
| `series` | category, title and story in French and in English | The category is a brand, a style, a region or a theme. The title in French is unique. The story is optional. Its version makes two changes at the same time follow each other. See [0063](adr/0063-series-of-chosen-beers.md). |
| `series_beers` | series, beer, place, date it joined | Two to 24 beers per series, each once. A row goes with its series or with its beer. Nothing is kept about the members: the date will tell who had finished the series before it grew, see [0073](adr/0073-a-finished-series-stays-finished.md). |
| `additions` | code, beer, typed name, origin read on the label, format, photo, whether it brings only a photo, member, date, decision date, date the member was notified, status: to check, approved or rejected | One row per code or missing photo of a format added by a member, kept after the decision and after the member leaves. Without a typed name, the code was linked to a known beer. The name read on a beer written ahead has its own column, since it names no new entry. |
| `beer_codes` | barcode, beer, format, exact volume, pack or not | A normal code always has a beer, and its format may still be unknown: the first member who adds the beer picks it, for everyone. A pack code may have no beer, and never has a format. |
| `code_claims` | disputed code, right beer or its typed name, member, status, dates | Created by "Not the right one?". A single open claim per member and per code: a new one replaces it. |
| `change_requests` | beer, first field and its new value, the other fields and theirs, member, status, dates | Created by "Suggest a change", with one new value per field. A single open request per member and per beer: a new one joins it, and the last value sent for a field wins. The admin accepts all of it or only some fields, and an approved request keeps only those, with the number of facts that earned XP and the date of its notification, see [0062](adr/0062-thank-who-completes-a-page.md). An approval of before has no number and counts as one. The first field has its own columns so that the version before 0.18.0 still reads the row. |
| `members` | email hash, language, username, badge, description, date the 18+ box was confirmed, additions blocked or not, by the admin or until a date by the strikes, date of the suspension | The username is unique, ignoring accents and case. It only takes Latin letters, so that no lookalike letter lets a member pass for another. |
| `sessions`, `login_codes`, `google_returns`, `sign_ups` | open sessions, sent codes, returns from Google, people who signed in and have no profile yet | Erased at night once expired, one day later for a code, because the limits count them. A code, a session or a sign-up is only kept as a hash. A code also has the hash of the screen that asked for it and the hash of the internet address it was asked from. A session also has the type of its device, its browser and the day of its last visit. |
| `passkeys` | member, identifier given by the phone, public key, manager, type of the device and browser that created it, date created, day of the last use, time of the last challenge answered | Ten per member at most, erased with the account. The identifier is unique. See [0071](adr/0071-sign-in-with-a-passkey.md). |
| `admin_keys` | email hash, encrypted key of the authenticator app, hashes of the recovery codes left, last code used, wrong codes in a row | One row per admin who set the second check up. It outlives the account. The date of the last right code is on the session. See [0048](adr/0048-second-check-for-the-admin.md). |
| `assistant_accesses` | admin, client, date of the approval, hashes of the code and of the tokens, date of the last token | One row per admin who let Claude in. It ends 30 days after the approval and is erased the following night. |
| `catalog_facts` | beer or brewery, field, value, source, date, undone or not | One row per value that Claude wrote. An undone one is kept, so that Claude does not write it again. Merging two beers moves the ones that the kept beer takes, and all the undone ones. See [0049](adr/0049-claude-fills-the-catalog-from-a-chat.md). |
| `catalog_repairs` | kind, beer and its name, barcodes, what was there before, date | One row per barcode that Claude replaced or moved, per merge it made and per addition it approved. The limit of a day counts them. A row outlives its beer. See [0057](adr/0057-claude-repairs-the-catalog-after-a-yes.md). |
| `sign_in_alerts` | member, date sent | One row per email about a new device, because the limits count them. It loses its member when the account is deleted. Erased the night after one day. |
| `devices` | session, address given by the browser, its two encryption keys | One row per session that turned the notifications on, erased with it. The address belongs to the service of a known browser. |
| `sent_notifications` | recipient, sender, subject, date | The last time that a follow, or a cheer on one beer, reached its member. The same gesture done again within a day sends nothing. Erased after a day, or with either member. |
| `received_notifications` | recipient, kind, sender, beer, date, date seen | What the page of the notifications shows, even to a member without a phone to notify. Erased after 30 days, or with either member or the beer. See [0072](adr/0072-notifications-in-the-app.md). |
| `muted_notifications` | member, muted kinds | At most one row per member, created when they mute a kind for the first time and erased with their account. A muted kind reaches no phone, and stays in `received_notifications`. See [0076](adr/0076-mute-a-kind-of-notification.md). |
| `follows` | who follows whom | You cannot follow yourself. |
| `blocks` | who blocks whom, date | It works both ways and deletes the follows between the two. You cannot block yourself. Erased with the account of either. See [0056](adr/0056-block-a-member.md). |
| `cheers` | friend, scan number of their beer, member who raised a glass, date | One row per member and per scan that added a beer, never on your own. See [0028](adr/0028-raise-a-glass-to-a-new-beer.md). |
| `sent_beers` | sender, recipient, beer, word, date sent, date tried | One row per sender, recipient and beer, so the same beer is never sent twice to a friend. The word is a code. Erased with the account of either. |
| `collection_beers` | member, beer, rating, taste, heart, position and format in favorites, date | One row per member and per beer. |
| `collection_formats` | member, beer, format, scanned code, scan number, date, deletion date | One row per member, beer and format. |
| `extras`, `extra_codes`, `collection_extras` | cans that are not beers, their barcodes, and those of each member with rating, heart and date | A code is never both in `beer_codes` and in `extra_codes`. See [0059](adr/0059-cans-that-are-not-beers.md). |
| `extra_additions` | can that a member sent, its barcode, their photo, date, answer of the admin | Apart from the additions of beers, since it gives no XP. It counts in the same limit of a day. The photo of a rejected can is erased at night. See [0064](adr/0064-members-add-the-cans.md). |
| `profile_photos` | profile picture, owner | One per member. Without an owner any more, because it was replaced or the member left, it is hidden at once and erased the following night, or once the admin answered the reports about it. The photo of a beer is on its entry, and a member's photo of a beer is on its addition, never published as is: it only waits here, without an owner, until the addition is saved. |
| `reports` | reported profile, subject, reported content, reporting member, status, dates | A single open report per reporter, member and subject: a new one replaces it. The admin sees the same content once, even after the member changed it, and answers every report about it together, with a strike for the member or for those who reported for nothing. The name of the reporter is never shown. A reported photo stays in the storage until the answer. Erased the night after the answer, once the member no longer shows the content. |
| `strikes` | member, reason, name of the beer, dates given and acknowledged | Given by the admin alone. The date that ends a block and the one of a suspension are written on the member again at each change, under a lock on them. Erased 30 days after it expires, or with the account. |
| `exclusions` | email hash, mailbox hash, end date | One row per account deleted during its suspension. Refuses a new sign-up from any address of the same mailbox for a year, then erased at night. |
| `week_totals` | first day of the week, active members, scans | One row per week, from Monday to Sunday in universal time. No member in it. See [0051](adr/0051-count-what-gets-used-without-names.md). |
| `feedback` | kind, message, member, date, date it was handled | Created from the settings. The same open message sent twice is kept once. The admin sees who wrote it. |

**Choices to remember**

- **No stored counter.** Number of beers, XP, level and leaderboard are computed on read, from the collection and the checked additions. The database groups the beers of each member and the API applies the scale, so a leaderboard of a hundred friends brings back a few rows for each one, not all their beers. Nothing can get out of sync. The only exceptions are the active members and the scans of each week, because nothing else keeps a trace of them, and the number of facts paid by an approved change, see [0062](adr/0062-thank-who-completes-a-page.md).
- **The activity feed has no table.** It is the friends' collections, sorted by date and limited to the last 100 beers. The front groups them by member and by day, because only the phone knows its time zone.
- **Deletion with undo**: the format is marked as deleted, then erased for good the following night by the `erase-expired` command of the API, which also erases expired sessions, codes and sign-ups. A step that fails does not stop the next ones, and the command still ends in error. The command leaves alone what was deleted less than an hour before. A beer is deleted when all its formats are, so it never stays without a format. Undo removes the mark and gives everything back: rating, taste, heart, favorite and dates.
- **Undo names what it gives back**, the beer or one format. So undoing one deletion never brings back another. A deleted beer that is scanned again starts from zero, but the scan that added it, sent again by a bad network, does not bring it back as long as the night has not passed.
- **The collection keeps its own link to the beer and the format.** If a member disputes a code, their collection is right immediately, their next scans of that code too, and the code waits for the admin. A format that the right beer already had stays as it was. Naming the beer that the code already gives takes the claim back. A member who owned the disputed beer through another code keeps it, and receives the right one besides.
- **An approved correction applies itself**: the code moves to the right beer, or the field takes its new value. When the right beer only has a typed name, the admin corrects the code by hand, and the approval then moves the beer of the member who claimed. Deleting a beer or a code rejects what was still to check about it.
- **A decision is taken once.** Approving an addition keeps the entry and gives its XP. Rejecting a new beer deletes its entry, rejecting a new code deletes the code and the formats scanned with it, rejecting the photo of a known beer deletes nothing else. A member who scanned that format again with the right code scans it once more. The photo of an addition that is rejected, or whose beer is deleted, is erased the following night.
- **A beer still to check shows its name to nobody else**: the API sends no name to a reader who neither added it nor has it, and the front writes "Bière en vérification". See [0060](adr/0060-hide-the-name-of-an-unchecked-beer.md).
- **A beer still to check receives nothing**: neither another beer by a merge, nor an approved or corrected code. Rejecting it would delete them.
- **Merging a beer to check** into one we already had approves the addition as a new code. The member keeps the discovery when nobody else had the beer that we keep, and only helped otherwise. The activity feed marks a beer as discovered by the friend who added its entry, from the first day. A merge before the check takes the mark away when someone else already had the beer, a merge after it does not, as for the XP.
- **Merging two entries** happens in a single transaction: codes, ratings, formats and favorites move to the entry we keep, and so do the photos of the formats, the brewery and the story that it lacks. A member who has both keeps the rating and the taste of the entry we keep, the heart of either, and the older date. A claim between the two entries is settled. The series that held the other entry hold the one we keep, at the same place, or lose a place when they had both: a series left with a single beer waits, unseen, until it is written again.
- **The queue points out the doubts by itself**. A new beer comes with up to three checked beers that look like it, by the same rule as when a member types a name, each with a button to merge them. The beer of a similar code comes first, whatever its name. Two new beers never point to each other, because a beer still to check receives nothing: once one is approved, the other shows it. A code comes with a known one that has the same right half, the last six digits, and another left half: the reader of some phones gets the left half wrong while the check digit stays right. The short codes, of eight digits, are left out, and so is a photo, which brings no code.
- **Detaching a code** makes it unknown again and rejects the claims and the new code that waited on it. A new beer still to check stays in the queue, without its code. The collections stay as they are, as when a code moves to another entry. Correcting the format of a code corrects it in the collections that this code filled, and takes the catalog photo along when no other code of the beer has the former format. A member who already had the right format from another code keeps the corrected one marked as deleted, so that undoing a mistaken correction before the night gives it back. The member who picked the format of a code corrects it the same way, until the admin settles it.
- **Replacing a misread code** by the one printed on the package keeps the collections: the formats that the misread code filled, the additions and the open claims take the right code. When the right code already leads to the same entry, the misread one goes away: its claims are rejected, the collections take the format of the right code, and its new code still to check is approved, since rejecting it would delete the right one. An entry still to check is approved first. When it leads to another entry, nothing changes until the admin merges the two or moves the code.
- **Moving a code** takes the collections that it filled to the other entry, unlike correcting it, which leaves them alone. That is how two beers under one entry are split: the code leaves for a new entry, created in the same transaction. The open claims that named the other entry, or only typed a name, are approved, because the code was wrong indeed. When nobody had the other entry, the first member who arrives with the code discovers it. A member who already had the same format from another code of the mixed entry leaves no trace of the moved one, and scans it again.
- **Deleting an entry** also deletes its codes, except those of packs, which stay known as packs, and takes the beer out of the collections. A beer scanned with a code that has since moved to another entry stays: the collection does not need the code any more.

### Loading the catalog

`Decaps.Seed` copies files into the database, and never deletes anything: members' collections refer to its beers and codes.

| Database | Invented beers | A beer or a code already there |
|---|---|---|
| Development, when `DOTNET_ENVIRONMENT` says `Development` | accepted | replaced by the file |
| Production, in every other case | refused, and nothing is written | left as it is |

Only in development does it also apply the migrations. In production, that is a step of the deployment.

In production, our own files are used to fill an empty database. As soon as a member exists, the database becomes the only truth, and an import may only **add**: otherwise it would erase the codes added by members and the admin's corrections.

---

## 5. The API

All routes are under `/api`, except the pages that a link opens, `GET /{username}` for a profile and `GET /beers/{beer}` for a beer. A username never takes the first word of a route. A route is **closed by default**: it requires an account, except those on the public list. An address that does not exist answers a visitor like a closed route.

| Area | Routes |
|---|---|
| Public | `GET /health`, `GET /health/ready`, `GET /photos/{photo}/{size}`, `GET /profiles/{username}`, `GET /beers/{beer}/public` |
| Sign-in | `POST /auth/codes`, `POST /auth/sessions`, `DELETE /auth/sessions`, `GET /auth/google`, `GET /auth/google/return`, `POST /auth/google/sessions`, `POST /auth/passkeys/challenges`, `POST /auth/passkeys/sessions` |
| My account | `POST`, `GET`, `PATCH`, `DELETE /me`, `PUT`, `DELETE /me/photo`, `PUT /me/favorites`, `POST /me/feedback`, `GET /me/invitation`, `GET /me/push-key`, `PUT`, `DELETE /me/device`, `GET`, `DELETE /me/sessions`, `DELETE /me/sessions/{session}`, `GET`, `POST /me/passkeys`, `POST /me/passkeys/challenges`, `DELETE /me/passkeys/{passkey}` |
| Scanning | `GET /codes/{gtin}`, `POST /me/scans` |
| Unknown beer | `GET /beers?search=`, `POST /codes`, `GET`, `PUT /me/collection/{beer}/formats/{format}/photo`, `POST /codes/{gtin}/claims`, `PUT /codes/{gtin}/format`, `POST /beers/{beer}/change-requests` |
| My collection | `GET /me/collection`, `DELETE /me/collection/{beer}`, `POST /me/collection/{beer}/restore`, `DELETE /me/collection/{beer}/formats/{format}`, `POST /me/collection/{beer}/formats/{format}/restore` |
| My beer | `PUT`, `DELETE /me/collection/{beer}/rating`, `PUT /me/collection/{beer}/taste`, `PUT`, `DELETE /me/collection/{beer}/like` |
| Beer page | `GET /beers/{beer}`, `GET /breweries/{brewery}` |
| Series | `GET /series` |
| Breweries and map | `GET /breweries`, `GET /breweries/{brewery}/logos/{logo}` |
| Friends | `GET /members?username=`, `GET /members/{username}`, `GET /members/{username}/extras`, `GET /profile-photos/{profilePhoto}`, `PUT`, `DELETE /me/following/{username}`, `GET /me/following`, `GET /me/followers`, `GET /me/blocked-members`, `PUT`, `DELETE /me/blocked-members/{username}`, `GET /me/leaderboard`, `GET /me/leaderboard/world`, `GET /me/feed`, `PUT`, `DELETE /members/{username}/collection/{beer}/cheer`, `POST /members/{username}/reports` |
| Sending a beer | `GET`, `POST /me/collection/{beer}/recipients`, `GET /me/sent-beers` |
| Notifications | `GET /me/notifications`, `GET /me/notifications/new`, `PUT /me/notifications/seen`, `GET` and `PUT /me/notifications/muted` |
| Admin | `GET /admin/second-check`, `POST`, `PUT /admin/second-check/key`, `POST /admin/second-check/proofs`, `GET /admin/reviews`, `GET /admin/additions/{addition}/photo`, `PUT /admin/additions/{addition}/approval`, `PUT /admin/additions/{addition}/rejection`, `PUT /admin/claims/{claim}/approval`, `PUT /admin/claims/{claim}/rejection`, `PUT /admin/change-requests/{changeRequest}/approval`, `PUT /admin/change-requests/{changeRequest}/rejection`, `GET /admin/members/{username}/additions`, `PUT`, `DELETE /admin/members/{username}/addition-block`, `PUT`, `DELETE /admin/members/{username}/strikes/{strike}`, `GET`, `POST /admin/beers`, `GET`, `PUT`, `DELETE /admin/beers/{beer}`, `PUT /admin/beers/{beer}/formats/{format}/photo`, `PUT /admin/beers/{beer}/info`, `GET /admin/breweries`, `PUT /admin/breweries/{brewery}`, `DELETE /admin/breweries/{brewery}/logo`, `GET /admin/catalog-gaps`, `GET /admin/usage`, `POST /admin/beers/merge`, `PUT`, `DELETE /admin/codes/{gtin}`, `PUT /admin/codes/{gtin}/replacement`, `PUT /admin/codes/{gtin}/beer`, `GET /admin/reports/{report}/photo`, `PUT /admin/reports/{report}/approval`, `PUT /admin/reports/{report}/rejection`, `PUT /admin/feedback/{feedback}/handling`, `GET`, `DELETE /admin/assistant`, `POST /admin/assistant/authorizations`, `DELETE /admin/assistant/facts/{fact}` |
| Claude | `POST /mcp`, `POST /assistant/tokens`, and outside `/api`, `GET /.well-known/oauth-protected-resource/api/mcp` and `GET /.well-known/oauth-authorization-server` |

**Rules**

- **Reading a code writes nothing.** `GET /codes/{gtin}` says what the beer is and whether the member has it. It also says everything that adding the beer would bring, so that the celebration plays before the addition, see [0081](adr/0081-the-celebration-comes-with-the-scan.md). `POST /me/scans` adds it with the opinion of the member, in one call. Each one returns everything the screen displays.
- **Repeating a call changes nothing.** A bar's network often drops. Each scan carries a number created by the phone: when sent again, it gives the same outcome, the same format and the same XP earned, with no duplicate and without losing the animation. The totals are those of the moment.
- **The collection arrives in one go.** Sorting and filters happen on the phone, so without waiting.
- **A version of the front end stays installed for a while.** The API adds fields, it does not remove any abruptly.

**The possible answers to a scan**

| Answer | Screen |
|---|---|
| `notOwned` | New beer, to celebrate, rate and add, with its rank, the XP to earn, the level after it and the ratings of the friends |
| `otherFormatOwned` | New format, to add, with the rating already given |
| `newBeer` | The page of the beer. After a photo, the celebration |
| `newFormat` | The page of the beer. After a photo, the celebration |
| `alreadyOwned` | You already have it |
| `formatNeeded` | Only sent to a version installed before [0054](adr/0054-one-press-adds-the-beer-and-its-opinion.md), which adds without a format |
| `limitReached` | Not added yet, with the time left, see [0029](adr/0029-limit-new-beers.md) |
| `pack` | Packs do not count |
| `unknownCode` | New code, take a photo of the beer |

Reading a code gives `notOwned`, `otherFormatOwned`, `alreadyOwned`, `pack` or `unknownCode`. For an unknown code, it gives `limitReached` once the limit is reached, so that nobody takes a photo for nothing. Adding never gives the first two.

`POST /codes` uses the same list, so the screens that follow a photo are the same. When someone else added the code in the meantime, it behaves like a scan and keeps neither the photo nor the name.

---

## 6. An unknown beer

**On the member's side**, three steps
1. They take a photo of the whole beer, with a guide on screen.
2. They type the name. The app suggests beers already in the catalog along the way, with their photo and their strength: if they tap one, the code is linked to it. When they send a name that looks like a beer of the catalog, the app asks whether it is that one.
3. They pick the format.

They can also give the version, the strength and what the label says of the brewery or the country. Nothing forces them to. The version and the strength go straight on the new beer, and the version joins its name when the name does not hold it. The origin stays with the addition, as a clue for the admin.

A beer looks like the typed name when it holds every typed word, or when its whole name is typed. Accents, case and punctuation do not count, so `86` finds `8.6 Blond`. The question never holds the member back: if the catalog does not answer within five seconds, the beer leaves without it.

**A beer that we wrote ahead goes the same way.** Until someone finds it, its code answers `unknownCode`. The photo, the typed name and the origin are then filed under the page that we had, as a photo to check. Their format replaces ours on the code, and a strength that differs from ours becomes a suggested change. `GET /beers` takes the scanned code, to leave out of the suggestions the beer that it is waiting for. See [0074](adr/0074-a-beer-written-ahead-is-found-by-its-first-scan.md). Until then, the API gives its name and its brewery with `isToFind`, and leaves out the facts that we wrote: `BeerFacts` decides it for the page, the public page, the series, the wishes and the suggestions.

**On the back office side**, in batches
1. The `fetch` command downloads the queue: photos, typed names, codes and formats, with the entries of the catalog to compare them to. It never writes who added what.
2. In a session, Claude reads the label, completes the entry, spots duplicates and prepares the photo.
3. Adrien approves the contact sheet.
4. The `publish` command completes the entries, publishes the photos, merges the duplicates and records the decisions. The discovery XP arrives with the approval, and so does the notification of the member.

`publish` applies the whole batch in a single transaction: a wrong line publishes nothing. It replaces an entry by the one of the batch, so a correction made in the app since `fetch`, or a format that a member picked for a code, is lost. A photo of a batch that failed may stay in the storage, where nothing refers to it.

**Limit**: 30 additions per member over the last 24 hours, whatever became of them. The admin can block the additions of a member, who still scans the beers of the catalog and picks the format of a code that has none, but no longer corrects a format, suggests a change nor disputes a code. A member sends 50 suggested changes and disputed codes at most over the last 24 hours, counted apart from the additions, and a new value for a change that waits is not counted again. A second strike blocks them the same way for 30 days, and a third suspends the account, see [0032](adr/0032-strikes.md).

---

## 7. The photos

**Three kinds**

| Kind | Who sees it | Control |
|---|---|---|
| Catalog | everyone | Made by us |
| Photo sent with an unknown beer, or for a beer of the catalog that has none | the member who took it, then the admin | It serves as a source, then ours replaces it |
| Profile picture | all members | Report, then removal by the admin |

A member does not replace the photo of a beer page with their own. So there is very little to moderate.

**An unknown beer, while waiting for our photo**

- The member sees their own photo in the frame, on the format that they photographed.
- The others see a cream frame with the Décaps' cap, because the color is only known after the check.

**A retouching batch**, in a session with Claude, on the PC

1. `fetch` downloads the pending photos and the formats of each beer that have one.
2. We pick the best source, cut it out, straighten it and correct the light.
3. Adrien looks at a contact sheet and rejects whatever does not look good.
4. `publish` puts the chosen photos online in two sizes: 320 px high for the list, 960 px for the beer page, in WebP with a transparent background.

The photo of the member stays with its addition, and ours stay on the workstation, so that a photo can be redone later.

**A catalog photo** is served by the API at `/photos/{photo}/{size}`, to anyone. The admin can also send one from the app, in the same two heights, as WebP or JPEG. Its address changes with the photo, so the phone and the cache of Firebase Hosting keep it for a year. A replaced photo stays in the storage, because an app that is still open may ask for it. It lives in the same private bucket as the photos of members, under a name of its own: this address can never lead to the photo of a member.

**A photo of a member stays private**: only the API reads it. Once erased or replaced, it can still be found for a week, then nothing of it is left.

**Uploading from the phone**

- The photo is shrunk and redrawn on the phone, so its GPS position disappears.
- It is sent as WebP if the browser can write it, otherwise as JPEG, which still seems to be the case for Safari.
- The API checks the type, the dimensions (1,600 pixels at most, 640 for a profile picture) and the weight (2 MB at most), then stores the file under a name that cannot be guessed. The database hears of every photo before the storage, so that the night erases a profile picture that is not shown within the hour, or the photo of an addition that was never saved. The API also takes what the camera wrote, such as the place, out of every photo it receives.
- Any other request weighs 1 MB at most.
- The bucket is private. The API serves a photo itself: a beer to the member who took it, a profile picture to every member.
- The address of such a photo changes with it, so the phone keeps it without asking again, a week at most, and erases it at sign-out, see [0061](adr/0061-keep-what-was-seen-on-the-phone.md). The address without its version still answers, and is checked at each reading.
- On the workstation and in the tests, an emulator of Cloud Storage takes its place.

**Cost**: less than 100 MB for the whole published catalog, so almost nothing per month.

**Rights**: photos taken by us, or by members who agree to their use. Nothing from Open Food Facts, see the [plan](PLAN.md#5-the-catalog).

---

## 8. Sign-in

**Three ways to sign in**, without a password. The first two were approved on 2026-12-24, the third on 2026-12-30.

| Way | How |
|---|---|
| Google | Through our API, as on Movie Picker |
| Email | A 6-digit code to type in the app, sent by Resend. It replaces the link, which opens in Safari and not in the app installed on an iPhone |
| Passkey | The fingerprint, the face or the code of the phone, for a member who created one |

- **The session** follows the Movie Picker principle: a `__session` cookie the page cannot read, and the session in the database, so it can be revoked immediately. Firebase Auth is therefore not used.
- **The return from Google** goes through a single-use code, valid for 2 minutes, which the app exchanges for its session. The home screen keeps a random key and only sends its hash to Google, so nobody else can use that code. See [0008](adr/0008-sign-in-handled-by-the-api.md).
- **Google is only believed about addresses it manages**: Gmail, and organizations hosted by Google. For any other address, its owner may have changed since Google checked it, so the person uses the email code.
- **The code** lasts 10 minutes, accepts 5 attempts, works once, and is only kept as a hash. It only opens a session from the screen that asked for it, which keeps a random key and sends its hash, as for Google: each screen has its own code and its own attempts. A visitor asks for one code every 30 seconds, 5 per hour and 10 per day at most for the same address, and an address receives 30 per day at most, wherever they are asked. A visitor is the network that the request comes from, kept as a hash with the code. The whole app sends 50 a day, because the free offer of Resend gives 100, shared with Movie Picker. The invitation link sends 30 of them at most, so that invented addresses cannot keep the members out: after that, only a member still receives a code. The answer says so to everyone who holds the link, without looking at who has an account. Someone who creates several accounts with the link could still use up the other 20. When the wait exceeds an hour, the app says so and points to Google. A code that no email carried opens nothing.
- **The email address is not kept in clear text**: a hash made with a secret key is enough to find the account, whether the member uses Google or the code. A second hash names the mailbox, the address without its `+tag` and, for Gmail, without its dots. It only serves to refuse a new account to someone suspended or excluded, never to find a member. One exception: the address that Google gives waits, encrypted, in the return that the app exchanges within 2 minutes. Its key comes from the single-use code, which the database does not have. The exchange erases it, and the following night if nobody came for it.
- **The beta is private**: a secret invitation link, `/?invitation=<code>`, which Adrien switches off by changing the code. A member reads the code from `GET /me/invitation` and sends it on their profile link, `/<username>?invitation=<code>`. Without it, the home screen shows "Bêta privée". Members still sign in without it, and an admin creates their account without it. A stranger gets the same answer as a member, after the same 2 seconds, but no email, so that nobody can find out who has an account. For the same reason, a member without the link is not told when the email could not leave.
- **A passkey** opens the account of the member who created it, and never creates one. The phone signs a challenge valid for 5 minutes, which works once, and the API keeps the public key only. The app offers to create one once, after another sign-in, and the settings list them. See [0071](adr/0071-sign-in-with-a-passkey.md).
- **First sign-in**: the API answers "profile to create", and the app opens the screen. The person has 30 minutes to finish it. Until then the cookie carries a sign-up, which opens nothing else. The session replaces it once the profile exists, and lasts 180 days.
- **Signed-in devices**: the settings list the open sessions of the member, and close the others, one by one or all at once. A member has 10 at most: an eleventh closes the one whose last day of use is the oldest. See [0040](adr/0040-signed-in-devices.md).
- **An email warns about a new device**, when the member is still signed in on another one and joined more than a day ago. Three a day for a member and 10 a day for everyone, beside the 50 codes, so that the alerts never use up the sign-ins. The API waits 5 seconds at most for it, and an email that fails never stops a sign-in. A sign-in with a passkey sends none, since no address comes with it. See [0044](adr/0044-email-about-a-new-device.md).
- **Admin**: a list of email addresses in the server configuration, `Admin__Emails`, compared by their hash. Nothing in the database allows anyone to become an admin. The admin opens with a code of an authenticator app, for 12 hours, and a sensitive action asks for one of less than 15 minutes, see [0048](adr/0048-second-check-for-the-admin.md).
- **Claude**: the admin lets it fill the blanks of the catalog from a chat, for 30 days, at `/api/mcp`. It never knows which member sent what. A blank that it fills has a source and can be taken back, and a value already there stays, see [0049](adr/0049-claude-fills-the-catalog-from-a-chat.md). It also approves an addition, with what the can shows otherwise, corrects a barcode or merges two beers, alone when the beer and its barcode are both proven, 40 times a day at most, and each time leaves a line in the admin, see [0057](adr/0057-claude-repairs-the-catalog-after-a-yes.md) and [0065](adr/0065-claude-repairs-the-catalog-alone.md). It writes the series, and rewrites or deletes them after a yes, without a line in the admin, see [0063](adr/0063-series-of-chosen-beers.md).

**The iPhone risk**: from an installed app, Google opens in another window, and the session may not come back to the app. To be tried on a real iPhone before the beta. If it blocks, the iPhone keeps the email code, which does not have this problem.

---

## 9. The front end

**The addresses**

| Address | Content |
|---|---|
| `/` | Home. A signed-in member goes straight to their collection. Its preview in a conversation is written in `index.html` |
| `/app/...` | All the screens that need an account, and the ones that lead to it: email, code, new profile |
| `/adrien` | A member's public profile. The API serves this page, so that WhatsApp shows a preview. With an invitation in the address, the preview says who invites |
| `/beers/<id>` | The public page of a beer, with its totals and no name. The API serves it too, for the same preview |
| `/privacy`, `/legal` | Public pages |

Keeping everything under `/app` prevents a username from one day taking the address of a screen. What remains forbidden is a short list of words and the names that end like a file, checked by a test. The names that would pass for the app or its admin, such as `Support` or `Decaps`, are refused too, however they are accented, spaced out with punctuation or written with digits. Whoever had one before keeps it. A username cannot end with a dot either: messaging apps leave it out of the link.

**The features**

| Feature | Content | May use |
|---|---|---|
| `beers` | Crimped frame, thumbnail, beer page | nothing |
| `collection` | Cards, list, sorting, filters, rating, taste, deletion, a beer that only friends have, sending a beer | `beers`, `outage` |
| `breweries` | The wall of the breweries, and the page of one | `beers`, `collection`, `friends` |
| `series` | The series and the formats to complete on their shelves, a category, one series, the shelves of another member, the ones that a new beer moves on | `beers`, `breweries`, `collection`, `friends`, `map`, `notifications`, `profile` |
| `map` | The map of the breweries, and those of a place or a country | `beers`, `breweries`, `collection`, `friends` |
| `scan` | Camera, code by hand, results | `beers`, `collection`, `identify`, `account`, `series` |
| `identify` | Photo, name, format, blocked additions | `beers`, `account` |
| `friends` | Friends, leaderboard, activity feed, a member's profile, with the comparison, their collection and their cans, the blocked members | `beers`, `account`, `collection`, `extras`, `notifications`, `profile` |
| `notifications` | The bell and the rows of the notifications received | `beers` |
| `profile` | My profile, favorites, sharing | `beers`, `collection`, `account`, `notifications`, `outage` |
| `account` | Arrival, sign-in, settings, language, theme, notifications, installation, account deletion | `beers` |
| `strikes` | The strikes that a member received | `account` |
| `feedback` | Sending an idea, a problem or a question | `account`, `friends` |
| `tools` | The facts about alcohol and the calculators | `account`, `beers`, `collection`, `friends` |
| `game` | The caps to stack, on a canvas. `round.ts` and `surprises.ts` hold the rules without drawing anything | `collection` |
| `admin` | To check, to complete, create, correct, merge, split, the breweries, a member's additions, reports, the feedback of the members, the access of Claude and what it wrote | `beers`, `breweries`, `account`, `friends`, `identify` |

**Rules**

- **Dark mode is planned from the very first tokens.** Adding it afterwards would cost much more. It follows the phone, or the choice that the member made on this device. `public/opening.js` applies that choice before the first paint, because the app starts too late to avoid a flash of the other theme.
- **The phone never waits for one thing before it asks for the next.** The same `public/opening.js` runs before the code of the app arrives: it wakes the server and the database, and asks for the texts in the language of the phone, whose file the build writes in the page. The two first pages, the home and the collection, come with the code of the app.
- **Someone who comes with the invitation sees the home at once**, while the server says whether they are already a member. Without an invitation in the phone, the opening screen waits for that answer: the home would tell a member that the beta is private.
- **The foam and the crimped edges are single SVG outlines written in the page**, not hundreds of shapes. They take the colors of the theme, which an exported image cannot do.
- **A new version shows by itself.** The app looks for it when it opens and when it comes back on the screen. It reloads at once if nobody has touched it since, and otherwise on the next page, or when the member leaves the app. Leaving or coming back only reloads the pages of the bottom bar, at the top, without an open panel, and never over unsaved work: a reload loses the place in a list.
- **A smoothness check**: 200 beers on screen on the OnePlus, without stutter.

**The limits to hold**

| Measure | Limit |
|---|---|
| JavaScript on first load | 200 KB compressed, about 186 today for a member. `build.spec.ts` measures it. What only the other screens share goes to files of its own, named `Later`, sorted by the build from the imports of the first screens and of the texts. Error tracking, 32 KB more, arrives beside it and is not counted |
| Files of a version | 150, about 140 today. Chrome downloads them three at a time during an update, so their number decides how long a phone waits. `vite.config.ts` gathers the shared code by feature, and a file such as `adminPages.ts` gathers small pages that the routes load together |
| Weight of an answer | compressed by the API itself, because neither Cloud Run nor Firebase Hosting does it: measured online on 2026-12-29 |
| Answer to a scan, server awake | less than a second |
| Wake-up when the app opens | about a second: 0.8 and 0.9 seconds measured online after a pause, 0.09 once awake. The check of Google Cloud calls the API every five minutes, so it is mostly the database that sleeps |
| First visit with the invitation | the home within 2 seconds on a slow 4G, 0.7 on a good one, server asleep or not, on a simulated phone four times slower than a computer |
| Opening once installed | the collection in 0.6 second on the same phone, from the copy that it keeps |
| Wait for an answer of the server | 20 seconds, or a minute when a photo is sent, then the app says that it does not answer and offers to try again |
| Phones | iOS 17.5 and Chrome 123 at least, because of `light-dark()`. `public/opening.js` sends an older one to `old-phone.html`, a page without any code that says which version it needs |

---

## 10. Hosting and delivery

- **Two environments**: the workstation, and production. No permanent staging.
- **Pushing deploys nothing.** We deploy by hand from GitHub Actions, when the verification is green.
- **Order of a deployment**: Docker image, database migration by the `migrate` command of that image, new API version without traffic, check, switch, then front end, and a check of the site from outside. A new version waits for a backup before the migration, see [0035](adr/0035-adrien-approves-each-version.md).
- **Every delivery has a number**, and rolling back means redeploying the previous number. A migration therefore stays compatible with the previous version. See [0018](adr/0018-numbered-versions.md).
- **CI and Terraform**: the setup and the buttons are in [infra](../infra/README.md), the reasons in [0016](adr/0016-ci-cd-github-actions.md) and [0017](adr/0017-infrastructure-in-terraform.md).
- **No account key** in GitHub: identity federation, as on Movie Picker.
- **Region**: Cloud Run in Belgium (lowest price), Neon in Frankfurt.

**Four traps identified**

| Trap | Answer |
|---|---|
| An availability check every 5 minutes would keep Neon awake: about 180 compute hours per month for 100 free ones, and the database gets blocked. | `/health` does not touch the database. Only opening the app calls `/health/ready`, which wakes it up. A connection that Neon closed while asleep is opened again, two attempts at most, so that an outage is said in seconds. |
| On the free plan, Neon stops the database once its 100 compute hours are used, until the first of the month. | The compute stays at the smallest size, 0.25 CU: 100 hours then last 400 hours awake, 13 a day. An email leaves at 70 and at 90 hours, once the key of Neon is in place, see [0042](adr/0042-google-watches-the-backup-and-the-database.md). |
| Neon also stops it once 5 GB were sent in the month. | An email leaves at 3.5 and at 4.5 GB, see [0070](adr/0070-every-way-the-database-stops.md). |
| Everyone opens the app at the same moment, and a quarter of a processor has to serve a hundred connections. | Each instance of the API opens 10 at most, and the other calls wait their turn. In a local trial with 20 members at once, the slowest answer went from 5.3 to 1.9 seconds. |
| `/health` stays green while the database is stopped. | The first opening of the app that finds no database sends an email, see [0070](adr/0070-every-way-the-database-stops.md). |
| GitHub starts the scheduled workflows hours late, and turns them off after 60 days without activity. | Google Cloud watches from outside: an email leaves when no backup was kept for a day and a half. |
| On the free plan, Neon can only go back 6 hours. | Two backups per day in Cloud Storage, restored elsewhere before it is kept for 30 days. Restoring is one command, see [infra](../infra/README.md). |
| The Movie Picker headers block the camera and the Google sign-in window. | Adapt them: camera allowed, `same-origin-allow-popups`. |
| The free Cloud Run quota is shared per billing account, so with Movie Picker. | 2 instances at most, and a budget alert at €1. |

---

## 11. Security and personal data

- **Permissions**: [a matrix](access-matrix.md) says who can do what, route by route, and the tests replay it. See [0019](adr/0019-access-matrix.md).
- **Limits**: photo weight, 30 additions and 20 feedback messages per member per day, and the calls of a session and of an address, see [0039](adr/0039-limit-the-calls.md).
- **Secrets**: in Secret Manager in production, in the .NET user secrets on the workstation.
- **What we keep**: username, description, photo, collection, ratings, tastes, the beers sent, the feedback sent, the notification address of a phone that asked for them, for a day who followed you or raised a glass to you, so that the same gesture notifies you once, for 30 days the notifications you received and whether you saw them, the kinds of notifications you muted, for two days at most the hash of the internet address that asked for a sign-in code, and for each open session the type of device, the browser and the day of the last visit, and for each passkey its identifier, its public key, its manager, the device that created it, the day it was created and the day of its last use. No email address in the database, except the encrypted one of a Google sign-in under way, no location, no date of birth.
- **A suspended account** is hidden from everyone at once, and deleted 30 days later by the `erase-expired` command. The hash of its address stays for one year, to refuse a new sign-up.
- **Deleting your account** erases the collection, the photos, the follows, the cheers given and received, the trace of their notifications, the notifications received and those they caused, the kinds muted, the beers sent and received, the feedback, the sessions with their notification address, the passkeys, and the sign-ups. The codes sent stay for two days at most as a hash, and the dates of the alerts without a name, because the sending limits count them. The entries added to the catalog stay with their photo, without a name.
- **Downloading your data**: the settings give the profile, the collection, the ratings, the hearts, the tastes and the formats in a spreadsheet that the app makes on the phone, see [0047](adr/0047-member-data-in-a-spreadsheet.md). The rest is given on request, at the contact address.
- **Beer photos**: they go through our sessions with Claude, so through Anthropic, to prepare the entries.
- **Usage measurement**: queries on our own database, without a tracker. So no cookie banner to plan for that.
- **Error reports**: they go to Sentry, in Germany, with the version, the page and the technical cause. They hold no member, no IP address, no cookie, no typed text, no parameter of an address and no username: an address that holds one says `someone` instead, and nothing leaves while the app works.
- **Privacy and Legal notice**: two public pages, linked from the home and the settings. They name every service that receives data, so a new service, or a new kind of data, changes the Privacy page in the same pull request. Claude drafted them and Adrien approved them, but it is not legal advice.

---

## 12. The tests

| Level | What we check |
|---|---|
| Domain | Levels, formats, codes, merge rules |
| API on a real Postgres | Every route, permissions, repeated scans, merging, undone deletion |
| Components | Every building block, in light and dark, accessibility included |
| Browser | The screens with a fake API: scan, contrast, removal, headers of the site online |
| Complete journeys | Nine journeys on the whole app, with the real API and a real Postgres: arrival, new beer, unknown beer, rating and deletion, following a friend, sending a beer, sending feedback, admin, Claude |
| Going back | The API of the last published version reads and writes in the database that the journeys left |
| Real phone | Mandatory at the end of every stage |

Email sending is replaced by a test double in the automated tests, which therefore do not depend on the network. The complete journeys read the sign-in codes in the log of the API.

---

## 13. The tools to create

| Tool | Role | When |
|---|---|---|
| Catalog preparation | Read our photos of barcodes and labels, write the entries, flag doubts | Stage 1 |
| Photo batches | Download the queue, cut out, correct, show a contact sheet, publish in two sizes | Stage 1, then 4 for the queue |
| Additive import | Add beers without touching what exists | Stage 4 |
| Backup and restore | One command for each | Stage 3 |
| Admin page | Check, correct, merge, handle a report | Stages 5 and 6 |

---

## 14. The costs

Estimate for 100 active members. Prices were recorded on 2026-12-23.

| Item | Per month |
|---|---|
| Cloud Run, Neon, Firebase Hosting | €0, below the free quotas |
| Photos: storage and reads | less than $0.50 |
| Sign-in emails | €0, below Resend's free quota |
| Domain name | one payment per year, price to be checked with OVH |

---

## 15. Languages

> Approved on 2026-12-24, see [0009](adr/0009-several-languages-from-the-start.md).

**The database and the API store codes. Only the front end speaks a language.**

| Data | Stored as | Displayed by |
|---|---|---|
| Name and brand of a beer | text, never translated | as is |
| Style, color, format | code from a closed list | the language file |
| Country of origin | two-letter code | `Intl.DisplayNames` |
| Alcohol content, volume, dates | number, UTC date | `Intl` |
| API error | stable code | the language file |
| Username and description | the member's text | as is |

Six texts show without the app: the email with the code, in the language that the app asks for, the email about a new device and the notifications, in the one of the member, the preview of a profile link, in the one that the member had when they joined, and the previews of a beer link and of the home, in French, since nobody knows who will read them.

---

## 16. The workstation, Claude and the variables

> Approved on 2026-12-24, see [0013](adr/0013-local-environment-with-aspire.md) and [0014](adr/0014-claude-code-project.md).

**On the workstation and online, nothing has to be filled in**: `pnpm dev` starts with harmless values. Only trying Google sign-in requires a real identifier, kept outside the repository in the .NET user secrets of the AppHost: `dotnet user-secrets set Auth:Google:ClientId <identifier> --project apps/api/src/Decaps.AppHost`, and the same for `Auth:Google:ClientSecret`.

| Variable | Used for | Secret | In production |
|---|---|---|---|
| `ConnectionStrings__Decaps` | the database | yes | Secret Manager |
| `Auth__Google__ClientId` | Google sign-in | no | `appsettings.json` |
| `Auth__Google__ReturnAddress` | where Google sends the person back | no | `appsettings.json` |
| `Auth__Google__ClientSecret` | Google sign-in | yes | Secret Manager |
| `Auth__EmailHashKey` | the email hash, and the key that signs the notifications | yes | Secret Manager |
| `Admin__Emails` | the email addresses of the admins, separated by commas | yes | Secret Manager |
| `Beta__InvitationCode` | the invitation link | yes | Secret Manager |
| `Email__ResendApiKey` | sending the emails | yes | Secret Manager |
| `Email__From` | the sender, on a domain that Resend has verified | no | `appsettings.json` |
| `Photos__Bucket` | the photo storage | no | Terraform |
| `Photos__EmulatorUrl` | the emulator of the photo storage, on the workstation | no | absent |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | the collector of traces and logs, optional, set by Aspire on the workstation | no | absent |
| `App__PublicUrl` | the address of the app, for the pages that a link opens | no | `appsettings.json` |
| `Sentry__Dsn` | error tracking of the API, off without it | no | Terraform |
| `VITE_SENTRY_DSN` | error tracking of the front end, off without it | no | GitHub variable, read by `Deploy` |

**Rules**

- The API checks its variables at startup and refuses to start if one is missing.
- A secret never goes through the repository, a conversation with Claude or an online environment. Adrien sets it himself.
- Adding a variable means adding its line here in the same commit.

---

## Sources

- Neon: [free plan limits](https://neon.com/faqs/free-plan-limits-and-quotas), [history window](https://neon.com/docs/introduction/history-window).
- Google Cloud: [Cloud Run](https://cloud.google.com/run/pricing), [Cloud Storage](https://cloud.google.com/storage/pricing).
- Firebase: [pricing](https://firebase.google.com/pricing), [Hosting with Cloud Run](https://firebase.google.com/docs/hosting/cloud-run).
- Resend: [sending limits](https://resend.com/docs/knowledge-base/resend-sending-limits).
- .NET: [support policy](https://dotnet.microsoft.com/platform/support/policy).
- Browsers: [barcode detection](https://caniuse.com/mdn-api_barcodedetector), [WebP encoding](https://caniuse.com/mdn-api_htmlcanvaselement_toblob_type_parameter_webp), [separate storage of PWAs on iPhone](https://bugs.webkit.org/show_bug.cgi?id=181849), [magic links in a PWA](https://intercom.help/progressier/en/articles/10433517-can-you-use-magic-links-in-a-pwa).
- Cloudflare R2: [pricing](https://developers.cloudflare.com/r2/pricing).
