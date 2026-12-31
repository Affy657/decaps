# Changelog

What changes in Décaps', version by version, without jargon. The numbers follow [decision 0018](docs/adr/0018-numbered-versions.md). What waits for the next version is in [changes](changes/README.md).

## [0.62.0] - 2026-12-31

### Added

- **A photo of the back of a new beer**, right after the front and never required: the barcode, the strength and the brewery are printed there, so the beer is checked faster.

## [0.61.0] - 2026-12-31

### Added

- **A better photo of a beer**: the page that suggests a change also takes a photo, even when the beer already has one. The current photo stays until the new one is checked and ready.

### Changed

- **The home says when the invitation is missing**: without one, it first asks whether you have an invitation or an account. The link that a friend sent can be pasted, and a Google account that is not known yet leads there too.

## [0.60.0] - 2026-12-31

### Added

- **The photos of the members no longer wait for a computer**: Claude cuts them out, publishes the good ones and asks for another when none is, from a chat.

## [0.59.0] - 2026-12-31

### Added

- **Claude corrects the energy drinks of the catalog**: from a chat, it lists them all with their barcodes, and corrects a name or a format, even once the can is approved.

## [0.58.0] - 2026-12-31

### Added

- **Claude checks the energy drinks too**: from a chat, it lists the cans that members send, looks at their photo, corrects their name and their format, then approves them.
- **Uncap what is new**: when the app opens after an approval, a cap to tap shows the XP earned, the level that rises and what your friends did.

### Changed

- **The form of a new beer says which fields are optional**: the variant, the strength, and the brewery or the country.
- **In the admin, the beers that we entered ourselves and that nobody scanned yet have their own list**, "Bières à trouver", so that they no longer hide what the members added in "Bières à compléter".

## [0.57.1] - 2026-12-31

### Changed

- **A single notification for several approvals**: when beers, photos or facts that you sent are approved one after the other, your phone rings once, about ten minutes after the last one.
- **The beers already in the catalog show above the keyboard**: the name goes up to the top of the screen as soon as they appear.
- **Every beer of the brand shows under the name of a new beer**, instead of five at most, even when its variant is written another way.

## [0.57.0] - 2026-12-31

### Added

- **A can of energy drink that we entered ourselves waits for its first scan**, like a beer that nobody found yet: the first member who scans it takes its photo.
- **A page that leads out of Instagram, Messenger and the like**: one touch opens the invitation in the browser of the phone, where Google sign-in and the installation work.
- **A window offers to install the app** on the phone, once the tour is over. Closed, it comes back a single time, a week later.

### Fixed

- **The format follows the photo**: a beer photographed as a can starts on the cans, and a Red Bull starts on its slim can of 25 cl.
- **An invitation opened in Instagram or Messenger is no longer lost** when the page is then opened in the browser of the phone.

## [0.56.0] - 2026-12-31

### Added

- **Take a poor photo again**: when your photo of a beer cannot be cut out, a label on it says so and opens the camera. Until the new one arrives, the others see the beer without a photo.

## [0.55.6] - 2026-12-31

### Changed

- **Twice as many new beers until January 7**: 10 in 10 minutes, 16 in an hour, 30 in 4 hours and 60 in 24 hours, so that the first members can fill their collection.
- **Levels are earned more slowly**: a beer that nobody had gives 5 XP more instead of 20, a first color or a first style 5 instead of 10, and each level costs 15 XP more than the previous one.

## [0.55.5] - 2026-12-31

### Changed

- **A clearer picture for the albums on the profile**: a wooden crate, empty at first, that holds its bottles once an album is complete.

## [0.55.4] - 2026-12-31

### Removed

- **The blue flask**: the test cases of the admin leave the site online. They stay in the app started on a computer.

## [0.55.3] - 2026-12-31

### Fixed

- **Leaderboard of the world, in the blue flask**: the simulated ranking now follows the chosen statistic and agrees with the rank it announces.

### Removed

- **The brown bottom bar of the blue flask**: Adrien tried it and keeps the white one.

## [0.55.2] - 2026-12-31

### Fixed

- **Fewer surprises**: a double tap no longer closes a sheet or removes a whole beer, a search finds "saint-omer" with its hyphen, nobody is first with nothing, photos come back with the network, and the camera wakes up after the phone was locked.

## [0.55.1] - 2026-12-31

### Changed

- **Open on older iPhones**: from iOS 16.4 instead of 17.5, so an iPhone 8 or an iPhone X can use the app. The welcome tour, the feedback form and the choice of the favorites also fit small and sideways screens.

### Fixed

- **A smoother arrival**: a code that left while the network dropped can still be typed, the home says where to go with an account, the iPhone steps say to sign in again in the installed app, and Google stays away from the browsers of Messenger and Instagram, where it refuses to open.
- **Steadier additions**: the first times and the tier of a beer show right after it is added, a tap on "Scan" no longer drops a beer being sent, and a product that is not a beer keeps its joke when the limit is reached.

## [0.55.0] - 2026-12-30

### Added

- **A joke for what is not a beer**: scanning a book, a shampoo, some pasta or a bottle of water shows it crossed out, with a short joke. One button adds it anyway when it is a beer.

### Changed

- **One page after a scan**: the celebration plays as soon as a new beer or a new format is read, with its level and its XP. One button adds it and opens the page of the beer.

## [0.54.0] - 2026-12-30

### Added

- **Leaderboards by statistic**: a button ranks your friends or the world by beers, formats, level, complete albums, breweries, countries, styles or beers that nobody had before.

## [0.53.2] - 2026-12-30

### Changed

- **A new cap game**: caps fall in rows, and a queue at the top shows which color to catch, with the next ones. The surprises are gone, and the record starts again.

## [0.53.1] - 2026-12-30

### Changed

- **Texts that sound like a friend**: the explanations, the error messages and the welcome tour are rewritten in plainer words.

## [0.53.0] - 2026-12-30

### Added

