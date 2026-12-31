# Architecture decisions

One file per decision that shapes Décaps': why it came up, what is chosen, what is ruled out, and what the choice costs.

**A decision that changes is not rewritten.** A new file replaces it, and the old one moves to the "Replaced by" status. Product choices stay in [PLAN.md](../PLAN.md).

| No. | Decision | Status |
|---|---|---|
| [0001](0001-pwa-rather-than-native-app.md) | A PWA rather than a native app | Accepted |
| [0002](0002-hexagonal-dotnet-api.md) | A hexagonal .NET 10 API, one project per layer | Accepted |
| [0003](0003-postgres-on-neon.md) | Postgres on Neon | Accepted |
| [0004](0004-cloud-run-and-firebase-hosting.md) | Cloud Run and Firebase Hosting, on the same address | Accepted |
| [0005](0005-generated-openapi-contract.md) | A generated OpenAPI contract, never written by hand | Accepted |
| [0006](0006-own-catalog.md) | A catalog of our own, Open Food Facts only for tests | Replaced by 0020 |
| [0007](0007-no-ai-in-the-app.md) | No AI in the app | Accepted |
| [0008](0008-sign-in-handled-by-the-api.md) | Google or an email code, with a session handled by the API | Accepted |
| [0009](0009-several-languages-from-the-start.md) | Several languages from the start | Accepted |
| [0010](0010-design-system-in-the-code.md) | A design system in the code, without Storybook | Accepted |
| [0011](0011-neutral-identifiers.md) | A neutral identifier for every beer | Accepted |
| [0012](0012-computed-counters.md) | XP, level and leaderboard computed on read | Accepted |
| [0013](0013-local-environment-with-aspire.md) | A workstation that starts with one command, with Aspire | Accepted |
| [0014](0014-claude-code-project.md) | A Claude project, with the rules in the repository | Accepted |
| [0015](0015-checked-code-rules.md) | Code rules checked by the tools | Accepted |
| [0016](0016-ci-cd-github-actions.md) | A full CI, and deployment by button | Accepted |
| [0017](0017-infrastructure-in-terraform.md) | All the infrastructure in Terraform | Accepted |
| [0018](0018-numbered-versions.md) | A number for every version, from the start | Accepted |
| [0019](0019-access-matrix.md) | An access matrix replayed by the tests | Accepted |
| [0020](0020-no-open-food-facts-data.md) | A catalog made from zero, without Open Food Facts anywhere | Accepted |
| [0021](0021-release-from-github.md) | A release from GitHub, approved from a phone | Replaced by 0023 |
| [0022](0022-screens-move-with-react.md) | Screens that move with the view transitions of React | Accepted |
| [0023](0023-release-when-ready.md) | A version goes online as soon as it is ready | Replaced by 0035 |
| [0024](0024-notifications-by-web-push.md) | Notifications by web push, without a new secret | Accepted |
| [0025](0025-first-times-give-xp.md) | First times give XP | Accepted, its values changed by 0086 |
| [0026](0026-badges-change-with-the-level.md) | Badges change with the level | Accepted |
| [0027](0027-breweries-and-stories.md) | Breweries and stories | Accepted |
| [0028](0028-raise-a-glass-to-a-new-beer.md) | Raise a glass to a friend's new beer | Accepted |
| [0029](0029-limit-new-beers.md) | A limit on the new beers of a member | Accepted |
| [0030](0030-a-scan-reads-a-button-adds.md) | A scan reads, a button adds | Accepted |
| [0031](0031-send-a-beer-to-a-friend.md) | Send a beer to a friend | Accepted |
| [0032](0032-strikes.md) | Strikes for abuse | Accepted |
| [0033](0033-merge-in-parallel.md) | Pull requests merge without waiting for each other | Accepted |
| [0034](0034-simulated-cases.md) | Simulated cases for the admin | Accepted, completed by 0085 |
| [0035](0035-adrien-approves-each-version.md) | Adrien says yes to each version before it goes online | Accepted |
| [0036](0036-release-from-a-frozen-commit.md) | A version leaves from a frozen commit, while the others merge | Accepted |
| [0037](0037-gather-on-next.md) | Until the beta opens, the changes gather on `next` and are tested together | Accepted |
| [0038](0038-entries-from-public-sources.md) | Common beers entered in advance, from public sources | Accepted |
| [0039](0039-limit-the-calls.md) | A limit on the calls of a phone and of an address | Accepted |
| [0040](0040-signed-in-devices.md) | A member sees and closes their sessions | Accepted |
| [0041](0041-blood-alcohol-estimate.md) | The blood alcohol estimate stays on the phone and never clears anyone to drive | Accepted |
| [0042](0042-google-watches-the-backup-and-the-database.md) | Google Cloud watches the backup and the hours of the database | Accepted |
| [0043](0043-versions-without-asking-until-the-beta.md) | Until the beta opens, versions go online without asking | Replaced by 0091 |
| [0044](0044-email-about-a-new-device.md) | An email about a new device, within a limit | Accepted |
| [0045](0045-discover-a-beer-of-the-catalog.md) | The first member who adds a beer of the catalog discovers it | Accepted, its XP changed by 0086 |
| [0046](0046-ask-members-for-missing-photos.md) | Members send the photo that a beer of the catalog misses | Accepted, completed by 0087 and 0096 |
| [0047](0047-member-data-in-a-spreadsheet.md) | Members download their data in a spreadsheet made on the phone | Accepted |
| [0048](0048-second-check-for-the-admin.md) | The admin asks for a second check | Accepted |
| [0049](0049-claude-fills-the-catalog-from-a-chat.md) | Claude fills the catalog from a chat, with a source and an undo | Accepted, completed by 0057 and 0065 |
| [0050](0050-a-copy-of-the-collection-on-the-phone.md) | A copy of the collection on the phone, to read it without a network | Accepted |
| [0051](0051-count-what-gets-used-without-names.md) | Count what gets used, by week and without names | Accepted |
| [0052](0052-one-good-photo-checked-on-the-phone.md) | One good photo, guided and checked on the phone | Accepted, completed by 0097 |
| [0053](0053-a-wish-list-that-empties-itself.md) | A wish list that empties itself | Accepted |
| [0054](0054-one-press-adds-the-beer-and-its-opinion.md) | One press adds the beer and its opinion | Accepted, completed by 0082 |
| [0055](0055-one-photo-per-format.md) | One photo for each format of a beer | Accepted |
| [0056](0056-block-a-member.md) | A block hides two members from each other | Accepted |
| [0057](0057-claude-repairs-the-catalog-after-a-yes.md) | Claude repairs the catalog after a yes in the chat | Accepted, the yes replaced by a proof in 0065 |
| [0058](0058-ask-for-one-missing-fact.md) | The page of a beer says what it misses, and a scan asks for one fact | Accepted |
| [0059](0059-cans-that-are-not-beers.md) | Cans that are not beers have a shelf of their own | Accepted |
| [0060](0060-hide-the-name-of-an-unchecked-beer.md) | The name of a beer stays hidden from the others until it is checked | Accepted |
| [0061](0061-keep-what-was-seen-on-the-phone.md) | Keep the photos and the screens already seen on the phone | Accepted |
| [0062](0062-thank-who-completes-a-page.md) | A right fact earns XP once, and the page thanks its author | Accepted |
| [0063](0063-series-of-chosen-beers.md) | Series of chosen beers | Accepted |
| [0064](0064-members-add-the-cans.md) | Members add the cans that are not beers, and the admin checks them | Accepted |
| [0065](0065-claude-repairs-the-catalog-alone.md) | Claude repairs the catalog alone, with a proof | Accepted, completed by 0097 |
| [0066](0066-map-of-the-breweries.md) | Map of the breweries | Accepted, completed by 0077 |
| [0067](0067-formats-still-to-find.md) | Formats still to find, from the known barcodes | Accepted |
| [0068](0068-pages-by-section.md) | Pages by section, five questions in the bottom bar | Accepted, completed by 0077 |
| [0069](0069-adrien-chooses-each-screen.md) | Adrien chooses each screen among two or three versions | Accepted |
| [0070](0070-every-way-the-database-stops.md) | An email for every way the database stops, and two backups a day | Accepted |
| [0071](0071-sign-in-with-a-passkey.md) | A member signs in with a passkey | Accepted |
| [0072](0072-notifications-in-the-app.md) | Notifications stay in the app for 30 days | Accepted |
| [0073](0073-a-finished-series-stays-finished.md) | A finished series stays finished | Accepted, its display comes later |
| [0074](0074-a-beer-written-ahead-is-found-by-its-first-scan.md) | A beer written ahead is found by its first scan | Accepted |
| [0075](0075-a-leaderboard-of-the-world.md) | A leaderboard of the world | Accepted, completed by 0081 |
| [0076](0076-mute-a-kind-of-notification.md) | Mute a kind of notification | Accepted |
| [0077](0077-a-wall-of-breweries.md) | A wall of breweries, and a page of its own for the map | Accepted, completed by 0080 |
| [0078](0078-every-collection-of-a-member-is-open.md) | Every collection of a member is open to the others | Accepted |
| [0079](0079-the-icon-of-the-app-counts-what-is-new.md) | The icon of the app counts what is new | Accepted |
| [0080](0080-the-logo-of-a-brewery.md) | The logo of a brewery, on its beer mat | Accepted |
| [0081](0081-leaderboards-by-statistic.md) | Leaderboards by statistic | Accepted |
| [0082](0082-the-celebration-comes-with-the-scan.md) | The celebration comes with the scan | Accepted |
| [0083](0083-joke-about-what-is-not-a-beer.md) | Joke about what is not a beer | Accepted |
| [0084](0084-open-on-the-phones-stuck-on-ios-16.md) | Open on the phones stuck on iOS 16 | Accepted |
| [0085](0085-the-test-cases-stay-off-the-site.md) | The test cases stay off the site online | Accepted |
| [0086](0086-slower-levels.md) | Slower levels, and less for the first to arrive | Accepted |
| [0087](0087-ask-for-another-photo.md) | A photo that cannot be cut out is taken again | Accepted |
| [0088](0088-a-page-leads-out-of-the-browsers-of-other-apps.md) | A page leads out of the browsers of other apps | Accepted |
| [0089](0089-a-can-written-ahead-is-found-by-its-first-scan.md) | A can written ahead is found by its first scan | Accepted |
| [0090](0090-one-window-offers-to-install-the-app.md) | One window offers to install the app | Accepted |
| [0091](0091-versions-without-asking-during-the-beta.md) | During the beta, versions go online without asking | Accepted, for the whole beta |
| [0092](0092-one-notification-for-approvals-that-follow-each-other.md) | One notification for approvals that follow each other | Accepted |
| [0093](0093-uncap-what-is-new.md) | Uncap what is new when the app opens | Accepted |
| [0094](0094-claude-checks-the-cans-that-are-not-beers.md) | Claude checks the cans that are not beers | Accepted |
| [0095](0095-cut-out-the-photos-from-anywhere.md) | The photos are cut out from anywhere | Accepted |
| [0096](0096-members-suggest-a-better-photo.md) | Members suggest a better photo of a beer | Accepted |
| [0097](0097-an-optional-photo-of-the-back.md) | An optional photo of the back of an unknown beer | Accepted |

## Format

```markdown
# NNNN Title

- Status: Proposed, Accepted, or Replaced by [NNNN](NNNN-title.md)
- Date: YYYY-MM-DD

## Context
## Decision
## Alternatives ruled out
## Consequences
```
