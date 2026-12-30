# 0034 Simulated cases for the admin

- Status: Accepted
- Date: 2026-12-28

## Context

Many screens only show in a rare case: a suspended account, a limit reached, a server that is down, a friend who did something. Adrien checks the app on his own phone, against the real server, and could only reach them by breaking his account. One button already simulated a new beer on the scan. He asked for test buttons everywhere, in blue, and for the next features to bring theirs.

## Decision

A **blue flask** on every screen, which only the admin sees, opens the cases of the page it is on. Choosing one shows the real screen with made-up answers. "Arrêter le test" goes back to where the admin was.

- The case gives a path and the answers of the API, typed by the contract. The screens are the real ones and do not know that they are tested.
- **The flask shows the cases of the page it is on, and nothing else.** Adrien got lost in the list of every page. The page of a case comes from its path, and a page that is hard to open alone, such as an addition to check, also gives its cases to the one that leads there. A page without a case shows those of the whole app. "Voir les autres pages" opens the rest.
- **Nothing real changes during a case.** A read without a planned answer goes to the server, and a write never does. What the phone keeps is also set aside, each case has its own cache, and the theme, the language and the sounds come back when the test stops.
- **One subject is real: the notifications.** What has to be tried is the arrival on a real phone, which nothing made up can show. The flask of the settings asks the server for one of the real notifications, sent to the devices of the admin who asks and to nobody else. It leaves after five seconds, the time to lock the phone. The server waits, not the page, since a locked phone stops the page. This subject is hidden while a case runs.
- **One look is tried on the whole app: the brown bottom bar.** Adrien kept the white one and wants to live with the other before he chooses for good. A switch at the top of the flask, on the pages that have the bar, paints it brown on this phone until it is switched off. It does not change the band of the phone below, whose color is fixed in the manifest. It leaves with his choice.
- **A case follows the whole path.** A simulated scan opens the camera, waits as if it aimed, reads a made-up code, says whether the member has the beer, then adds it when they ask. Without a camera, it starts at the code.
- A failed request is not tried again during a case, so that the error shows at once.
- The cases are part of the app online, outside of the first load of a member.
- A new state arrives with its case, in the same pull request. A browser test opens them all on several sizes of phone and refuses a write.
- Everything leaves before version 1.0.0.

## Alternatives ruled out

- **One button per state, on each screen**: most of the states replace the screen, or have none to put the button on, and the screens would carry code of the tests.
- **A test server with prepared members**: a second address, a second database and other accounts to keep up to date, for the same screens.
- **Changing the real account from the admin**: a mistake would suspend a real member.

## Consequences

- A case shows what the app does with an answer, not that the API gives it: the journeys prove that.
- The admin cannot test a real write during a case: it always succeeds, or fails as the case says.
- Whoever holds the account of the admin sees nothing more, since every answer of a case is invented in the app. A real notification also asks for the second check, see [0048](0048-second-check-for-the-admin.md).