- **A tour for new members**: after creating a profile, four pages show the scan, the albums, the friends and the levels. It can be skipped at any time.

## [0.52.0] - 2026-12-30

### Added

- **Bursts of caps**: they fly out of the line of an album that you complete, and out of the big cap when you gain a level.
- **Suggestions in the search**: type the start of a name, and the search offers the brand, then each name.

## [0.51.0] - 2026-12-30

### Added

- **The logos of the breweries** on their beer mats, on the wall, on the shelf and on the page of each brewery.
- **Your numbers count up**: the XP, the beers, the level and the rank run up from the last number you saw.
- **Liked and alcohol-free beers in one tap**: two shortcuts before the colors, above the collection.

### Fixed

- **The admin loads in its own shape**: lists, entries, reviews and figures wait at their place instead of a spinner.

## [0.50.0] - 2026-12-30

### Added

- **A mark on the icon of the app** while notifications are new: a number on iPhone, the dot of the phone on Android.
- **The screen stays on while you show your QR code**, on your profile and your invitation.

### Fixed

- **The profile, the albums and the breweries load in their own shape too**: levels, crates, coasters and map wait at their place, and nothing jumps when the answer comes.

## [0.49.0] - 2026-12-30

### Added

- **A wall of breweries**: each one on its beer mat, those you found first, and the map gets a page of its own.

### Changed

- **A bigger level bar**: it takes the whole width of its card, under the level and the XP left.
- **Every collection on the profile**: beers, formats, completed albums and oddities each open from the profile, yours and the ones of the other members, who now see your oddities too.

### Fixed

- **Pages load in their own shape**: the page of a beer, the friends, the leaderboards, the notifications and the settings show the outline of what is coming instead of a spinner.

## [0.48.4] - 2026-12-30

### Changed

- **The series are now called albums**, in the bottom bar and everywhere else.

### Fixed

- **A page keeps its shape when its beers arrive**: the collection, the extras, the favorites and the activity wait with their own buttons, rows and cards, crossed by a light, so nothing moves.

## [0.48.3] - 2026-12-30

### Changed

- **What you completed, on each shelf of the series**: the number next to a category counts the series you completed, and no longer how many there are.
- **Beers that nobody found yet show question marks**: their page and their place in a series keep the name and the brewery, and the photo, the color, the style and the strength wait for the first member who adds them.
- **The friends and the world each have their own leaderboard page**: each button of the friends tab opens its own.

## [0.48.2] - 2026-12-30

### Changed

- **The page of a beer tells about the beer first**: its taste, its formats and its brewery come before the friends who have it.
- **The cards turn cream in the dark theme**, instead of a bright white.

## [0.48.1] - 2026-12-30

### Changed

- **The screen before the camera shows a barcode**, so that you know what to scan.
- **The empty pages have their own picture**: a wanted poster, a counter bell, coasters or an empty crate.
- **The settings are sorted**: the app, your account, and the rest, instead of one long list.
- **Removing a Hors-série can is a small button**, no longer the largest one of its sheet.

## [0.48.0] - 2026-12-30

### Added

- **Notifications, kind by kind**: a page of the settings mutes the ones you do not want, among seven kinds. A muted one no longer rings, and stays in the bell.

### Changed

- **Every volume shows its bottle, its can or its keg** when you choose a format, the larger the taller.
- **The home puts Google first**, and the code by email becomes a small button below it.

## [0.47.0] - 2026-12-30

### Added

- **A leaderboard of the world**, next to the one of your friends, both on one page: the first places, and yours between your neighbors. It counts different beers, never drinks, and the settings let you leave it.

### Changed

- **Who you follow and who follows you open from your profile**, with their two counts, and the friends page starts with your ranks.
- **The profile of a friend looks like yours**, with their figures on one card, and reporting or blocking behind three dots.
- **The tools are on your profile**: the blood alcohol level, the price of a unit, the facts about alcohol, and the numbers to call when a friend is unwell.

## [0.46.0] - 2026-12-30

### Added

- **Try a brown bottom bar**: a switch in the blue flask of the admin paints it on this phone, on every page.

### Changed

- **Every "i" of the app opens a sheet from the bottom of the screen**, like the color or the style of a beer, instead of a brown bubble over the page.
- **The first scan of a beer that we wrote ahead asks for its photo**: it feels like any beer that nobody knew, and still lands in the right brewery and the right series.

### Fixed

- **A discovery stays one when we already had its page**: a member who adds a beer under another spelling keeps "Du jamais vu" once the admin joins it to a page that nobody had.

## [0.45.0] - 2026-12-30

### Added

- **Notifications in the app**: a bell on the series, the friends and the profile shows how many are new, and opens the ones of the last 30 days. A red dot on the profile tab tells it from every page.
- **Sign in with a passkey**, with the fingerprint, the face or the code of the phone, in place of a code by email. The app offers one after a sign-in, and the settings list them.
- **Touching a taste or the strength of a beer tells where it comes from**, in the same sheet as its color and its style: which beers have that taste, what makes a beer strong, and what alcohol-free means.

### Changed

- **The activity of your friends reads card by card**: one card for each friend and day, one line for each beer, and the number of people who raised their glass.
- **The collection is easier to sort**: one row of colors, one button to sort and filter that counts the active filters, and the beers and formats on one line.
- **More room for the content**: the titles and the buttons at the top of every page move up, right under the bar of the phone.
- **Photos of beers lose what the camera wrote in them**, such as the place, on the server too.
- **The profile opens on its figures**: beers, formats, average and oddities on one card, right under a level that takes a single line.
- **A clearer screen after a scan**: a bigger can on a real head of foam, then your rating, the XP on one card, and your friends below. The two buttons stay on one row.
- **The series stand on shelves**, one for each category, with the wish list and the map of the breweries right below.
- **A beer without a photo wears a label** in its own color, with its initials, instead of a black shape.
- **The names that would pass for the app**, such as Support or Decaps, can no longer be chosen as a username.
- **Touching the color, the style or the formats of a beer tells what they are**, in a sheet over its page. The sheet of a color or of a style leads to your beers that share it, and the pages of the styles are gone.

