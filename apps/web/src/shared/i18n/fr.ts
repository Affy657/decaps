import type { BadgeColor, ExtraFamily, Story } from '../api/client'
import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import { CENTILITERS_PER_LITER, type ContainerKind, type FormatKind } from '../domain/format'
import { dayInSentenceIn, dayNamesIn } from './days'
import { countOf, dateFormat, dayFormat, ofName, withFirst } from './frenchWording'
import { MEMBER_LANGUAGES } from './languages'
import type { Wording } from './news'
import { OUTAGE_TEXTS } from './outage'
import { someNames } from './someNames'
import { waitIn } from './wait'

const FIRST_SHORTENED = 10_000

const decimalFormat = new Intl.NumberFormat('fr-FR')
const shortFormat = new Intl.NumberFormat('fr-FR', { notation: 'compact' })
const averageFormat = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1 })

const listFormat = new Intl.ListFormat('fr-FR', { type: 'conjunction' })

const beerColors: Record<BeerColor, string> = {
  blonde: 'Blonde',
  white: 'Blanche',
  amber: 'Ambrée',
  red: 'Rouge',
  brown: 'Brune',
  black: 'Noire',
}

const beerStyles: Record<BeerStyle, string> = {
  lager: 'lager',
  paleAle: 'pale ale',
  ipa: 'IPA',
  abbey: 'bière d’abbaye',
  trappist: 'trappiste',
  tripel: 'triple',
  farmhouse: 'bière de garde',
  stout: 'stout',
  sour: 'bière acide',
  fruit: 'fruitée',
  radler: 'panaché',
}

const firstColors: Record<BeerColor, string> = {
  blonde: 'Ta première blonde',
  white: 'Ta première blanche',
  amber: 'Ta première ambrée',
  red: 'Ta première rouge',
  brown: 'Ta première brune',
  black: 'Ta première noire',
}

const firstStyles: Record<BeerStyle, string> = {
  lager: 'Ta première lager',
  paleAle: 'Ta première pale ale',
  ipa: 'Ta première IPA',
  abbey: 'Ta première bière d’abbaye',
  trappist: 'Ta première trappiste',
  tripel: 'Ta première triple',
  farmhouse: 'Ta première bière de garde',
  stout: 'Ton premier stout',
  sour: 'Ta première bière acide',
  fruit: 'Ta première fruitée',
  radler: 'Ton premier panaché',
}

const containerKinds: Record<ContainerKind, string> = {
  bottle: 'Bouteille',
  can: 'Canette',
  keg: 'Fût',
}

const formatKinds: Record<FormatKind, string> = {
  slimCan: 'Canette fine',
  can: 'Canette',
  bottle: 'Bouteille',
  stubbyBottle: 'Bouteille trapue',
  aluminumBottle: 'Bouteille alu',
  plasticBottle: 'Bouteille plastique',
  swingTopBottle: 'Bouchon mécanique',
  growler: 'Growler',
  magnum: 'Magnum',
  jeroboam: 'Jéroboam',
  rehoboam: 'Réhoboam',
  methuselah: 'Mathusalem',
  salmanazar: 'Salmanazar',
  balthazar: 'Balthazar',
  nebuchadnezzar: 'Nabuchodonosor',
  solomon: 'Salomon',
  keg: 'Fût',
}

const frenchDayName = dayNamesIn('fr-FR')
const frenchDay = dayInSentenceIn('fr-FR')
const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' })
const ratingOutOfFive = (rating: number | null) =>
  rating === null ? 'sans note' : `${decimalFormat.format(rating)} sur 5`

const colorGroups: Record<BeerColor, string> = {
  blonde: 'Blondes',
  white: 'Blanches',
  amber: 'Ambrées',
  red: 'Rouges',
  brown: 'Brunes',
  black: 'Noires',
}

const shortNumber = (count: number) =>
  (count < FIRST_SHORTENED ? decimalFormat : shortFormat).format(count)

const beersCount = (count: number) => countOf(count, 'bière', 'bières')
const formatsCount = (count: number) => countOf(count, 'format', 'formats')

const extraFamilies: Record<ExtraFamily, string> = {
  energyDrink: 'Boisson énergisante',
}

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Ça n’a pas marché, et c’est nous les boulets. Réessaie plus tard.',
  invalidGtin: 'Ce code-barres n’est pas valide.',
  invalidEmail: 'Vérifie ton adresse email.',
  tooManyCodes: 'Laisse une chance au code précédent. Attends un peu avant d’en demander un autre.',
  noMoreCodesForNow:
    'Notre facteur a fini sa journée, plus de code par email avant demain. Tu peux continuer avec Google.',
  emailNotSent: 'L’email a raté son départ. Réessaie dans un instant.',
  wrongCode: 'Raté, ce n’est pas le bon code',
  expiredCode: 'Ce code est périmé. Demandes-en un tout frais.',
  tooManyWrongCodes: 'Cinq codes faux d’affilée. Attends un quart d’heure, puis réessaie.',
  secondCheckNeeded: 'Il faut un nouveau code de ton appli pour faire ça.',
  adultsOnly: 'Décaps’ est réservé aux 18 ans et plus.',
  invalidUsername: 'De 2 à 20 lettres ou chiffres, sans espace ni point à la fin',
  usernameTaken: 'Trop tard, ce pseudo est déjà pris',
  signUpExpired: 'Reconnecte-toi pour créer ton profil.',
  notInvited: 'Pour t’inscrire, ouvre d’abord ton lien d’invitation.',
  addressExcluded:
    'Le compte lié à cette adresse a été suspendu. Tu ne peux pas en créer un autre avec elle pendant un an.',
  accountSuspended: 'Ton compte est suspendu.',
  invalidPhoto: 'On ne peut pas utiliser cette photo. Essaie avec une autre.',
  invalidBeerName: 'Écris le nom de la bière, de 2 à 80 caractères.',
  unknownBeer: 'Cette bière n’est plus au catalogue. Écris son nom.',
  tooManyAdditions:
    'Tu as fait 30 ajouts en un jour, le catalogue n’arrive plus à te suivre. Réessaie dans quelques heures.',
  tooManyCorrections:
    'Tu as proposé 50 changements en un jour, l’admin a de la lecture. Réessaie dans quelques heures.',
  unknownMember: 'Ce membre n’existe pas, ou il a supprimé son compte.',
  cannotFollowYourself: 'Tu te suis déjà partout. Choisis quelqu’un d’autre.',
  cannotReportYourself: 'Tu ne peux pas te signaler toi-même.',
  cannotBlockYourself: 'Tu ne peux pas te bloquer toi-même.',
  additionsBlocked:
    'Tu ne peux plus rien ajouter ni corriger au catalogue. Tu peux toujours scanner ce qui y est déjà.',
  beerToCheck: 'Cette fiche est encore à vérifier. Valide-la d’abord.',
  onlyOneAlcoholFree: 'Une seule des deux est sans alcool. Si c’est une erreur, corrige son degré.',
  invalidDescription: 'Écris 80 caractères au plus.',
  invalidFavorites: 'Choisis 4 bières au plus.',
  invalidFeedback: 'Écris ton message, en 1\u00a0000 caractères au plus.',
  tooManyFeedback:
    'Tu as envoyé 20 messages en un jour, laisse-nous le temps de les lire. Réessaie dans quelques heures.',
  breweryNameTaken: 'Cette brasserie existe déjà.',
  breweryInUse: 'Cette brasserie sert déjà à une fiche. Retire-la d’abord de cette fiche.',
  beerInUse: 'Cette bière sert déjà dans l’appli. Supprime-la depuis sa fiche.',
  codeTaken:
    'Ce code-barres est déjà au catalogue, sur une autre fiche ou sur un pack. Fusionne les deux fiches, ou déplace d’abord ce code.',
  notFromClaude: 'Cette demande ne vient pas de Claude. Relance la connexion depuis Claude.',
  factChangedSince: 'La fiche a changé depuis. Corrige-la à la main.',
  recipientUnavailable: 'Un de ces amis ne peut plus recevoir cette bière. Refais ton choix.',
  tooManySentBeers:
    'C’est 20 envois par jour, même pour les plus généreux. Choisis moins d’amis, ou réessaie plus tard.',
  tooManyCalls: 'Le serveur est tout essoufflé. Attends quelques secondes, puis réessaie.',
  passkeyRefused: 'La passkey n’a pas marché. Réessaie, ou reçois un code par email.',
  unknownPasskey: 'Cette passkey n’ouvre plus aucun compte. Reçois plutôt un code par email.',
  tooManyPasskeys:
    'Tu as 10 passkeys, on ne peut pas en garder plus. Supprimes-en une pour en ajouter une autre.',
}

