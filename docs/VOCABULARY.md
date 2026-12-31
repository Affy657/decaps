# Décaps': app vocabulary

These words are the ones of the interface, in its two languages. The other words of our discussions stay out of the app. English follows the American spelling.

| In French | In English | Meaning | Avoid |
|---|---|---|---|
| Amis | Friends | The people you follow | Potes |
| Membre | Member | A registered person | Joueur |
| Suivre, Ne plus suivre | Follow, Unfollow | The two actions on a profile | Suivi |
| Actualité | Activity | Your friends' latest beers | Fil |
| Envoyer une bière | Send a beer | Show a beer you have to a friend, with a ready-made word | Partager, conseiller |
| Mot | Word | The short sentence that goes with a sent beer, one of four | Message, commentaire |
| Collection | Collection | The beers you have added | Rayon, frigo |
| De mémoire | From memory | A screen as the phone last read it, shown when the server cannot be reached. A `Copy` in the code for the collection and the profile, a `KeptAnswer` for the others | Hors ligne, cache |
| Hors-série | Oddity | A can that is not a beer, kept on a shelf of its own, without XP. An `Extra` in the code | Intrus, soda, erreur |
| (not displayed) | Other product | What a member scans for fun, such as a book or a shampoo. The app jokes about it and keeps nothing. An `OtherProduct` in the code | Intrus, erreur |
| Format | Format | The container and its volume | Variante |
| Format connu | Known format | A format that a checked barcode of the beer has, or that the member has. The missing ones are « à trouver » | Format existant |
| Unité d'alcool | Unit of alcohol | 10 g of pure alcohol, the French standard glass, counted for each format of a beer | Verre, dose |
| Sans alcool | Alcohol-free | A beer that holds 1.2% of alcohol at most, the French limit for that name. Without a known strength, its name or its variant says so. It never shares the page of the beer that has alcohol | 0 % |
| Catalogue | Catalog | All the beers known to Décaps' | Base |
| Fiche | Beer page | The information about a beer | Page bière |
| Bière en vérification | Unchecked beer | A beer that a member added and that the admin has not checked yet, shown without its name to the others. A `SeenBeer` in the API | Bière masquée, anonyme |
| Version | Variant | What tells two beers of the same brand apart, such as Blonde or IPA | Format, variante |
| Brasserie ou pays | Origin | What a member read on the label about where an unknown beer comes from. A clue for the admin | Provenance |
| Bière qui ressemble | Look-alike | A beer of the catalog that the app shows before it adds one with a close name, and in the queue of the admin next to such a new beer, or to one with a similar code. An alcohol-free beer and one with alcohol are never look-alikes | |
| (not displayed) | Can written ahead | A can that is not a beer and that we entered from public sources. It is to find until a member sends its first photo. `IsWrittenAhead` in the code | |
| À trouver, in the admin | Beer written ahead | A beer that we entered from public sources, that nobody checked on a real can. It is to find until a member sends its first photo. `IsWrittenAhead` in the code | Fausse bière, brouillon |
| Doublon possible | Possible duplicate | A new beer of the queue that has a look-alike | |
| Code douteux | Doubtful code | A code of the queue that ends like a known one, its `SimilarCode` in the code: one of the two was probably misread | Code faux |
| Brasserie | Brewery | Who brews a beer. One brewery can have several brands | Marque, producteur |
| Brasserie trouvée | Found brewery | A brewery with at least one beer in the member's collection | Débloquée, conquise |
| (not displayed) | Beer mat | The square that carries the logo of a brewery, or its initials. A `Coaster` in the code | Badge |
| Lieu sur la carte | Coordinates | Latitude and longitude of a brewery, or of its town | Adresse, position |
| À compléter | To complete | A beer or a brewery that misses something. Each missing fact is a `Gap` in the code | Incomplet |
| Sans données | No data | A beer without a style, a strength, a brewery nor a story, or a brewery known by its name and country alone | Vide |
| Histoire | Story | A few lines about a beer or a brewery, written by us | Description |
| Scanner | Scan | Read a barcode | Attraper |
| Décapsuler | Uncap | Add a new beer, the brand's own verb | Capturer |
| Limite d'ajouts | Limit of additions | How many new beers a collection takes in a while | Quota, blocage |
| Note | Rating | From 0.5 to 5 stars. With the taste and the heart, it makes an `Opinion` in the code | Avis |
| Goûts en commun | Shared tastes | How close the ratings of two members are, on the beers that both rated | Compatibilité, match |
| Style | Style | The family of a beer, one of eleven, such as IPA or stout. Its sheet tells what it is | Type, genre |
| Goût | Taste | What a beer tastes like: five flavors, each from 1 to 5 | Saveur, profil |
| Aimer | Like | The heart on a beer | Liker |
| Trinquer | Raise a glass | The two glasses under a friend's new beer in the activity. A `Cheer` in the code | Santé, liker, réagir |
| Liste d'envies | Wish list | The beers that a member would like to taste and does not have yet. One of them is a `Wish` in the code, and its button says « J'aimerais la goûter » | À goûter, wishlist |
| Album | Album | A list of precise beers that go together, to complete, chosen by Adrien on 2026-12-30 in place of "Série". A `Series` in the code, a `BeerSeries` in the API, and each of its beers has a `Place` | Série, collection, défi, caisse, set |
| Catégorie | Category | What an album is about: `Brand`, `Style`, `Region` or `Theme`, shown as Marques, Styles, Voyages and Thèmes. A `SeriesCategory` in the API | Type, famille |
| Favoris | Favorites | The 4 beers highlighted on the profile | Top |
| Classement | Leaderboard | Who has the most in a statistic, between you and your friends, or between all the members in the world leaderboard | Rang |
| Statistique | Statistic | What a leaderboard ranks: beers, formats, level, albums, breweries, countries, styles or "Du jamais vu". What a member has in one is their score | Critère, catégorie |
| Abonnements | Following | The members that you follow | Amis, suivis |
| Abonnés | Followers | The members who follow you | Fans |
| Membre depuis | Member since | The sign-up date | Arrivé sur l'appli |
| (not displayed) | Welcome tour | The four pages that show the app to a new member, before their first opening of the collection | Onboarding, tutoriel |
| Statistiques | Statistics | The figures of a profile | Stats |
| XP | XP | What an addition to the collection or a contribution to the catalog earns | Points |
| Première fois | First time | The first beer of a color, a style or a brand in a collection | Succès, exploit |
| Du jamais vu | Never seen before | A beer that no other member had when it was added, whether or not the catalog knew it. A `Discovery` in the code | Exclusivité |
| Niveau | Level | Rises with XP, and each level costs 15 XP more | Rang |
| Capsule Cuivre, Argent, Or, Rubis, Émeraude, Brasseur | Tier | The ring that a badge wears from some levels on | Rareté, grade |
| Photo de profil | Profile photo | The picture chosen by the member | Avatar |
| Pastille | Badge | The color and the initial, when there is no photo | Rond |
| Thème | Theme | Light, dark, or the one of the phone | Mode, apparence |
| Signaler | Report | Warn the admin about a problem on a profile | Dénoncer |
| Bloquer, Débloquer | Block, Unblock | Hide two members from each other, chosen by one of them. A `Block` in the code, apart from the additions that the admin blocks | Bannir, masquer |
| Blâme | Strike | What the admin gives a member for a fake beer, false information, an off-topic photo, offensive content or abusive reports | Sanction, avertissement |
| Suspension | Suspension | An account hidden from everyone for 30 days, before it is deleted | Bannissement |
| Cas grave | Serious | A strike that suspends at once, whatever its rank | Extrême |
| Adresse exclue | Exclusion | The address of an account deleted during its suspension, which cannot sign up again for a year | Liste noire |
| (not displayed) | Mailbox | Where several written forms of an address arrive, such as with a `+tag` | Alias |
| Nouveautés | What's new | What each version of the app brought, for the members | Changelog, notes de version |
| Notification | Notification | What another member did that concerns you, or the approval of what you sent. The phone shows it if you turned them on, and the app keeps it for 30 days, as a `ReceivedNotification` in the code | Alerte, push |
| Ce qui a changé | Recap | What is new since the last visit, under the cap that opens with the app: the XP of the approvals, the level and the friends. A `Recap` in the code, see [0093](adr/0093-uncap-what-is-new.md) | Résumé, bilan |
| Couper une sorte de notification | Mute a kind of notification | Keep a kind from reaching the phones, while the app still shows it. A `MutedNotifications` in the code, where a `NotificationKind` is one of the seven kinds | Désactiver, bloquer, silencieux |
| Outils | Tools | The four buttons of the profile for what helps around beer, without being in a collection | Utilitaires |
| Jeu des capsules | Cap game | The game that waits for the network with the member | Mini-jeu, easter egg |
| Calculateur | Calculator | A page of the tools that works out a figure from what the member types | Simulateur, outil |
| Bière bue | Drink | An amount of beer and its strength, in a calculator | Conso, verre |
| Repère | Fact | A figure or an advice about alcohol, with its official source | Conseil, règle |
| Appareil connecté | Signed-in device | A phone or a computer where an account is open. A `Session` in the code, where a `Device` is a phone that receives notifications | Session |
| Passkey | Passkey | A key that the phone keeps, and uses to sign in once it has checked its owner | Clé d’accès, clé de sécurité |
| Déconnecter | Disconnect | Close the account on another device, from the settings | Révoquer, bannir |
| Deuxième vérification | Second check | The code of an authenticator app that opens the admin, on top of the sign-in. Its `AdminKey` is what the app and the server share | Double authentification, 2FA, TOTP |
| Code de secours | Recovery code | Opens the admin once, in place of the code of the app, when the phone is lost | Code de récupération, backup code |
| Claude | Assistant | What fills the blanks of the catalog from a chat, once the admin has let it in. Its `AssistantAccess` is that permission | Robot, IA, bot |
| Info de Claude | Catalog fact | A value that Claude wrote on a page, with its source. Not a `Repère` | Donnée, contribution |
| Retirer | Undo | Take back a value that Claude wrote: the blank comes back | Supprimer, annuler |
| Corrigé par Claude | Catalog repair | A barcode that Claude replaced or moved, two beers it merged, or an addition it approved, with a proof | Réparation |
| Ce qui sert | What gets used | The figures of the app for the admin, week by week. `Usage` in the code | Audience, analytics |
| Membre actif | Active member | A member who opened the app during the week | Utilisateur actif |
| Tester un cas | Simulation | A screen that is hard to reach, shown to the admin with made-up answers. Nothing is saved | Mode démo, bac à sable |
| Retour | Feedback | An idea, a problem or a question that a member sends to the admin | Avis |