### Fixed

- **A notification opens what it tells**: a friend who tried your beer now leads to that beer, and a page already open shows what just happened.
- **A scan closed while it restarts stays closed**: it no longer comes back, nor shows a camera problem, behind the code you are typing.

## [0.44.0] - 2026-12-30

### Added

- **A phone too old for the app is told so**: a page names the version of iOS or Chrome that it needs, instead of a blank or broken screen.

### Changed

- **A lighter beer page**: the name comes before the volume, and everything below fits in three blocks: your rating, your friends, the beer. Removing a rating is now behind the three dots.
- **A sign-in code belongs to the screen that asked for it**, with its own attempts. A suspended account cannot be replaced with a variant of the same address.
- **The leaderboard, the activity and the lists of friends** stay fast with a hundred friends and big collections, and the app opens faster when everyone arrives at once.
- **A limit for the suggested changes**: 50 a day for a member, disputed codes included, and none while their additions are blocked.
- **Following, raising a glass or sending a beer answers sooner** when the notification service of a phone is slow: the app waits two seconds at most, down from five.
- **Two backups a day** instead of one, and an email as soon as the database stops answering.

### Fixed

- **A first visit on a bad connection no longer ends on a blank page**: the app loads again by itself, or offers a button to do it.
- **An update arrives sooner on the phone**: it downloads 51 fewer files, and a refused change that was sent again no longer holds it back.
- **A new beer has one discoverer only**, even when two members scan it at the same second.
- **One notification for one gesture**: following a member or raising a glass again within a day no longer notifies them twice.

## [0.43.2] - 2026-12-30

### Changed

- **Pages put back in order**: the series, the breweries and the wish list share a tab of the bottom bar, the activity joins the friends, and the tools move to the settings.

### Fixed

- **The light of the scan turns on with more cameras**: a camera that cannot focus continuously no longer refuses it.

## [0.43.1] - 2026-12-29

### Changed

- **The place of a brewery from a chat**: Claude can fill it, with its source, and the admin lists the breweries that miss theirs.

## [0.43.0] - 2026-12-29

### Added

- **Try a notification without a friend**: on the settings, the blue flask of the admin sends each real notification to the admin's own phones, five seconds later.

## [0.42.0] - 2026-12-29

### Added

- **Every format of a beer**: its page shows the formats still to find, and a filter of the series gathers the beers that have some.
- **A map of the breweries**: where your beers come from, the breweries that you found and those still to find, country by country. It opens from the profile.
- **Series by category**: brands, styles, travels and themes, with a search and a sort when there are many.

## [0.41.3] - 2026-12-29

### Changed

- **The blue flask follows the page**: the admin only sees the test cases of the page on show, and the scan sorts its own in four groups.

## [0.41.2] - 2026-12-29

### Changed

- **Claude approves what the members add**: from a chat, it approves a new beer or a new barcode once the photo and a shop agree, with the right name and the right format.

## [0.41.1] - 2026-12-29

### Changed

- **Claude settles the misread barcodes and the duplicates alone**: from a chat, it now sees the photo of an addition, and corrects or merges as soon as the photo, the barcode or a shop proves it.

## [0.41.0] - 2026-12-29

### Added

- **Add a can that is not a beer**: scan an energy drink that the app does not know, take its photo and give its name. It joins your oddities at once, and the admin checks it.

## [0.40.1] - 2026-12-29

### Fixed

- **Alcohol-free beers stand apart**: an unknown beer can be marked as alcohol-free, the app then offers no beer with alcohol in its place, and the admin cannot merge the two.

## [0.40.0] - 2026-12-29

### Added

- **Series of beers to complete**: every version of a beer, a brewery or a theme, with the beers that you have and those left to find. They open from the profile, and a new beer says which series it fills.
- **The oddities show at once, even without a network**: the shelf stays on the phone for a week at most, like the wish list, and says when it comes from memory.
- **Thank you for completing a page**: each fact earns XP once it is checked, only once, with a notification when a photo or a fact is accepted. The page of the beer names who completed it.

## [0.39.0] - 2026-12-29

### Added

- **The screens already seen show at once, even without a network**: friends, activity, wish list, beers and breweries stay on the phone for a week at most, and go away when the member signs out. The photos already seen stay too, and those of the members go away with the rest.

### Fixed

- **Buttons of the friends page**: a tap on them works even while the caps fall in front.

## [0.38.0] - 2026-12-29

### Added

- **What a page misses**: the page of a beer lists its missing strength, color, style and photo, and each one opens the right field. After an addition, the screen asks for one of them.
- **Cans that are not beers**: an energy drink of the catalog is greeted with a joke at the scan, and joins a shelf of its own, opened from the profile, with a rating and a heart. It gives no XP.
- **The name of an added beer waits for the check**: until then, the others see a beer being checked. Whoever added it, has it or scans it sees everything.

## [0.37.0] - 2026-12-29

### Added

- **Claude corrects barcodes and merges duplicates**: from a chat and after a yes, it replaces or moves a barcode, or merges two beers, 20 times a day at most. The admin page "Claude" lists each correction.

### Changed

- **Smoother on every phone**: a long collection opens, sorts and searches faster, the caps fall without jerks, and the game rests while nobody plays.

## [0.36.0] - 2026-12-29

### Added

- **Block a member**, from their profile: you no longer see each other in the app. The settings list who you blocked, to unblock them.

### Fixed

- **Each format of a beer keeps its own photo**: the photo of a bottle no longer stands for the can, and the page of a beer asks for the photo of the format that has none.

## [0.35.1] - 2026-12-29

### Changed

- **One step after a scan**: the stars, the taste and the XP to earn are there as soon as the beer is, and "Ajouter à ma collection" saves them all with it, for a new beer as for a new format.

## [0.35.0] - 2026-12-29

### Added