const badgeColors: Record<BadgeColor, string> = {
  black: 'Noire',
  blonde: 'Blonde',
  amber: 'Ambrée',
  red: 'Rouge',
  brown: 'Brune',
  green: 'Verte',
}

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' })

export const fr = {
  memberLanguage: MEMBER_LANGUAGES.fr,
  common: {
    number: (value: number) => decimalFormat.format(value),
    about: (subject: string) => `En savoir plus : ${subject}`,
    more: (count: number) => (count > 1 ? `Voir les ${count} autres` : 'Voir l’autre'),
    results: (count: number) => countOf(count, 'résultat', 'résultats'),
    back: 'Retour',
    unreachable: 'Le serveur nous ignore. Vérifie ta connexion, puis réessaie.',
    appName: "Décaps'",
    close: 'Fermer',
    loading: 'Chargement',
    retry: 'Réessayer',
    send: 'Envoyer',
  },
  beer: {
    unknown: '?',
    colors: beerColors,
    styles: beerStyles,
    containerKinds,
    formatKinds,
    alcohol: (percent: number) => `${decimalFormat.format(percent)}\u00a0%`,
    alcoholUnits: (count: number) => countOf(count, 'unité d’alcool', 'unités d’alcool'),
    alcoholUnitName: 'Unités d’alcool',
    alcoholUnitRule: 'Un demi (25 cl) à 5\u00a0% contient une unité, soit 10 g d’alcool pur.',
    volume: (centiliters: number) =>
      centiliters < CENTILITERS_PER_LITER
        ? `${decimalFormat.format(centiliters)} cl`
        : `${decimalFormat.format(centiliters / CENTILITERS_PER_LITER)} L`,
    photo: (kind: string, name: string) => `${kind} de ${name}`,
    rank: (position: number) => (position === 1 ? '1re' : `${position}e`),
    noun: 'bière',
    unchecked: 'Bière en vérification',
    ratingLabel: 'Ta note',
    ratingNumber: (stars: number) => decimalFormat.format(stars),
    ratingCap: (stars: number | null) => (stars === null ? 'À noter' : decimalFormat.format(stars)),
    ratingValue: (stars: number | null) =>
      stars === null ? 'pas encore notée' : `${decimalFormat.format(stars)} sur 5`,
    like: 'Aimer cette bière',
  },
  countries: new Intl.DisplayNames('fr-FR', { type: 'region' }),
  story: {
    title: 'Son histoire',
    tell: ({ french }: Story) => french,
  },
  brewery: {
    title: 'Brasserie',
    place: (city: string, country: string) => `${city}, ${country}`,
    since: (year: number) => `Depuis ${year}`,
    yourBeers: 'Tes bières',
    outOf: (count: number, total: number) => `${count} sur ${total}`,
    totalHint:
      'On compte les bières de cette brasserie qui sont dans Décaps’. Elle en fait peut-être d’autres.',
    noneYet: 'Aucune pour l’instant',
  },
  taste: {
    title: 'Goût',
    flavors: {
      bitter: 'Amère',
      sweet: 'Sucrée',
      sour: 'Acide',
      fruity: 'Fruitée',
      roasted: 'Grillée',
    },
    note: 'Noter le goût',
    noted: 'Goût noté',
    level: (level: number) => `${level} sur 5`,
    average: (average: number) => `${averageFormat.format(average)} sur 5`,
    averageNumber: (average: number) => averageFormat.format(average),
    notedBy: (count: number) => `Goût, noté par ${countOf(count, 'membre', 'membres')}`,
    hint: 'Une bière grillée a un goût de café, de caramel ou de chocolat. Retouche une capsule pour l’effacer.',
    confirm: 'Valider',
  },
  errors,
  home: {
    promise: 'Scanne tes bières et compare ta collection à celle de tes amis.',
    signInWithGoogle: 'Continuer avec Google',
    signInByEmail: 'Recevoir un code par email',
    usePasskey: 'Utiliser ma passkey',
    havePasskey: 'J’ai déjà une passkey',
    betaTitle: 'Bêta privée',
    betaText: 'Pour t’inscrire, ouvre ton lien d’invitation.',
    problems: {
      refused: 'La connexion Google n’a pas abouti. Réessaie, ou reçois un code par email.',
      notInvited: 'Pour t’inscrire, ouvre d’abord ton lien d’invitation.',
      addressExcluded: errors.addressExcluded,
      unmanagedAddress:
        'On ne peut pas utiliser l’adresse de ce compte Google. Demande plutôt un code par email.',
    },
    legal:
      'Réservé aux 18 ans et plus. L’abus d’alcool est dangereux pour la santé, à consommer avec modération.',
  },
  passkeys: {
    create: 'Créer une passkey',
    offer: 'La prochaine fois, sans code ?',
    offerText:
      'Avec une passkey, tu te connectes avec ton empreinte, ton visage ou le code de ton téléphone.',
    later: 'Plus tard',
    created: 'C’est fait',
    createdText: 'Tu retrouveras ta passkey dans les réglages, avec tes appareils.',
    understood: 'OK',
    problems: {
      notCreated: 'La passkey n’a pas été créée. Réessaie.',
      alreadyHere: 'Ton téléphone a déjà une passkey pour ce compte.',
      notUsed: errors.passkeyRefused,
    },
  },
  signIn: {
    emailTitle: 'Ton adresse email',
    email: 'Email',
    emailExample: 'prenom@exemple.fr',
    sendCode: 'Recevoir le code',
    codeTitle: 'Vérifie tes emails',
    codeText: (email: string) => `On a envoyé un code à ${email}. Il est valable 10 minutes.`,
    codeTextIfMember: (email: string) =>
      `Si un compte existe pour ${email}, tu vas recevoir un code. Il est valable 10 minutes.`,
    codeTextMembersOnly: (email: string) =>
      `Si un compte existe pour ${email}, tu vas recevoir un code. Pour t’inscrire, continue avec Google, ou réessaie demain.`,
    noAccount: 'Pas encore de compte ? Ouvre d’abord le lien d’invitation que tu as reçu.',
    code: 'Code à 6 chiffres',
    openSession: 'Me connecter',
    resend: 'Renvoyer un code',
    resent: 'Nouveau code envoyé',
    resendIn: (seconds: number) => `Renvoyer dans ${seconds} s`,
    changeEmail: 'Changer d’adresse',
    expiredTitle: 'Ce code est périmé',
    newCode: 'Recevoir un nouveau code',
    backHome: 'Retour à l’accueil',
  },
  newProfile: {
    title: 'Crée ton profil',
    username: 'Pseudo',
    badgeColor: 'Couleur de ta pastille',
    badgeColors,
    adult: 'J’ai 18 ans ou plus',
    adultHint: 'Coche la case pour continuer.',
    create: 'Créer mon profil',
  },
  report: {
    open: (name: string) => `Signaler ${name}`,
    title: 'Que veux-\u2060tu signaler ?',
    text: (name: string) =>
      `${name} ne saura pas que ça vient de toi. Si tu signales quelqu’un juste pour l’embêter, tu peux recevoir un blâme.`,
    subjects: {
      photo: 'Sa photo de profil',
      username: 'Son pseudo',
      description: 'Sa description',
    },
    send: 'Envoyer le signalement',
    sentTitle: 'Signalement envoyé',
    sentText: 'Merci, on va regarder.',
  },
  block: {
    open: (name: string) => `Bloquer ${name}`,
    question: (name: string) => `Bloquer ${name} ?`,
    text: (name: string) =>
      `Vous ne vous suivrez plus et vous ne vous verrez plus dans l’appli. On ne préviendra pas ${name}. Tu peux changer d’avis dans tes réglages.`,
    confirm: 'Bloquer',
    keep: 'Ne pas bloquer',
  },
  memberFeedback: {
    title: 'Envoyer un retour',
    intro:
      'Ton message est envoyé avec ton pseudo. On lit tous les messages, mais on ne peut pas répondre dans l’appli.',
    kind: 'De quoi s’agit-il ?',
    kinds: { idea: 'Une idée', problem: 'Un problème', other: 'Autre chose' },
    text: 'Ton message',
    hints: {
      idea: 'Qu’est-ce que tu aimerais pouvoir faire ?',
      problem: 'Qu’est-ce qui s’est passé, et sur quel écran ?',
      other: 'Une question, une remarque, ce que tu veux.',
    },
    length: (count: number, most: number) =>
      `${decimalFormat.format(count)} sur ${decimalFormat.format(most)}`,
    missing: 'Écris d’abord ton message.',
    sentTitle: 'Merci !',
    writeAnother: 'Écrire un autre message',
  },
  profileLink: {
    title: (name: string) => `${name} t’invite`,
    beers: (count: number) => `${beersCount(count)}, et toi ?`,
    text: 'Scanne tes bières et compare ta collection à la sienne.',
    needsInvitation: (name: string) =>
      `Pour t’inscrire, demande aussi le lien d’invitation à ${name}. Si tu as un compte, connecte-toi.`,
    share: 'Partager mon profil',
    sheetTitle: 'Ton lien de profil',
    invitationTitle: 'Ton invitation',
    kinds: 'Lien à partager',
    mine: 'Mon profil',
    code: 'QR code de ton profil',
    invitationCode: 'QR code de ton invitation',
    inviteText:
      'Ce lien permet de s’inscrire pendant la bêta, et il ouvre ton profil. Ne l’envoie qu’à des amis.',
    invite: 'Inviter un ami',
    invitationCopied: 'Lien d’invitation copié',
    invitationNotCopied: 'Le lien n’a pas été copié. Réessaie.',
    copy: 'Copier le lien',
    copied: 'Lien copié',
    notCopied: 'Le lien n’a pas été copié. Appuie longtemps dessus pour le copier.',
    send: 'Partager',
    back: 'Retour au profil',
  },
  profile: {
    memberSince: (date: Date) => `Membre depuis ${monthFormat.format(date)}`,
    figures: {
      beers: (count: number): string => (count > 1 ? 'bières' : 'bière'),
      formats: (count: number): string => (count > 1 ? 'formats' : 'format'),
    },
    otherColor: 'Autre',
    missing: 'Ce membre n’existe pas',
    missingText: 'Ce profil n’existe plus, ou le lien est incomplet.',
    seeFriends: 'Voir mes amis',
    favorites: 'Favoris',
    theirFavorites: 'Ses favoris',
    noFavorites: 'Choisis tes 4 favoris',
    chooseFavorites: 'Choisir mes favoris',
    changeFavorites: 'Changer',
    edit: 'Modifier mon profil',
    loading: 'Ton profil arrive',
    emptyTitle: 'Pas encore de bière',
    scan: 'Scanner une bière',
  },
  sentBeers: {
    title: 'Bières ajoutées',
    checked: 'On vérifie chaque bière que tu ajoutes. Si elle est acceptée, tu gagnes de l’XP.',
    count: (toCheck: number, approved: number, rejected: number) =>
      [
        toCheck > 0 && `${toCheck} en vérification`,
        approved > 0 && `${approved} ${approved > 1 ? 'acceptées' : 'acceptée'}`,
        rejected > 0 && `${rejected} ${rejected > 1 ? 'refusées' : 'refusée'}`,
      ]
        .filter(Boolean)
        .join(', '),
    sent: {
      newBeer: (day: string) => `${day}, nouvelle bière`,
      newCode: (day: string) => `${day}, nouveau code`,
      photo: (day: string) => `${day}, photo`,
    },
    deleted: 'Bière retirée',
    empty: 'Tu n’as encore rien ajouté.',
    statuses: { toCheck: 'En vérification', approved: 'Acceptée', rejected: 'Refusée' },
  },
  editProfile: {
    title: 'Mon profil',
    description: 'Description',
    length: (count: number, most: number) => `${count} sur ${most}`,
    save: 'Enregistrer',
  },
  unsavedChanges: {
    title: 'Partir sans enregistrer ?',
    text: 'Tes changements seront perdus.',
    stay: 'Rester ici',
    leave: 'Partir sans enregistrer',
  },
  profilePhoto: {
    title: 'Photo de profil',
    change: 'Changer la photo',
    text: 'Tous les membres peuvent voir ta photo. Si tu n’en mets pas, ils voient ta pastille.',
    take: 'Prendre une photo',
    pick: 'Choisir dans ma galerie',
    remove: 'Retirer la photo',
  },
  favorites: {
    title: 'Mes favoris',
    count: (count: number, most: number) => `${count} sur ${most}`,
    yourBeers: 'Tes bières',
    chosen: (name: string, place: number) => `${name}, favori ${place}`,
    chosenBeers: 'Favoris choisis',
    open: (place: number, name: string, format: string) => `Favori ${place}, ${name}, ${format}`,
    format: 'Format mis en avant',
    remove: 'Retirer des favoris',
    full: 'Ils se serrent déjà à 4. Retire d’abord un favori.',
    save: 'Enregistrer',
  },
  friends: {
    title: 'Amis',
    people: 'Tes potes',
    followingTitle: 'Abonnements',
    followersTitle: 'Abonnés',
    memberTitle: 'Profil d’un membre',
    followed: 'Dans tes amis',
    unfollowFriend: (name: string) => `Dans tes amis, ne plus suivre ${name}`,
    leaderboard: 'Classement',
    yourFriends: 'Tes amis',
    world: 'Le monde',
    amongFriends: 'entre amis',
    inTheWorld: 'au monde',
    rank: (rank: number) =>
      rank === 1
        ? { digits: 'N°\u202f1', suffix: '' }
        : { digits: decimalFormat.format(rank), suffix: 'e' },
    seeAllPlaces: (count: number) => `Voir les ${count}`,
    seeFirstPlaces: (count: number) => `Voir les ${count} premiers`,
    nobodyInTheWorld: 'Le podium est encore libre.',
    seeAll: 'Tout voir',
    seeAllOf: (title: string) => `Tout voir : ${title}`,
    ranked: (name: string, count: number, rank: string) =>
      `${name}, ${beersCount(count)}, ${rank} place`,
    leaderboardRule:
      'Chaque bière compte une seule fois, même si tu la rescannes. Dans le monde, tous les membres voient ton pseudo : tu peux sortir du classement dans les réglages.',
    you: 'Toi',
    following: (count: number): string => (count > 1 ? 'abonnements' : 'abonnement'),
    followers: (count: number): string => (count > 1 ? 'abonnés' : 'abonné'),
    pile: (name: string, count: number) => `${name}, ${beersCount(count)}`,
    counting: 'On compte les bières',
    aloneTitle: 'Invite tes amis',
    share: 'Partager',
    search: 'Chercher',
    shareMyLink: 'Partager mon lien',
    backToFriends: 'Retour aux amis',
    find: 'Trouver un ami',
    findByUsername: 'Chercher par pseudo',
    scanCode: 'Scanner son QR code',
    tooShort: 'Tape au moins 2 lettres de son pseudo.',
    nobodyTitle: 'Inconnu au comptoir',
    nobodyText: 'Personne n’a ce pseudo. Vérifie l’orthographe, ou envoie ton lien à ton ami.',
    follow: 'Suivre',
    followMember: (name: string) => `Suivre ${name}`,
    unfollowMember: (name: string) => `Ne plus suivre ${name}`,
    noFollowingTitle: 'Tu ne suis personne',
    noFollowersTitle: 'Personne à tes trousses',
  },
  comparison: {
    beersInCommon: (count: number) => `${beersCount(count)} en commun`,
    commonBeers: 'En commun',
    noCommonBeer: 'Pas encore de bière en commun',
    tastes: 'Vos goûts en commun',
    tastesRule: (fewestBeers: number, percentPerStar: number) =>
      `On compare vos notes sur les bières que vous avez notées tous les deux, à partir de ${fewestBeers}. Une étoile d’écart en moyenne fait baisser le score de ${percentPerStar}\u00a0%.`,
    agreement: (percent: number) => `${percent}\u00a0% d’accord`,
    fewRatings: 'Pas encore assez de notes en commun',
    mostDivisive: 'La bière qui vous sépare le plus',
    ratings: (mine: number | null, member: string, theirs: number | null) =>
      `toi ${ratingOutOfFive(mine)}, ${member} ${ratingOutOfFive(theirs)}`,
  },
  memberCollection: {
    screen: 'Collection d’un membre',
    title: (name: string) => `Collection ${ofName(name)}`,
    loading: 'Sa collection arrive.',
    emptyTitle: 'Pas encore de bière',
  },
  memberExtras: {
    screen: 'Hors-\u2060série d’un membre',
    title: (name: string) => `Hors-\u2060série ${ofName(name)}`,
    loading: 'Ses hors-\u2060série arrivent.',
  },
  memberSeries: {
    screen: 'Albums d’un membre',
    title: (name: string) => `Albums ${ofName(name)}`,
    one: 'Album d’un membre',
    crate: (name: string) => `La caisse ${ofName(name)}`,
    emptyTitle: 'Pas encore d’album',
    emptyText: 'Pas un seul de commencé pour l’instant.',
  },
  activity: {
    title: 'Actualité',
    uncapped: (count: number) => `a décapsulé ${beersCount(count)}`,
    discovered: 'Du jamais vu',
    cheer: (member: string, beer: string) => `Trinquer avec ${member}, ${beer}`,
    cheeredBy: (yours: boolean, others: readonly string[]): string | null => {
      const [first, ...rest] = yours ? ['Toi', ...others] : others
      if (first === undefined) return null
      return rest.length > 1
        ? `${first} et ${rest.length} autres`
        : listFormat.format([first, ...rest])
    },
    day: (date: Date, now: Date) => withFirst(frenchDayName(date, now)),
    loading: 'Les dernières bières de tes amis arrivent.',
    emptyTitle: 'C’est le calme plat',
    emptyText: 'Suis tes amis pour voir leurs dernières bières ici.',
  },
  settings: {
    title: 'Réglages',
    app: 'L’appli',
    account: 'Ton compte',
    devices: 'Connexion et appareils',
    blockedMembers: 'Membres bloqués',
    myData: 'Télécharger mes données',
    worldLeaderboard: 'Classement mondial',
    signOut: 'Se déconnecter',
    deleteAccount: 'Supprimer mon compte',
    deleteAccountQuestion: 'Supprimer ton compte ?',
    deleteAccountText: (username: string) =>
      `Le compte ${username}, sa collection, ses notes et ses favoris seront effacés. C’est définitif.`,
    keepAccount: 'Garder mon compte',
  },
  admin: {
    title: 'À faire',
    oneAddition: 'Ajout à vérifier',
    visibility: 'Visible par toi seul',
    locked: 'S’ouvre avec un code de ton appli',
    seeAdditions: (member: string) => `Voir les ajouts ${ofName(member)}`,
    correctBeer: 'Corriger la fiche',
    addBeer: 'Ajouter une bière',
    moveCode: 'Déplacer le code',
    checkCode: 'Vérifier le code',
    checkExtra: 'Vérifier la canette',
    beers: 'Bières',
    breweries: 'Brasseries',
    correctBrewery: 'Corriger la brasserie',
    changeTitle: 'Changement proposé',
    reportTitle: 'Profil signalé',
    feedbackTitle: 'Retour d’un membre',
    mergeTwo: 'Fusionner deux fiches',
    additions: 'Ses ajouts',
    secondCheck: 'Deuxième vérification',
    usage: 'Ce qui sert',
    assistant: 'Claude',
    connectAssistant: 'Connecter Claude',
  },
  language: {
    title: 'Langue',
    scope:
      'Tu reçois aussi tes emails dans cette langue. Les noms des bières et ce qu’écrivent les membres ne sont pas traduits.',
    phone: 'Celle du téléphone',
    today: { fr: 'Français aujourd’hui', en: 'Anglais aujourd’hui' },
  },
  theme: {
    title: 'Thème',
    scope: 'Le thème change seulement sur cet appareil.',
    choices: { phone: 'Celui du téléphone', light: 'Clair', dark: 'Sombre' },
  },
  notifications: {
    title: 'Notifications',
    outOf: (count: number, total: number) => `${count} sur ${total}`,
    fresh: (count: number) => `Notifications, ${countOf(count, 'nouvelle', 'nouvelles')}`,
    blocked:
      'Les notifications sont bloquées. Autorise-les pour Décaps’ dans les réglages de ton téléphone.',
    installFirst:
      'Sur iPhone, installe d’abord l’appli depuis Safari pour recevoir des notifications.',
  },
  feedback: {
    sounds: 'Sons',
    vibrations: 'Vibrations',
  },
  about: {
    title: 'À propos',
    privacy: 'Confidentialité',
    legalNotice: 'Mentions légales',
  },
  tools: {
    title: 'Outils',
    facts: 'Repères',
    unitPrice: 'Prix d’une unité d’alcool',
    bloodAlcohol: 'Taux d’alcoolémie',
    tiles: {
      bloodAlcohol: 'Taux d’alcool',
      unitPrice: 'Prix de l’unité',
      unwellFriend: 'Un ami va mal',
    },
  },
  news: {
    title: 'Nouveautés',
    version: (number: string) => `Version ${number}`,
    day: (date: Date) => withFirst(dateFormat.format(date)),
    kinds: { added: 'Nouveau', changed: 'Amélioré', fixed: 'Corrigé' },
    wording: ({ fr: words }: Wording) => words,
  },
  installation: {
    open: 'Installer l’appli',
    title: 'Installer Décaps’',
    ways: {
      safari: 'Sur iPhone, ouvre Décaps’ dans Safari pour l’installer.',
      menu: 'Ouvre le menu de ton navigateur, puis choisis « Installer » ou « Ajouter à l’écran d’accueil ». Dans Safari sur Mac, c’est « Ajouter au Dock ».',
    },
    steps: [
      'Touche Partager. Si tu ne le vois pas, touche d’abord les trois points.',
      'Choisis « Sur l’écran d’accueil »',
    ],
    install: 'Installer',
    later: 'Plus tard',
    understood: 'Compris',
  },
  scan: {
    title: 'Autorise la caméra',
    start: 'Lancer la caméra',
    aim: 'Vise le code',
    closer: 'Rapproche-toi',
    closerHint: 'Le code doit remplir le cadre',
    lightOn: 'Allumer la lampe',
    lightOff: 'Éteindre la lampe',
    again: 'Scanner une autre bière',
    serverDown: 'Le serveur nous ignore',
    offline: 'Pas de réseau',
    offlineHint: 'Même pas une petite barre. La fiche s’affichera dès que la connexion reviendra.',
    offlineAdditionHint:
      'Même pas une petite barre. Reste ici, la bière s’ajoutera dès que la connexion reviendra.',
    errors: {
      'camera-denied': {
        title: 'On est dans le noir',
        description:
          'La caméra est bloquée. Ouvre les réglages de ton téléphone, puis autorise-la pour Décaps’.',
      },
      'camera-missing': {
        title: 'Aucune caméra à l’horizon',
        description: 'Ouvre Décaps’ sur ton téléphone pour scanner.',
      },
      'insecure-context': {
        title: 'Adresse non sécurisée',
        description: 'Ouvre Décaps’ depuis son lien habituel.',
      },
      'camera-failed': {
        title: 'La caméra boude',
        description:
          'Elle ne démarre pas. Ferme les autres applis qui s’en servent, puis réessaie.',
      },
      'reader-not-loaded': {
        title: 'Le lecteur s’est perdu',
        description:
          'Il n’a pas pu se charger. Vérifie ta connexion, puis réessaie. Tu peux aussi taper le code à la main.',
      },
      'reader-failed': {
        title: 'Langue au chat',
        description:
          'Ce téléphone n’arrive pas à lire les codes-barres. Tu peux taper le code à la main.',
      },
    },
  },
  identify: {
    photoTitle: 'Nouveau code',
    photoText: 'Pose la bière et remplis la forme',
    photoTips: { light: 'À la lumière', logo: 'Logo de face', fingers: 'Sans les doigts' },
    lightProblems: {
      dark: 'Trop sombre, va sous une lampe',
      tinted: 'Lumière colorée, change de lampe',
    },
    photoProblems: {
      dark: {
        title: 'On n’y voit rien !',
        text: 'Le bas de la bouteille se perd dans le noir. Pose-la sous une lampe, devant un fond clair.',
      },
      tinted: {
        title: 'Ambiance boîte de nuit',
        text: 'Cette lumière change les couleurs de la bière. Reprends-la sous une lampe normale.',
      },
      blurry: {
        title: 'Ça a bougé !',
        text: 'La photo est floue. Pose la bière, tiens ton téléphone à deux mains et recommence.',
      },
    },
    keepPhoto: 'Garder quand même',
    sendAnyway: 'Envoyer quand même',
    takePhoto: 'Prendre la photo',
    pickPhoto: 'Prendre une photo',
    noCameraTitle: 'Ajoute une photo',
    beerInFormat: (name: string, format: string) => `${name} en ${format}`,
    noCameraText:
      'Pose la bière à la lumière, le logo vers toi, et prends-la en entier, sans tes doigts devant.',
    checkTitle: 'Vérifie la fiche',
    checkPhoto: 'Vérifie ta photo',
    photoThanks: 'Merci pour la photo !',
    photoSent: 'Tu la vois déjà sur ta fiche. On la vérifie avant de la montrer aux autres.',
    seeBeer: 'Voir la bière',
    photo: 'Ta photo',
    kind: 'Ce que tu ajoutes',
    kinds: { beer: 'Bière', ...extraFamilies },
    retakePhoto: 'Reprendre la photo',
    code: (printed: string) => `Code ${printed}`,
    name: 'Nom de la bière',
    nameExample: 'Marque et nom',
    suggestions: 'Déjà au catalogue',
    knownBeer: 'Déjà au catalogue',
    onLabel: 'Si c’est écrit dessus',
    variant: 'Version',
    variantExample: 'Blonde, IPA',
    variantWanted: 'Écris ce qui la distingue, comme Blonde ou IPA.',
    alcoholFree: 'Sans alcool',
    strength: 'Degré',
    strengthExample: '5,5',
    invalidStrength: 'Écris un nombre, comme 5,5.',
    origin: 'Brasserie ou pays',
    originExample: 'Souvent au dos',
    oneLookAlike: {
      question: 'C’est celle-ci ?',
      yes: 'Oui, c’est elle',
      no: 'Non, une autre',
    },
    severalLookAlikes: { question: 'C’est l’une d’elles ?', no: 'Aucune d’elles' },
    format: 'Format',
    formatMissing: 'Choisis son format.',
    add: 'Ajouter au catalogue',
    neverSeen: 'Du jamais vu',
    thanks: 'Merci ! On va vérifier la fiche.',
    blockedTitle: 'Tes ajouts sont bloqués',
    blockedText: 'Tu peux toujours scanner ce qui est au catalogue.',
    blockedUntil: (date: Date) =>
      `C’est jusqu’au ${withFirst(dayFormat.format(date))}. Tu peux toujours scanner ce qui est au catalogue.`,
    reviewed: 'Vérifiée par l’admin',
    aboutReview: 'Comment ta bière est vérifiée',
    reviewText:
      'L’admin regarde chaque nouvelle bière. Si tu inventes une bière ou si ta photo est déplacée, tu peux recevoir un blâme.',
  },
  strikes: {
    title: (rank: number) => (rank === 1 ? 'Tu as reçu un blâme' : `Tu as reçu un ${rank}e blâme`),
    reasons: {
      fakeBeer: 'Faux ajout',
      offTopicPhoto: 'Photo hors sujet',
      offensiveContent: 'Contenu offensant',
      abusiveReports: 'Signalements abusifs',
      falseInformation: 'Fausse info',
    },
    about: (reason: string, beerName: string | null) =>
      beerName === null ? reason : `${reason} : ${beerName}`,
    nextBlocks:
      'Si tu en reçois un autre, tu ne pourras plus rien ajouter au catalogue pendant 30 jours.',
    nextSuspends: 'Si tu en reçois un autre, ton compte sera suspendu.',
    blockedUntil: (date: Date) =>
      `Tu ne peux plus rien ajouter au catalogue jusqu’au ${withFirst(dayFormat.format(date))}.`,
    expires: (date: Date) =>
      `Ce blâme ne comptera plus à partir du ${withFirst(dayFormat.format(date))}.`,
    acknowledge: 'J’ai compris',
    write: 'Écrire à l’admin',
    suspendedTitle: 'Ton compte est suspendu',
    suspended: (deletion: Date) =>
      `Personne ne voit plus ton profil. Ton compte sera supprimé le ${withFirst(dayFormat.format(deletion))}, et tu ne pourras pas te réinscrire avec cette adresse pendant un an. Si tu penses que c’est une erreur, écris à l’admin avant cette date.`,
  },
  typeCode: {
    title: 'Taper le code',
    hint: 'Tape les 8 ou 13 chiffres imprimés sous le code-barres.',
    digits: 'Chiffres du code',
    count: (typed: number, expected: number) =>
      `${countOf(typed, 'chiffre', 'chiffres')} sur ${expected}`,
    wrongLength: 'Il faut 8 ou 13 chiffres',
    wrongCode: 'Un intrus s’est glissé dans les chiffres, vérifie-les',
    erase: 'Effacer le dernier chiffre',
    confirm: 'Valider le code',
  },
  codePhoto: {
    take: 'Prendre le code en photo',
    unread:
      'On a plissé les yeux, mais le code est illisible sur cette photo. Rapproche-toi, ou tape-le.',
  },
  newBeer: {
    title: 'Nouvelle bière',
    add: 'Je l’ajoute',
    added: 'Ajoutée !',
    level: (level: number) => `Niveau ${level}`,
    remaining: (experience: number) => `encore ${shortNumber(experience)}\u00a0XP`,
    earned: (experience: number) => `+${experience} XP`,
    firstColors,
    firstStyles,
    discovery: 'Personne ne l’avait',
    newBrand: 'Nouvelle marque',
    seeCollection: 'Voir ma collection',
    scanAnother: 'Scanner',
    seeBeer: 'Voir la bière',
    seeLevel: 'Voir mon niveau',
  },
  newFormat: {
    title: 'Nouveau format',
    ownedIn: (format: string) => `Déjà en ${format}`,
    ownedFormats: (count: number) => `Déjà en ${formatsCount(count)}`,
    added: 'Format ajouté !',
    noun: 'formats',
  },
  extras: {
    title: 'Hors-\u2060série',
    count: (count: number) => `${decimalFormat.format(count)} hors-\u2060série`,
    noun: 'hors-\u2060série',
    families: extraFamilies,
    notABeer: 'Ceci n’est pas une bière',
    stillNotABeer: 'Toujours pas une bière',
    wink: 'On a bien vu. On la garde quand même.',
    toCheck: 'On a bien vu. On la garde quand même, et on vérifie sa fiche.',
    name: 'Nom de la canette',
    nameExample: 'Marque et goût',
    nameMissing: 'Écris le nom de la canette, de 2 à 80 caractères.',
    beerAfterAll: 'Ce code est celui d’une bière du catalogue. Scanne-la à nouveau.',
    aboutReview: 'Comment ta canette est vérifiée',
    reviewText:
      'L’admin regarde chaque nouvelle canette. Si tu inventes une canette ou si ta photo est déplacée, tu peux recevoir un blâme.',
    add: 'Ajouter à mes hors-\u2060série',
    added: 'Adoptée !',
    noExperience: '0 XP, mais tout notre respect.',
    seeAll: 'Voir mes hors-\u2060série',
    addedOn: (date: Date) =>
      `Dans tes hors-\u2060série depuis le ${withFirst(dayFormat.format(date))}`,
    like: 'Aimer cette canette',
    unsaved: 'Ton avis nous a glissé des mains, il n’est pas enregistré. Réessaie.',
    search: 'Chercher une canette',
    noMatch: 'Aucune canette de ce nom',
    loading: 'Tes hors-\u2060série arrivent.',
    emptyTitle: 'Que de la bière, ici',
    scan: 'Scanner une canette',
    emptyText: 'Scanne une boisson énergisante, on fera semblant d’être surpris.',
    remove: 'Retirer la canette',
    removeThis: (name: string) => `Retirer ${name} ?`,
    removalWarning: 'Ta note et ton cœur seront effacés avec elle.',
    keep: 'Garder la canette',
  },
  limitReached: {
    title: 'Tout doux !',
    name: 'Limite d’ajouts',
    rule: 'Tu peux ajouter 5 nouvelles bières en 10 minutes, 8 en une heure, 15 en 4 heures et 30 en 24 heures. Celles que tu as déjà ne comptent pas.',
    nextAddition: (seconds: number) =>
      `Tu scannes plus vite que ton ombre. Tu pourras l’ajouter dans ${waitIn(seconds)}.`,
  },
  alreadyOwned: {
    title: 'Tu l’as déjà',
    text: (date: Date) => `Scannée le ${withFirst(dateFormat.format(date))}`,
  },
  wrongBeer: {
    title: 'Pas la bonne ?',
    text: (beer: string) => `Ce code correspond à ${beer}.`,
    knownBeer: 'Déjà au catalogue',
    same: 'Ce code correspond déjà à cette bière.',
    correctedTitle: 'C’est corrigé',
    correctedText: (beer: string) => `${beer} est dans ta collection.`,
    notedTitle: 'C’est noté',
    notedText: 'On va vérifier ce code.',
  },
  levelUp: {
    title: 'Niveau gagné',
    seePath: 'Voir le chemin',
    level: 'Niveau',
    text: (level: number) => `Tu passes au niveau ${level}`,
    next: (experience: number, level: number) =>
      `Encore ${decimalFormat.format(experience)} XP avant le niveau ${level}.`,
  },
  myLevel: {
    experience: (experience: number) => `${decimalFormat.format(experience)} XP`,
    gains: 'Gagner des XP',
    newBeer: 'Nouvelle bière',
    discoveredBeer: 'Et si personne ne l’avait',
    newFormat: 'Nouveau format',
    newCode: 'Code-barres inconnu',
    beerPhoto: 'Photo manquante',
    correction: 'Info ou correction validée',
    rules:
      'Tes ajouts au catalogue et tes corrections rapportent des XP une fois vérifiés. Une même info ne compte qu’une fois. La couleur, le style et la marque comptent dès qu’ils sont sur la fiche. Si tu supprimes une bière ou un format, tu perds les XP gagnés avec.',
  },
  tiers: {
    path: 'Tes capsules',
    names: {
      copper: 'Cuivre',
      silver: 'Argent',
      gold: 'Or',
      ruby: 'Rubis',
      emerald: 'Émeraude',
      brewer: 'Brasseur',
    },
    capsules: {
      copper: 'Capsule Cuivre',
      silver: 'Capsule Argent',
      gold: 'Capsule Or',
      ruby: 'Capsule Rubis',
      emerald: 'Capsule Émeraude',
      brewer: 'Capsule Brasseur',
    },
    next: (name: string, level: number) => `capsule ${name} au niveau ${level}`,
    at: (level: number) => `niveau ${level}`,
    reached: 'Gagnée',
    locked: 'À gagner',
  },
  firstTimes: {
    title: 'Tes premières fois',
    colors: 'Couleurs',
    styles: 'Styles',
    brands: 'Marques',
    outOf: (count: number, total: number) => `${count} sur ${total}`,
    done: 'Dans ta collection',
  },
  whichFormat: {
    title: 'Quel format\u00a0?',
    container: 'Contenant',
    volume: 'Volume',
    shape: 'Forme',
    others: 'Autres',
    otherVolumes: (count: number) => `Voir les ${count} autres volumes`,
    shapes: {
      ...formatKinds,
      slimCan: 'Fine',
      can: 'Classique',
      bottle: 'Classique',
      stubbyBottle: 'Trapue',
      aluminumBottle: 'Alu',
      plasticBottle: 'Plastique',
    },
    confirm: 'Valider ce format',
  },
  rightFormat: {
    open: 'Changer le format',
    change: 'Changer',
    changeOf: (format: string) => `Changer le format ${format}`,
    text: 'Le format est lié au code-barres. Si tu le changes, il change aussi pour les autres membres.',
    corrected: (beer: string, format: string) => `${beer} est en ${format}.`,
  },
  pack: {
    title: 'Bien tenté !',
    text: 'Les packs ne comptent pas. Scanne plutôt une canette ou une bouteille.',
    scanBeer: 'Scanner une bière',
  },
  collection: {
    beers: beersCount,
    formats: formatsCount,
    rating: (stars: number) => `note ${decimalFormat.format(stars)} sur 5`,
    liked: 'aimée',
    arrange: 'Affichage et tri',
    search: 'Chercher une bière',
    closeSearch: 'Fermer la recherche',
    arrangeAndFilter: (count: number) =>
      count === 0
        ? 'Trier et filtrer'
        : `Trier et filtrer, ${countOf(count, 'filtre actif', 'filtres actifs')}`,
    fromMemory: (readAt: Date, now: Date) =>
      `De mémoire : ${frenchDay(readAt, now)} à ${timeFormat.format(readAt)}`,
    colors: 'Couleurs',
    all: 'Toutes',
    colorGroups,
    layout: 'Affichage',
    layouts: { cards: 'Cartes', list: 'Liste' },
    order: 'Trier par',
    orders: {
      newest: 'Plus récentes',
      oldest: 'Plus anciennes',
      bestRated: 'Mieux notées',
      name: 'Nom, de A à Z',
      strongest: 'Degré le plus fort',
      lightest: 'Degré le plus léger',
      mostUnits: 'Le plus d’unités d’alcool',
      fewestUnits: 'Le moins d’unités d’alcool',
      largestFormat: 'Format le plus grand',
    },
    filterGroups: {
      color: 'Couleur',
      style: 'Style',
      format: 'Format',
      container: 'Contenant',
      size: 'Taille',
      opinions: { you: 'Ta note', member: 'Sa note' },
      strength: 'Degré',
      units: 'Unités d’alcool',
    },
    opinions: {
      liked: 'Aimées',
      fourStars: '4 étoiles et plus',
      threeStars: '3 étoiles et plus',
      unrated: 'Pas notées',
    },
    strengths: {
      alcoholFree: 'Sans alcool',
      light: 'Moins de 5 %',
      medium: '5 à 7 %',
      strong: 'Plus de 7 %',
    },
    units: {
      upToOneUnit: 'Jusqu’à 1 unité',
      oneToTwoUnits: '1 à 2 unités',
      moreThanTwoUnits: 'Plus de 2 unités',
    },
    clear: 'Tout effacer',
    show: (count: number) => `Voir ${beersCount(count)}`,
    noMatchTitle: 'Aucune bière à l’horizon',
    emptyTitle: 'Ça sonne creux ici',
    emptyText: 'Appuie sur Scanner pour décapsuler ta première bière.',
    firstBeer: '1re bière',
    loadingTitle: 'Chargement',
    loadingText: 'Ta collection arrive.',
    overflow: 'Doucement, ça mousse !',
  },
  beerPage: {
    title: 'Fiche de la bière',
    rate: 'Ta note',
    rateHint:
      'Glisse ton doigt sur les étoiles pour mettre une demi-étoile. Pour enlever ta note, glisse tout à gauche.',
    removeRating: 'Retirer ma note',
    about: 'La bière',
    traits: 'Couleur, style et degré',
    mystery: 'Encore un mystère',
    photo: 'Photo',
    yourFormats: 'Tes formats',
    everyFormat: 'Tous les formats !',
    formatsFound: (count: number, total: number) =>
      `${countOf(count, 'format', 'formats')} sur ${total}`,
    formats: 'Formats',
    moreActions: 'Plus d’actions',
    everyMember: 'Tous les membres',
    count: (count: number) => shortFormat.format(count),
    ratings: (count: number) => countOf(count, 'note', 'notes'),
    likes: 'j’aime',
    haveIt: 'l’ont',
    openApp: 'Ouvrir Décaps’',
    scannedOn: (date: Date) => `Scannée le ${withFirst(dayFormat.format(date))}`,
    friendsFormats: 'Les formats de tes amis',
    unsavedRating: 'Ta note a glissé, elle n’est pas enregistrée',
    unsavedLike: 'Ton cœur a eu un raté, il n’est pas enregistré',
    unsavedTaste: 'Le goût nous a échappé, il n’est pas enregistré',
    friendsHaveIt: (friends: readonly { readonly username: string }[]) =>
      friends.length > 1
        ? `${friends.length} amis l’ont aussi`
        : `${friends[0]?.username} l’a aussi`,
    atFriends: 'Chez tes amis',
    cheeredBy: (members: readonly string[]) =>
      `${listFormat.format(someNames(members, 'autres'))} ${members.length > 1 ? 'ont' : 'a'} trinqué à ta découverte`,
    completedBy: (members: readonly string[]) =>
      `Complétée par ${listFormat.format(someNames(members, 'autres'))}`,
    notYours: 'Pas dans ta collection',
    scanToRate: 'Scanne-la pour la noter.',
    photoMissing: 'Il manque sa photo',
    formatPhotoMissing: 'Il manque la photo de ce format',
    takeItsPhoto: 'Prends-la en photo.',
    unchecked:
      'Un membre vient d’ajouter cette bière au catalogue, et on n’a pas encore vérifié sa fiche. Tu verras son nom une fois la fiche vérifiée, ou dès que tu l’ajoutes à ta collection.',
    missing: 'Cette bière n’est plus au catalogue',
  },
  series: {
    title: 'Séries',
    count: (count: number) => countOf(count, 'série', 'séries').replace(/ (?=s)/, '\u00a0'),
    noun: (count: number): string => (count > 1 ? 'albums' : 'album'),
    one: 'Série',
    info: 'Une série réunit des bières qui vont ensemble : toutes les versions d’une même bière, une brasserie, un thème. Une bière compte dès qu’elle est dans ta collection, quel que soit son format.',
    formatsInfo:
      'Ici, tu retrouves tes bières qui existent en plusieurs formats. On les connaît par les codes-barres scannés, donc un nouveau peut encore arriver.',
    outOf: (count: number, total: number) => `${count} sur ${total}`,
    name: (title: string, count: string) => `${title}, ${count}`,
    complete: 'complète',
    everyFormat: 'tous les formats',
    full: 'Caisse pleine !',
    remaining: (count: number) => (count > 1 ? `Plus que ${count}` : 'Plus qu’une'),
    toFind: (count: number) => `${count} bières à trouver`,
    missing: (beer: string) => `${beer}, à trouver`,
    missingWished: (beer: string) => `${beer}, à trouver, dans ta liste d’envies`,
    why: 'Pourquoi celles-là ?',
    search: 'Chercher une série',
    nothing: 'Aucune série à ce nom',
    searchBeer: 'Chercher une bière',
    noBeer: 'Aucune bière à ce nom',
    sort: 'Trier',
    orders: {
      progress: 'Plus avancées',
      newest: 'Plus récentes',
      name: 'Nom, de A à Z',
      shortest: 'Plus courtes',
    },
    categoryNames: {
      brand: 'Marques',
      style: 'Styles',
      region: 'Voyages',
      theme: 'Thèmes',
      formats: 'Formats',
    },
    emptyTitle: 'Les caisses sont vides',
    emptyText: 'Le livreur a dû se perdre. Reviens bientôt, les premières séries sont en route.',
    goneTitle: 'Série introuvable',
    goneText: 'Cette caisse a quitté l’entrepôt. Il en reste d’autres à remplir.',
    seeAll: 'Voir toutes les séries',
    advanced: (count: number): string => (count > 1 ? 'Tes séries avancent' : 'Ta série avance'),
  },
  map: {
    title: 'Brasseries',
    info: 'Une brasserie compte dès que tu as une de ses bières. Si on ne sait pas encore qui brasse une bière, elle n’est pas sur la carte.',
    outOf: (count: number, total: number) => `${count} sur ${total}`,
    found: (count: number, total: number) =>
      `${countOf(count, 'brasserie', 'brasseries')} sur ${total}`,
    around: (city: string) => `${city} et alentours`,
    countries: (count: number) => `${count} pays`,
    group: (name: string, count: string) => `${name}, ${count}`,
    toFind: 'à trouver',
    closer: 'Zoomer',
    farther: 'Dézoomer',
    seeAll: 'Revoir tous les pays',
    emptyTitle: 'La carte est toute blanche',
    emptyText: 'Le cartographe cherche encore son crayon. Reviens bientôt.',
  },
  wishes: {
    title: 'Liste d’envies',
    card: 'Envies',
    wish: 'J’aimerais la goûter',
    wished: 'Dans ta liste d’envies',
    info: 'Une bière quitte la liste dès que tu la scannes et qu’elle rejoint ta collection. Personne d’autre que toi ne voit cette liste.',
    search: 'Chercher une envie',
    nothing: 'Pas dans ta liste',
    next: (count: number) => (count > 1 ? `Voir les ${count} suivantes` : 'Voir la suivante'),
    emptyTitle: 'Rien à chasser',
    emptyText:
      'Aucune bière en fuite pour l’instant. Si celle d’un ami te fait envie, touche le marque-page sur sa fiche, puis pars à sa recherche.',
    seeFriends: 'Voir les bières de mes amis',
  },
  sending: {
    open: 'Envoyer à un ami',
    title: (beer: string) => `Envoyer ${beer}`,
    rule: 'Tu peux envoyer une bière aux membres qui te suivent, une seule fois à chacun. Tu as 20 envois par jour.',
    recipients: 'Les membres qui te suivent',
    hasBeer: 'L’a déjà',
    isSent: 'Envoyée',
    chosenWord: 'Ton mot',
    words: {
      yourKind: 'C’est ton genre',
      loved: 'Gros coup de cœur',
      knowIt: 'Tu connais ?',
      lookAtTheLabel: 'Regarde l’étiquette',
    },
    send: (count: number) =>
      count === 0 ? 'Envoyer' : `Envoyer à ${countOf(count, 'ami', 'amis')}`,
    nobodyChosen: 'Choisis au moins un ami.',
    sent: (count: number) => `Envoyée à ${countOf(count, 'ami', 'amis')}`,
    nobody: 'Personne ne te suit encore',
    sentBy: (name: string) => `Envoyée par ${name}`,
    hadSent: (name: string) => `${name} te l’avait envoyée`,
    sendsYou: 't’envoie une bière',
    hasTasted: 'a goûté ta bière',
  },
  removal: {
    open: 'Supprimer',
    whatToRemove: 'Que veux-tu supprimer ?',
    beerAndFormats: (name: string, count: number) => `${name}, ${count} formats`,
    scannedOn: (date: Date) => `Scanné le ${withFirst(dayFormat.format(date))}`,
    removeFormat: (format: string) => `Supprimer ${format}`,
    removeWholeBeer: 'Supprimer toute la bière',
    removeThis: (name: string) => `Supprimer ${name} ?`,
    warning: 'Ta note, le goût noté et ton cœur seront effacés. Tu auras 6 secondes pour annuler.',
    removeBeer: 'Supprimer la bière',
    keepBeer: 'Garder la bière',
    beerRemoved: (name: string) => `${name} est supprimée`,
    formatRemoved: (format: string) => `Format supprimé : ${format}`,
    levelLost: (level: number) => `Tu repasses au niveau ${level}.`,
    undo: 'Annuler',
    beerNotRemoved: (name: string) => `${name} n’a pas été supprimée`,
    formatNotRemoved: (format: string) => `Format non supprimé : ${format}`,
    notGivenBack: 'L’annulation n’a pas marché',
  },
  missingInfo: {
    title: 'Il manque',
    info: 'Si l’info que tu envoies est juste, tu gagnes des XP une fois qu’on l’a vérifiée.',
    photo: 'Sa photo',
    formatPhoto: 'La photo de ce format',
    several: (names: readonly string[]) =>
      `Il manque ${listFormat.format(Array.from(names, (name) => name.toLowerCase()))}`,
    fields: { alcoholByVolume: 'Son degré', color: 'Sa couleur', style: 'Son style' },
    alone: {
      alcoholByVolume: 'Il manque son degré',
      color: 'Il manque sa couleur',
      style: 'Il manque son style',
    },
    hints: {
      alcoholByVolume: 'Regarde sur l’étiquette.',
      color: 'Blonde, ambrée, brune ?',
      style: 'IPA, lager, triple ?',
    },
    question: {
      alcoholByVolume: 'Quel est son degré ?',
      color: 'Quelle est sa couleur ?',
      style: 'Quel est son style ?',
    },
    thanks: 'Merci, on vérifie ça.',
  },
  suggestChange: {
    title: 'Proposer un changement',
    text: 'Tu peux proposer plusieurs changements à la fois. On les vérifie avant de changer la fiche.',
    wrong: 'Qu’est-ce qui est faux ?',
    nothingChosen: 'Choisis ce qui est faux.',
    fields: { name: 'Nom', color: 'Couleur', style: 'Style', alcoholByVolume: 'Degré' },
    right: {
      name: 'Le bon nom',
      color: 'La bonne couleur',
      style: 'Le bon style',
      alcoholByVolume: 'Le bon degré',
    },
    written: (fact: string) => `Sur sa fiche : ${fact}`,
    unwritten: 'Pas encore indiqué sur la fiche.',
    invalid: {
      name: errors.invalidBeerName,
      color: 'Choisis sa couleur.',
      style: 'Choisis son style.',
      alcoholByVolume: 'Écris le degré lu sur l’étiquette, comme 5,5.',
    },
    same: 'Les grands esprits se rencontrent, c’est déjà écrit sur la fiche.',
    thanksTitle: 'Merci',
    thanksText: 'On va vérifier ta proposition.',
    abuse:
      'L’admin vérifie chaque proposition. Si tu envoies n’importe quoi, tu peux recevoir un blâme.',
    back: 'Retour à la fiche',
  },
  abuseWarning: {
    title: 'Tout est juste ?',
    strikes: [
      { rank: '1er blâme', effect: 'Un avertissement' },
      { rank: '2e blâme', effect: 'Plus d’ajouts au catalogue pendant 30\u00a0jours' },
      { rank: '3e blâme', effect: 'Compte suspendu, puis supprimé' },
    ],
    honestMistake: 'Si tu te trompes de bonne foi, tu ne risques rien.',
    send: 'J’ai vérifié, j’envoie',
  },
  simulation: { open: 'Tester un cas', stop: 'Arrêter le test' },
  navigation: {
    label: 'Navigation',
    collection: 'Collection',
    series: 'Séries',
    scan: 'Scanner',
    friends: 'Amis',
    profile: 'Profil',
  },
  game: {
    title: 'Le jeu des capsules',
    play: 'Jouer en attendant',
    looseCap: 'Capsule mal serrée',
  },
  outage: OUTAGE_TEXTS.fr,
  opening: {
    motto: 'Chaque nouvelle bière te donne une capsule',
    slow: 'Le serveur se réveille, laisse-lui quelques secondes.',
  },
  notFound: {
    title: 'Cette page s’est évaporée',
    text: 'Elle n’existe plus, ou le lien est incomplet.',
    action: 'Retour à l’accueil',
    toCollection: 'Retour à ma collection',
  },
}