- **Claude sees the doubts and adds a beer**: from a chat, it reads what waits for a check, with the likely duplicates and the doubtful codes, and adds a beer that the catalog misses, with its source. The admin takes it back in two taps.
- **A wish list**: "I'd like to taste it" on a beer that you do not have keeps it in a list on your profile, until you find it.

### Changed

- **Lighter and rarer downloads**: the answers of the server are compressed, and a photo that a member took is no longer asked for again at each visit.
- **A lower bar at the top of the pages**, as close to its edge as the navigation bar.

## [0.34.0] - 2026-12-29

### Added

- **Surprises in the cap game**: a magnet, slow motion, a life to win back and showers of caps.

### Fixed

- **A cleaner pile in the cap game**: no more square shadows at its edges, and it stands above the finger.

## [0.33.0] - 2026-12-29

### Added

- **Doubts pointed out in the queue**: a new beer shows the beers of the catalog that look like it, with a button to merge them, a code that ends like a known one is marked as doubtful, with a link to the codes of the beer, and the origin that the member read on the label is on the page.

## [0.32.1] - 2026-12-29

### Changed

- **Help with the photo of a beer**: a can or a bottle to fill on the screen, what makes a good photo, and a warning when it is too dark, under a blue or violet light, or blurry.

## [0.32.0] - 2026-12-29

### Added

- **Codes and beers of the admin**: replace a misread barcode without touching the collections, move a barcode to another beer or to a new one along with the collections that it filled, and create a beer from scratch.
- **A fuller entry for an unknown beer**: the app shows the beer of the catalog that looks like it before it adds another one, and the version, the strength and the brewery or country can be written, without having to.

## [0.31.2] - 2026-12-29

### Changed

- **A lower navigation bar**, which leaves more room for the page.
- **A cap game that is nicer to play**: slide your finger anywhere and the pile answers at once, caps are always within reach, and a line shows the record to beat, kept as soon as it falls.

### Fixed

- **The bars of the phone match the app**: the top one takes the color of the screen, and the bottom one is white like the navigation bar.

## [0.31.1] - 2026-12-29

### Changed

- **One screen after a scan**: the beer shows up at once with "Add to my collection", the celebration plays right there, and a new format of a beer that you have is called a new format.

## [0.31.0] - 2026-12-29

### Added

- **The app follows the text size of the phone**, up to twice the usual one. Before, 24 screens scrolled sideways with a text twice as large, and names were cut in the middle of a word. The beers now go from three to two in a row, and a setting shows its value under its name.

### Changed

- **A warmer brown**: the logo, the caps and the main buttons take the brown of a beer bottle.

### Fixed

- **The scanner checks a barcode on several pictures** before it trusts it: one blurred picture could give a wrong code, and a known beer then looked unknown.

## [0.30.0] - 2026-12-29

### Added

- **Compare several prices of a unit**: each beer added to the comparison stays in a line under the calculator, with its amount, its strength, its price and the price of a unit.
- **For the admin**: a page shows what gets used, week by week: active members, scans, beers added, friends followed, beers sent, and how many members come back after a week. These are totals without names, and the Privacy page says so.

### Changed

- **A faster opening**: the invitation link shows the home without waiting for the server, which wakes up as soon as the page opens.
- **Pick the format of a new beer faster**: bottle, can or keg, then the volume, without leaving the entry.
- **The beers that members add stand out among those to complete**: the admin shows them first, with the day, and Claude can list them alone, with their barcodes to recognize them.

## [0.29.0] - 2026-12-29

### Added

- **Your collection without a network**: the phone keeps a copy of it, shown with the time of the last reading, and erased when you sign out.
- **A preview for the invitation link**: sent in a conversation, it shows the logo, the name of the friend who invites and what Décaps' is for.

### Fixed

- **Keyboard and screen reader**: what the keyboard reaches is never hidden behind a bar, every card shows when it is selected, and a search says how many results it finds.

## [0.28.0] - 2026-12-28

### Added

- **Find your recent beers again in the calculators**: the last five chosen, or typed by hand for the blood alcohol estimate, come first. They stay on the phone, and a button erases them.

## [0.27.0] - 2026-12-28

### Added

- **Claude completes the catalog from a chat**: once the admin lets it in, it reads what is missing and fills the blanks, each with its source. A page of the admin lists what it wrote, takes a value back and closes its access.

## [0.26.1] - 2026-12-28

### Changed

- **New logo**: a large bottle cap that stays readable at the size of a phone icon, and every cap in the app takes its teeth.

## [0.26.0] - 2026-12-28

### Added

- **A second check for the admin**: a code from an authenticator app opens it, and sensitive actions ask for a fresh one. Ten recovery codes open it when the phone is lost.

## [0.25.0] - 2026-12-28

### Added

- **Download your data**: a page of the settings gives your profile, your collection, your ratings and your tastes in a spreadsheet.

## [0.24.0] - 2026-12-28

### Added

- **The admin lists every beer of the catalog**, by name and with a search, next to the breweries.

## [0.23.0] - 2026-12-28

### Added

- **Send the photo that a beer misses**: the page of a beer without a photo offers to take one, for 5 XP once it is checked.

### Changed

- **A strike can have false information as its reason**, when the admin refuses a suggested change or from the page of a member.

## [0.22.2] - 2026-12-28

### Changed

- **Clearer tools**: the result of a calculator stays in sight, a beer is chosen by its photo, and each fact about alcohol opens on its own.
- **The admin can give a strike when they refuse a suggested change**, always by hand: none is chosen in advance.
- **Before the first beer of a member joins the catalog**, the app asks to check it, and recalls that a made-up beer can earn a strike.

## [0.22.1] - 2026-12-28

### Changed

- **A lighter tone for the small frustrations**: the limit of additions, a lost network, a blocked camera, a wrong code or an empty list now come with a joke, next to what to do.

## [0.22.0] - 2026-12-28

### Added

- **Disconnect all your other devices at once**, from the list in the settings.
- **The piles of the podium sway under the finger**, then the page of the friend opens.

### Changed

- **The profile and the comparison of a friend on a single page**: how much your ratings agree and your beers in common are on the profile.
- **The details of the level are in a new order**: the level and its cap first, then the six caps at a glance, what gives XP, and the first times with the XP that each one gives.

### Fixed

- **All the piles of the leaderboard open faster**: with many friends, only the piles near the screen are drawn.

## [0.21.0] - 2026-12-28

### Added

- **Discover a beer of the catalog**: the first member who adds a beer that nobody had sees "Du jamais vu" and earns 20 XP more.
- **More things react to the finger**: the bubbles burst, the cap of the beers in common spins like a coin, and the envelope of the sign-in code shakes.

### Changed

- **The admin uses the whole screen of a computer**: a menu on the left counts what is left to do, and a page shows the photo next to the form.
- **Before a suggested change leaves**, the app asks to check it, and recalls that sending nonsense can earn a strike. An honest mistake risks nothing.

## [0.20.0] - 2026-12-28

### Added

- **The admin sees everything left to do by hand**: what waits for an answer, and the beers and breweries that miss data.
- **A game of falling caps** for the moments without a network: slide the pile under the caps, and avoid the red ones. It is also hidden somewhere else in the app.
- **An email when your account is opened on a new device**, with a link to the list of your devices.

## [0.19.0] - 2026-12-28

### Added

- **See where your account is open**, in the settings: each signed-in device with its last visit, and a button to disconnect one.

### Changed

- **Long lists stay short**: a search for friends, beers in common and breweries beyond twelve, and the rest of a list behind a button on the page of a beer, a brewery, the news and the reviews.

### Fixed

- **Long names and large numbers fit**: they no longer overflow in the settings, the profile link, the piles, the caps, the sheets and the admin.

## [0.18.0] - 2026-12-28

### Added

- **Estimate of the blood alcohol level**: in the tools, a range from your weight and the beers that you write down. Both stay on your phone.
- **The foam overflows**: pull your collection down too hard and the foam fills the screen, then drains.
- **Price of a unit of alcohol**: in the tools, pick a beer of your collection or type its amount and strength, then its price.
- **The guide of the styles**: touching the style of a beer, such as IPA or stout, tells what it is, where it comes from, and shows your beers of that style.
- **The piles of caps sway under the finger** when you compare yourself with a friend, and the top cap stays askew.

### Changed

- **The story and the brewery of a beer** stand at the bottom of its page, in place of a separate "Info" page. The brewery leads to its own page.
- **After adding a beer**, the main button opens the page of that beer, with the ratings of your friends, instead of your collection.
- **The profile of a friend, drawn again**: your figures next to theirs, their first favorite in large and their beers in piles of caps.
- **The server slows down a phone or a robot that calls it in a loop**, so that the app stays fast for everyone. The app then asks to wait a few seconds.
- **A beer without a photo** has a clearer drawing: crimped caps, swing tops, screw caps and keg taps now look like the real ones, inside the white outline.
- **A beer that you have in several formats** shows frames stacked behind its photo in the collection, with their number, instead of the word "formats".
- **Suggest several changes to a beer at once**: its name, color, style and strength go in the same request, and the admin can accept only some of them. Requests waiting for the same beer become one, which gives its XP once.

## [0.17.1] - 2026-12-28

### Added

- **For the admin**: a blue flask on every screen opens 72 cases that are hard to reach, such as a suspended account, a limit reached, no network or a level gained. A fake scan goes through every step of a real one. Nothing is saved, and nobody is told. It replaces the button that simulated a new beer, and goes away before version 1.0.0.

### Changed

- **The caps that you already earned stay on the path**, in your level: from the first one to the current one, then those still to earn.

## [0.17.0] - 2026-12-28

### Added

- **Strikes**: the admin looks at every new beer, and a fake one, an off-topic photo, offensive content or abusive reports can earn a strike. The app says why when you open it. The second one blocks your additions to the catalog for 30 days, the third suspends the account before it is deleted. Each one expires after 6 months, and an honest mistake never earns one.
- **For the admin**: a list of breweries to fill in, and on each beer page its brewery and its story, in French and in English.

### Changed

- **A beer without a photo** shows the outline of its bottle, can or keg with its initials, so that two of them no longer look the same.
- **A single beer in the activity** has its name, its two glasses and the friends who raised one beside the photo, where the screen was empty.

## [0.16.0] - 2026-12-28

### Added

- **84 beer formats instead of 19**: small and tall cans, swing tops, aluminum and plastic bottles, growlers, very large bottles up to 18 L and kegs from 2 to 50 L, each with its drawing. When you add a beer, the usual formats come first, and the others are one tap away, by family.
- **Raise a glass to a friend's new beer**: under each beer of the activity, a button clinks two glasses. Your friend gets a notification, and everyone sees under the beer who raised a glass first and how many others did. On the page of your own beer, you see all the names. A second touch takes it back.
- **Check a beer in a shop**: a beer that you do not have shows with the ratings of your friends, and joins your collection only when you tap "I tasted it".
- **Send a beer to a friend**: from the page of a beer that you have, tap the paper plane, choose the friends who follow you and a word. They find it in their activity, and you learn when they try it, with both ratings.
- **The info of a beer**: its page opens a new one, with the brewery, the country, the style, the story of the beer and its average taste. The row only shows when we know who brews the beer or its story.
- **A page for each brewery**: where it is, since when, its story, and how many of its beers you have, out of those in the catalog.
- **An "Alcohol-free" filter**, with the strengths of your collection: it finds the beers at 1.2% or less.
- **Tools**, from the toolbox on your profile: the facts to know about alcohol. The limits to drive in France, new license included, what to do when a friend is unwell, what a unit is, and who to call. Each figure has its official source.

### Changed

- **A pause after many new beers**: a collection takes 5 new beers in 10 minutes, 8 in an hour, 15 in 4 hours and 30 in a day. Beyond, the scan still shows the beer, and "I tasted it" gives you the time left. Your first 10 beers are free, and those you already have never count.
- **Beers added**: the page of your profile that follows your additions to the catalog has a new name, because you can now send a beer to a friend.
- **A calmer bottom bar**: the page you tap is marked at once. The mark no longer slides across the bar, past the edge of the screen, and no icon disappears on the way.
- **More room for names in your lists of friends**: a member that you follow has a small button with a check, instead of "Ne plus suivre". Tap it to stop following.
- **Simpler texts**: the info bubbles, the errors, the empty screens and the confirmations are written again in plain sentences, in French and in English.

### Fixed

- **The names of beers stay easy to read on a small phone**: a long word is cut with a hyphen, between two syllables, and the state of a beer that you sent no longer squeezes its name.
- **"Collection" and "Actualité" no longer touch** in the bottom bar of the smallest phones.

## [0.15.1] - 2026-12-28

### Changed

- **The size filter of a collection** lists the sizes that its beers have, each with its exact volume, instead of the same ten for everyone.

## [0.15.0] - 2026-12-28

### Added

- **Find a beer for your favorites**: the search, the filters and the order of your collection are now at the top of the page where you choose them. Your four places stay in view at the bottom.
- **Choose the format on display**: tap a favorite at the bottom of that page to show the bottle or the can that you prefer. The format is written on your profile, and your friends see it too.
- **Your badge changes with your level**: a copper ring at level 3, then silver at 6, gold at 10, ruby at 15, emerald at 20 and brewer at 30. Your friends see it in the leaderboard, the activity, the beers and your profile.
- **The path of the caps**, in your level: the ring that you have, the next one with the XP still to earn, and the others. A scan that gives you a new ring celebrates it.
- **The beers you have in common**: when you compare yourself with a member, tap the cap in the middle to see them all, with both ratings side by side.

### Changed

- **Rating with stars**: slide your finger along the stars, by halves, and the cap follows it with the figure. All the way to the left removes the rating, also right after a scan. A tap still gives a whole star.
- **A lighter profile**: the date a member joined is now at the very bottom, on your profile and on those of the others.

### Fixed

- **No more blue flash** over a button or a link when you touch it.

## [0.14.0] - 2026-12-25

### Added

- **Your first times earn more XP**: the first beer of a color or a style gives 10 XP more, and a new brand 5 more. The beers that you already have count too, so your level can rise at once. After a scan, each gain has its line.
- **"Your first times"**, in your level: the colors and the styles that you have, those still to find, and how many brands.
- **From a format to its beers**: tap a format on your profile, and your collection opens on the beers that you have in it. The format shows at the top, next to the colors, and a tap removes it.
- **More ways into a collection**: the color and the style of a beer open yours on the beers that share them, the colors of a member open theirs, and your average rating shows your beers from the best rated.

## [0.13.0] - 2026-12-25

### Added

- **What everyone thinks of a beer**: its page shows the average rating, the hearts and the number of members who have it. Never a name, and the Privacy page says it too.
- **Send a beer to anyone**: "Share" in the menu of its page gives a link that opens without an account. It shows the beer and those totals, nothing about you.
- **Note the taste of a beer**: bitter, sweet, sour, fruity or roasted, from one to five caps. The page of each beer shows the average taste, as soon as three members have noted it.

### Changed

- **The page of a beer has a new look**: the beer in large, and one touch on a format shows it. Suggesting a change and removing are now in the menu at the top.
- **The top of your collection** counts your formats too, next to your beers.

## [0.12.0] - 2026-12-25

### Added

- **Notifications**: your phone tells you when a member follows you, or when a beer that you added is approved, even with the app closed. You turn them on in the settings. On iPhone, the app must be on the Home Screen.

## [0.11.0] - 2026-12-25

### Added

- **Your shared tastes**: comparing yourself with a member now shows how much your ratings agree, in percent, and the beer that divides you the most.
- **Scan the QR code of a friend**: the scan of the app reads it like a beer, and opens their profile at once. "Find a friend" leads there too.

### Changed

- **Your profile stays still**: its piles of caps no longer fall from the top of the screen.
- **Your formats scroll sideways** on your profile: all of them are in one row, and "See all" still shows them at once.
- **In your collection**, the search, sort and filter buttons now slide away with the colors, which leaves them the whole width.

## [0.10.0] - 2026-12-25

### Added

- **What's new**: the settings show the version of the app, and lead to what each version brought, in simple words.

## [0.9.2] - 2026-12-25

### Fixed

- **A new version arrives much faster**: a few seconds instead of twenty or more on a phone network. It also shows when you come back to the app, unless you were in the middle of a page: then it waits for the next one.

## [0.9.1] - 2026-12-25

### Changed

- **The page of your friends has a new look**: a podium for the first three, then everyone in a list with their rank and their colors. A button shows all the piles of caps side by side, as before.
- **Follow back in one touch**: the members who follow you, and that you do not follow yet, appear under the leaderboard.
- **Real buttons everywhere**: the small actions that were an underlined text, such as "Scan another" or "Remove the beer", are now small white buttons.

### Fixed

- **Beers sent** counts and lists all of them, no longer only the last 50.
- **A member whose additions are blocked** can no longer change the format of a beer for everyone.

## [0.9.0] - 2026-12-25

### Added

- **A QR code to share**: sharing your profile now shows a QR code in the colors of the app, that a friend scans with their camera. Another one lets them sign up.

### Changed

- **Your profile has a new look**: your photo in full, your level across the whole width, your first favorite in large, your beers in piles of caps by color, and your formats as icons. Touch a pile to see its beers in your collection.

### Fixed

- **Deleting a beer** no longer shows "Not in your collection" for a moment before going back.
- **A search in your collection** is still there when you come back to it, finds "Cœur" when you type "coeur", and puts the keyboard away once you confirm it.
- **Two formats of the same size**, a can and a bottle of 33 cl, say which is which on the page of the beer.
- **Feedback that you have not sent** is no longer lost without a word when you leave.
- **The app opens** on your collection at once, without sliding in, and the bar of the browser takes your theme from the start.
- **Correcting a format by mistake**, then putting the right one back the same day, no longer takes a format away from your friends.

## [0.8.0] - 2026-12-25

### Added

- **Simulate a new beer**: from the scan, the admin replays the arrival of a new beer, and nothing is saved. This button goes away before version 1.0.0.

## [0.7.0] - 2026-12-25

### Added

- **The cap goes "psst"** when a new beer joins your collection, and clinks when it falls back.
- **Vibrations** under your finger: a rating, a heart, a filter, a favorite, a friend you follow, and each beat of the cap. An iPhone does not let a site vibrate.
- **Two switches** in the settings turn off the sounds and the vibrations.
- **You and a friend**: from a member's profile, put your two collections side by side, with the number of beers you have in common, your formats, your levels, your average ratings and your favorite colors.
- **The collection of a member**: open it from their profile to see all their beers and the ratings they gave, with the same search, sorting and filters as yours.
- **More movement**: foam sprays when the cap pops, stars fill one by one, a heart bursts, buttons spring back and panels slide away.
- **Caps fall from the top of the screen**: one by one in the piles of your friends, all together when you gain a level, and on the beer when you already have it or find a new format.
- **Screens follow each other**: a page slides in and out, the scan rises from the bottom, and the photo of a beer grows into its page.
- **Your profile moves too**: the caps of your colors fall one by one, and a favorite pops into its place.
- **Light or dark**: choose the theme in the settings, or keep following your phone, as before.
- **Find a beer in your collection**: search by name, without minding accents, and filter by style.
- **Send feedback**: an idea, a problem or a question? Write to us from the settings, under "About".
- **The feedback of the members** joins the list of the admin, who marks each message as handled.
- **Units of alcohol**: the page of a beer says, next to a small glass, how many units each format holds. You can also sort and filter your collection by units.
- **Deleting a beer page**: the admin can delete one that was already approved, from its page. It says first how many members would lose the beer.
- **Invite a friend**: your profile gives the link that lets a friend sign up.
- **Correct a format**: picked the wrong one? Change it after the scan, or from the page of the beer.
- **Install the app**: suggested once, right after your first beer.
- **Beers sent**: your profile tells what became of the beers that you added to the catalog, being checked, accepted or refused.

### Changed

- **Usernames** can no longer end with a dot, since a messaging app leaves it out of the link to your profile.
- **More room for your beers**: in the collection, the count and the filters leave as you scroll down, and come back as soon as you scroll up.
- **Your level** moves from the collection to your profile, with a bar that fills. Tap it to see what gives how much XP.
- **The scan opens at once** when the camera is already allowed.
- **Fewer sentences on the screens**: the explanations wait behind a small "i", next to the title.

### Fixed

- **The leaderboard** says your rank, and shows your pile even when many friends are ahead of you.
- **A beer opens from everywhere**: from a scan of a beer that you already have, and from the favorites of a friend.
- **Leaving your profile or your favorites** without saving no longer loses your changes without a word.
- **The answer to a typed code** is shown from its top on a small phone.
- **The bottom bar** shows at a glance which page you are on: its icon stands out.
- **Codes by email**: invented addresses can no longer use up all the emails of the day. Members keep receiving their code.
- **Very long names** no longer push the rest away: three lines at most in your collection and in the activity, and a smaller title on the page of the beer and after a scan.
- **On a small phone**, a usual name of a friend stays whole next to the button, and a long description no longer widens their profile.
- **A beer that many friends have** shows six of them, then the others when you ask.
- **After merging two beer pages**, going back no longer leads to the one that is gone.

## [0.6.1] - 2026-12-25

### Fixed

- **A profile link** opens a page as well protected as the rest of the app.

## [0.6.0] - 2026-12-25

### Added

- **Your profile**: your beers by color, your average rating, your formats and your level.
- **Your favorites**: put four beers of your collection forward on your profile, in the order you like.
- **Your words and your photo**: change your username, your badge and your description, and show a photo instead of your badge. Your friends see it in their lists.
- **Not the right one?** When a code gives the wrong beer, say which one you have in your hand. If the catalog knows it, your collection is right at once.
- **Suggest a change**: when the name, the color, the style or the strength of a beer is wrong, say what it should be. We check before anything changes.
- **Real photos**: a beer whose photo is in the catalog shows it everywhere, in your collection, on its page, after a scan and in the activity.
- **Your profile link**: share it from your profile. Whoever opens it sees your badge and how many beers you have, and lands on your page once signed in, to follow you. During the test, a new member still needs the invitation link.
- **Reporting a profile**: warn us about a photo, a username or a description. The member never learns that it comes from you.
- **Reported profiles** open the list of the admin, who takes the content back or ignores the report. The member keeps their account and their collection.
- **Who has it too**: a beer page names your friends who have the beer, with their ratings.
- **Your friends' beers open** from the activity, even when you do not have them.
- **Never seen before**: a special cap in the activity marks the beers a friend was the first to add.
- **Correcting any beer page**: the admin finds a beer by its name, then changes its facts, its photo and its barcodes. A barcode can become a pack, or leave the beer it was wrongly given to.
- **Invite from Friends**: share your link from the friends page, and when nobody has the username you look for.
- **The lamp** also lights the photo of a new beer.
- The settings lead to your profile page.

### Changed

- **While a beer page loads**, a bottle fills up and you can already go back.
- A beer that you have not rated yet shows your stars before your friends.
- A page or a member that does not exist says why, and leads somewhere useful.

### Fixed

- Changing the language in the settings changes the one of your emails too, as the screen says.
- **Not the right one?** also works when you already had the beer from another code. When you type the name of a beer, your collection follows once we have corrected the code.
- Finding a beer by its name works whichever apostrophe your phone types.
- **The back button of the phone** goes back one step while you add a beer, and keeps what you typed. The back arrow also works after you open a shared link.
- **Without a connection**: **Try again** works again, you can leave a scan that waits, and the app says when the barcode reader did not load instead of blaming your phone.
- Activity and the leaderboard are up to date when you come back to the app.
- Removing a beer keeps the filters of your collection.
- A photo that does not load gives way to a cap.
- A long name is no longer cut in the middle of a word while it can shrink instead.
- The chosen format and the chosen filter stand out in the dark, and an error under a field shows in red.
- The link of a profile says how to join when you have no account.
- **Signing in by email**: going back from the code no longer blocks you, and the app says when no more code can leave today.
- **For the admin**: a name corrected by a member stays when the beer page is saved again, correcting the format of a code also corrects it in the collections, and a pack stays known after its beer page is deleted.
- **For the admin, too**: the photos of the two beers show before a merge, and a search or a correction is still there after a detour.

## [0.5.0] - 2026-12-24

### Added

- **Signing in with Google**, next to the code by email.
- **For the admin**: everything members add waits in a list. Correct a beer page and approve it, delete it, or merge two pages, all from a phone.
- **Disputed codes and suggested changes** wait in that same list. The admin gives the code to the right beer, or changes the beer page, in one tap.
- **Blocking additions**: the admin can stop a member from creating beer pages, and undo it. That member still scans every beer of the catalog.

### Fixed

- **Décaps' moves to a new version by itself while you use it**, on the next page you open. Before, a phone could keep an old version until you closed the app twice.
- **With a screen reader or a keyboard**: each screen has its own name, the reading starts at its title, and the search for a friend shows when it has the focus.
- In the activity, the whole line of a friend opens their page, not only their name.

## [0.4.1] - 2026-12-24

### Changed

- **A stronger protection of the site**: your browser refuses any program that Décaps' does not ship, and any call to an unknown address.
- The admin creates their account with their address alone, without the invitation link.

## [0.4.0] - 2026-12-24

### Added

- **Your friends**: find them by username, follow and unfollow them, and see who follows you.
- **The leaderboard**: a pile of caps for you and each friend, in the colors of the beers. It counts different beers, never how many you drink.
- **A member's page**: their beers by color, their average rating, their formats and their level.
- **Activity**: the latest beers of your friends, day by day, with their ratings.
- **Your collection is kept**: a scanned beer joins it, with your rating and your heart, and you find them on any phone.
- **Every scan has its answer**: a new beer, a new format of a beer you have, a beer already there, or a pack, which does not count.
- **Which format?** When the format of a code is not known, you pick it among 19.
- **Remove a beer, or one of its formats**, from its page. You have six seconds to undo, and everything comes back: rating, heart and dates. The app says when you lose a level.
- **An opening screen**, which says so when the server takes a few seconds to wake up.
- **No network, or a server that does not answer**: each has its own picture, and a button to try again.
- **Experience and levels**: each new beer and each new format earns some, and a level gained has its own screen.
- Choosing the language of the app in the settings, whatever the one of the phone.
- Help to put the app on the home screen, on Android and iPhone.
- Deleting your account from the settings, with everything it holds.
- The Privacy page and the Legal notice, open to everyone.
- **A beer the catalog does not know joins it**: take a photo, write its name, with suggestions as you type, and pick its format. It is in your collection right away, with your photo.
- **No camera, no problem**: type the digits of the code, or read the code on a photo.
- **A light to scan in the dark**, on the phones that allow it, and a hint when a barcode takes too long to read.

### Fixed

- **Signing in without an account**: the app now says that a first account needs the invitation link, instead of announcing a code that never comes.
- A long title fits next to the back arrow on a small screen.
- A long email address no longer pushes the page of the code off a small screen.
- **A new version shows as soon as Décaps' opens**, instead of waiting for the next time.

## [0.3.0] - 2026-12-24

### Added

- The home screen, and the private beta: joining takes an invitation link.
- Signing in with an email address and a six-digit code, without a password.
- Your profile: a username, a badge color, and a check that you are 18 or over.
- The profile tab and the settings, where you sign out.

### Fixed

- **Small visual flaws**: a thin line under the title of a sheet on iPhone, and the words of the first empty place, hard to read in the dark theme.

## [0.2.0] - 2026-12-24

### Added

- **Décaps' is online**, at [decaps.web.app](https://decaps.web.app). It opens on any phone, without an account for now.
- **French and English**: the app speaks the language of the phone. A phone in another language gets English.
- **Your collection**: every beer in its crimped frame on the color of the beer, as cards or as a list. Sort it seven ways, filter it by color, container, size, rating or strength. For now it shows invented beers.
- **A page for each beer**: its formats, your rating and your heart. They last until the app is closed.
- **A bar at the bottom** to go from one screen to another, with the scan in the middle.

### Changed

- **A new look, foam and caps**: beer yellow, foam, bottle caps and big rounded letters, in light and dark.
- **A new icon on the home screen**: the bottle cap of Décaps', on beer. An app already installed can take a while to change its icon.
- **A scanned beer makes an entrance**: a cap pops, the foam rises and the beer lands on it, with its stars and its heart right below.
- **The scan screens say what to do**: camera blocked, no network, unknown beer, each has its own picture and its button.
- **Rate with one tap**: a tap gives a whole star, a second tap on the same star gives the half. The rating is not kept yet.
- **Barcodes read better on iPhone**: tilted, or next to a QR code. Not tried on a real iPhone yet.
- **Shorter list of beer styles**: 11 instead of 24. A style no longer repeats the color or the alcohol level.

## [0.1.0] - 2026-12-24

### Added

- **Scan a beer**: the camera reads the barcode and shows the beer. Validated on Android, not tried on iPhone yet.
- **The basics of the app**: it installs on the home screen, with a light mode and a dark mode.
- **The full plan**: the product, 96 screens, the architecture and the order of development.
- **The changelog**, with a number for each version.
