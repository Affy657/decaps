import type { BadgeColor, Story } from '../api/client'
import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import { CENTILITERS_PER_LITER, type ContainerKind, type FormatKind } from '../domain/format'
import { dayNamesIn } from './days'
import { MEMBER_LANGUAGES } from './languages'
import type { Wording } from './news'
import { pluralsIn } from './plurals'
import { waitIn } from './wait'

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

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })
const frenchDayName = dayNamesIn('fr-FR')
const STARTS_WITH_A_VOWEL = /^[aeiouhàâäéèêëîïôöùûüœæ]/i
const ofMember = (name: string) => (STARTS_WITH_A_VOWEL.test(name) ? `d’${name}` : `de ${name}`)
const ratingOutOfFive = (rating: number | null) =>
  rating === null ? 'sans note' : `${decimalFormat.format(rating)} sur 5`
const withFirst = (date: string) => date.replace(/^1 /, '1er ')
const dayFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

const colorGroups: Record<BeerColor, string> = {
  blonde: 'Blondes',
  white: 'Blanches',
  amber: 'Ambrées',
  red: 'Rouges',
  brown: 'Brunes',
  black: 'Noires',
}

const countOf = pluralsIn('fr-FR')
const beersCount = (count: number) => countOf(count, 'bière', 'bières')
const formatsCount = (count: number) => countOf(count, 'format', 'formats')

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Ça n’a pas marché, le problème vient de nous. Réessaie plus tard.',
  invalidGtin: 'Ce code-barres n’est pas valide.',
  invalidEmail: 'Vérifie ton adresse email.',
  tooManyCodes: 'Attends un peu avant de demander un autre code.',
  noMoreCodesForNow:
    'On ne peut plus envoyer de code par email aujourd’hui. Continue avec Google, ou réessaie demain.',
  emailNotSent: 'L’email n’est pas parti. Réessaie dans un instant.',
  wrongCode: 'Ce n’est pas le bon code',
  expiredCode: 'Ce code n’est plus valable. Demandes-en un nouveau.',
  adultsOnly: 'Décaps’ est réservé aux 18 ans et plus.',
  invalidUsername: 'De 2 à 20 lettres ou chiffres, sans espace ni point à la fin',
  usernameTaken: 'Ce pseudo est déjà pris',
  signUpExpired: 'Reconnecte-toi pour créer ton profil.',
  notInvited: 'Pour t’inscrire, ouvre d’abord ton lien d’invitation.',
  addressExcluded:
    'Le compte lié à cette adresse a été supprimé après une suspension. Tu ne peux pas te réinscrire avec elle pendant un an.',
  accountSuspended: 'Ton compte est suspendu.',
  invalidPhoto: 'On ne peut pas utiliser cette photo. Essaie avec une autre.',
  invalidBeerName: 'Écris le nom de la bière, de 2 à 80 caractères.',
  unknownBeer: 'Cette bière n’est plus au catalogue. Écris son nom.',
  tooManyAdditions: 'Tu as ajouté 30 bières en un jour. Réessaie dans quelques heures.',
  unknownMember: 'Ce membre n’existe pas, ou il a supprimé son compte.',
  cannotFollowYourself: 'Tu ne peux pas te suivre toi-même.',
  cannotReportYourself: 'Tu ne peux pas te signaler toi-même.',
  additionsBlocked:
    'Tu ne peux plus ajouter de bière au catalogue. Tu peux toujours scanner celles qui y sont déjà.',
  beerToCheck: 'Cette fiche est encore à vérifier. Valide-la d’abord.',
  invalidDescription: 'Écris 80 caractères au plus.',
  invalidFavorites: 'Choisis 4 bières au plus.',
  invalidFeedback: 'Écris ton message, en 1\u00a0000 caractères au plus.',
  tooManyFeedback: 'Tu as envoyé 20 messages en un jour. Réessaie dans quelques heures.',
  breweryNameTaken: 'Cette brasserie existe déjà.',
  recipientUnavailable: 'Un de ces amis ne peut plus recevoir cette bière. Refais ton choix.',
  tooManySentBeers:
    'Tu peux envoyer une bière 20 fois par jour. Choisis moins d’amis, ou réessaie plus tard.',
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
    about: (subject: string) => `En savoir plus : ${subject}`,
    more: (count: number) => (count > 1 ? `Voir les ${count} autres` : 'Voir l’autre'),
    back: 'Retour',
    unreachable: 'Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.',
    appName: "Décaps'",
    close: 'Fermer',
    loading: 'Chargement',
    retry: 'Réessayer',
    send: 'Envoyer',
  },
  beer: {
    colors: beerColors,
    styles: beerStyles,
    containerKinds,
    formatKinds,
    alcohol: (percent: number) => `${decimalFormat.format(percent)}\u00a0%`,
    alcoholUnits: (count: number) => countOf(count, 'unité d’alcool', 'unités d’alcool'),
    alcoholUnitsNumber: (count: number) => decimalFormat.format(count),
    alcoholUnitName: 'unités d’alcool',
    alcoholUnitRule:
      'Unités d’alcool. Un demi (25 cl) à 5\u00a0% en contient une, soit 10 g d’alcool pur.',
    volume: (centiliters: number) =>
      centiliters < CENTILITERS_PER_LITER
        ? `${decimalFormat.format(centiliters)} cl`
        : `${decimalFormat.format(centiliters / CENTILITERS_PER_LITER)} L`,
    photo: (kind: string, name: string) => `${kind} de ${name}`,
    rank: (position: number) => (position === 1 ? '1re' : `${position}e`),
    noun: 'bière',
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
  beerInfo: {
    title: 'Infos',
    brewery: 'Brasserie',
    country: 'Pays',
    color: 'Couleur',
    style: 'Style',
    alcohol: 'Alcool',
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
    notedBy: (count: number) => `Noté par ${countOf(count, 'membre', 'membres')}`,
    hint: 'Une bière grillée a un goût de café, de caramel ou de chocolat. Retouche une capsule pour l’effacer.',
    confirm: 'Valider',
  },
  errors,
  home: {
    promise: 'Scanne tes bières et compare ta collection à celle de tes amis.',
    signInWithGoogle: 'Continuer avec Google',
    signInByEmail: 'Recevoir un code par email',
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
    expiredTitle: 'Ce code a expiré',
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
    averageRating: 'Note moyenne',
    noRating: 'Pas encore de note',
    uncolored: 'À préciser',
    otherColor: 'Autre',
    allFormats: 'Tout voir',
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
    newBeer: (day: string) => `${day}, nouvelle bière`,
    newCode: (day: string) => `${day}, nouveau code`,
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
    full: 'Retire d’abord un favori.',
    save: 'Enregistrer',
  },
  friends: {
    title: 'Amis',
    followingTitle: 'Mes amis',
    followersTitle: 'Qui te suit',
    memberTitle: 'Profil d’un membre',
    leaderboard: 'Classement',
    podium: 'Podium',
    seePodium: 'Voir le podium',
    seeAllPiles: 'Voir toutes les piles',
    seeWholeLeaderboard: 'Voir tout le classement',
    seeAll: 'Tout voir',
    seeAllOf: (title: string) => `Tout voir : ${title}`,
    ranked: (name: string, count: number, rank: string) =>
      `${name}, ${beersCount(count)}, ${rank} place`,
    leaderboardRule: 'Chaque bière compte une seule fois, même si tu la rescannes.',
    you: 'Toi',
    following: (count: number) => countOf(count, 'ami', 'amis'),
    followers: (count: number) => countOf(count, 'te suit', 'te suivent'),
    pile: (name: string, count: number) => `${name}, ${beersCount(count)}`,
    stacking: 'On empile les capsules',
    aloneTitle: 'Invite tes amis',
    share: 'Partager',
    search: 'Chercher',
    shareMyLink: 'Partager mon lien',
    backToFriends: 'Retour aux amis',
    find: 'Trouver un ami',
    findByUsername: 'Chercher par pseudo',
    scanCode: 'Scanner son QR code',
    tooShort: 'Tape au moins 2 lettres de son pseudo.',
    nobodyTitle: 'Personne avec ce pseudo',
    nobodyText: 'Vérifie l’orthographe, ou envoie-lui ton lien.',
    follow: 'Suivre',
    unfollow: 'Ne plus suivre',
    followMember: (name: string) => `Suivre ${name}`,
    unfollowMember: (name: string) => `Ne plus suivre ${name}`,
    noFollowingTitle: 'Tu ne suis personne',
    noFollowersTitle: 'Personne ne te suit encore',
  },
  comparison: {
    screen: 'Comparaison avec un membre',
    title: (name: string) => `Toi et ${name}`,
    compare: 'Comparer',
    collections: 'Vos collections',
    inCommon: 'en commun',
    beersInCommon: (count: number) => `${beersCount(count)} en commun`,
    commonBeers: 'En commun',
    noCommonBeer: 'Pas encore de bière en commun',
    statistics: 'Statistiques',
    formats: 'Formats',
    level: 'Niveau',
    averageRating: 'Note moyenne',
    favoriteColor: 'Couleur préférée',
    none: 'Aucune',
    seeCollection: 'Voir sa collection',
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
    title: (name: string) => `Collection ${ofMember(name)}`,
    see: 'Sa collection',
    loading: 'Sa collection arrive.',
    emptyTitle: 'Pas encore de bière',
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
    emptyTitle: 'Rien de neuf',
    emptyText: 'Suis tes amis pour voir leurs dernières bières ici.',
  },
  settings: {
    title: 'Réglages',
    account: 'Compte',
    signedInAs: (username: string) => `Tu utilises le compte ${username}`,
    signOut: 'Se déconnecter',
    deleteAccount: 'Supprimer mon compte',
    deleteAccountQuestion: 'Supprimer ton compte ?',
    deleteAccountText: (username: string) =>
      `Le compte ${username}, sa collection, ses notes et ses favoris seront effacés. C’est définitif.`,
    keepAccount: 'Garder mon compte',
  },
  admin: {
    title: 'À vérifier',
    oneAddition: 'Ajout à vérifier',
    visibility: 'Visible par toi seul',
    reportedProfiles: 'Profils signalés',
    newBeers: 'Nouvelles fiches',
    newCodes: 'Nouveaux codes-barres',
    disputedCodes: 'Codes contestés',
    suggestedChanges: 'Changements proposés',
    memberFeedback: 'Retours des membres',
    addedBy: (day: string, member: string | null) =>
      member === null ? `${day}, compte supprimé` : `${day}, par ${member}`,
    seeAdditions: (member: string) => `Voir les ajouts ${ofMember(member)}`,
    nothingTitle: 'Tout est vérifié',
    nothingText: 'Ce que les membres ajoutent ou proposent s’affichera ici.',
    handledTitle: 'C’est déjà traité',
    handledText: 'Il n’y a plus rien à vérifier ici.',
    seeReviews: 'Voir la liste',
    correctBeer: 'Corriger la fiche',
    checkCode: 'Vérifier le code',
    correctOne: 'Corriger une fiche',
    photoAndCodes: 'Photo et codes-barres',
    saveBeer: 'Enregistrer la fiche',
    saved: 'C’est enregistré.',
    saveInfo: 'Enregistrer les infos',
    storyIn: { french: 'Histoire en français', english: 'Histoire en anglais' },
    storyLength: (length: number, longest: number) => `${length} sur ${longest}`,
    incompleteStory: 'Remplis l’histoire dans les deux langues, ou laisse les deux vides.',
    breweries: 'Brasseries',
    addBrewery: 'Ajouter une brasserie',
    correctBrewery: 'Corriger la brasserie',
    saveBrewery: 'Enregistrer la brasserie',
    noBrewery: 'Aucune brasserie pour l’instant',
    missingBrewery: 'Cette brasserie n’existe pas',
    breweryFacts: { name: 'Nom', city: 'Ville', foundedIn: 'Année de création' },
    incompleteBrewery:
      'Donne au moins un nom et un pays. L’année s’écrit avec quatre chiffres, comme 1897. Pour l’histoire, remplis les deux langues ou laisse les deux vides.',
    enlargePhoto: 'Agrandir la photo',
    sentPhoto: 'Photo envoyée',
    seeProfile: 'Voir son profil',
    addPhoto: 'Ajouter une photo',
    changePhoto: 'Changer la photo',
    codes: 'Codes-barres',
    noCode: 'Aucun code-barres ne mène à cette fiche.',
    pack: 'Pack',
    saveCode: 'Enregistrer le code',
    detachCode: {
      action: 'Détacher le code',
      question: 'Détacher ce code ?',
      text: 'Au prochain scan, ce code sera inconnu et il faudra créer une fiche. Les collections ne changent pas.',
      keep: 'Garder le code',
    },
    brand: 'Marque',
    variant: 'Variante',
    style: 'Style',
    strength: 'Degré',
    color: 'Couleur de la bière',
    format: 'Format',
    unknown: 'À préciser',
    formatName: (kind: string, volume: string) => `${kind} ${volume}`,
    incomplete:
      'Il faut une marque, une variante, une couleur, et un degré comme 5,5 s’il est connu.',
    approveBeer: 'Valider la fiche',
    approveCode: 'Valider le code-barres',
    rejectBeer: {
      action: 'Supprimer la fiche',
      question: 'Supprimer cette fiche ?',
      text: 'La fiche et son code-barres seront retirés du catalogue. Les membres qui ont cette bière ne l’auront plus dans leur collection.',
      keep: 'Garder la fiche',
    },
    deleteBeer: {
      action: 'Supprimer la fiche',
      question: 'Supprimer cette fiche ?',
      text: (members: number) =>
        members === 0
          ? 'La fiche et ses codes-barres seront retirés du catalogue. Aucun membre n’a cette bière. C’est définitif.'
          : `La fiche et ses codes-barres seront retirés du catalogue. ${countOf(members, 'membre perdra cette bière et sa note', 'membres perdront cette bière et leur note')}. C’est définitif.`,
      keep: 'Garder la fiche',
    },
    rejectCode: {
      action: 'Refuser le code-barres',
      question: 'Refuser ce code-barres ?',
      text: 'Ce code sera retiré du catalogue. La fiche de la bière reste.',
      keep: 'Garder le code-barres',
    },
    disputed: 'Contestée',
    proposed: 'Proposée',
    claimedName: (name: string, member: string | null) =>
      member === null ? `Le bon nom proposé : ${name}` : `Le bon nom, selon ${member} : ${name}`,
    claimText:
      'Aux prochains scans, ce code ouvrira la fiche proposée. Les collections ne changent pas.',
    approveClaim: 'Corriger le code',
    rejectClaim: {
      action: 'Laisser le code où il est',
      question: 'Laisser ce code où il est ?',
      text: 'La contestation sera retirée de la liste. Le code garde sa fiche actuelle.',
      keep: 'Garder la contestation',
    },
    changeTitle: 'Changement proposé',
    fields: {
      name: 'Nom',
      brand: 'Marque',
      variant: 'Variante',
      style: 'Style',
      color: 'Couleur',
      alcoholByVolume: 'Degré',
    },
    currentValue: 'Sur sa fiche',
    proposedValue: 'Proposé',
    approveChange: 'Changer la fiche',
    rejectChange: {
      action: 'Refuser le changement',
      question: 'Refuser ce changement ?',
      text: 'La fiche reste comme elle est.',
      keep: 'Garder la proposition',
    },
    reportTitle: 'Profil signalé',
    reported: {
      photo: (day: string) => `${day}, photo signalée`,
      username: (day: string) => `${day}, pseudo signalé`,
      description: (day: string) => `${day}, description signalée`,
    },
    removeContent: {
      action: 'Retirer ce contenu',
      question: 'Retirer ce contenu ?',
      keep: 'Garder ce contenu',
    },
    removalEffects: {
      photo: 'Sa photo est effacée. Le membre garde son compte et sa collection.',
      username: 'Un pseudo neutre prend sa place. Le membre garde son compte et sa collection.',
      description: 'Sa description est effacée. Le membre garde son compte et sa collection.',
    },
    noLongerShown: 'N’est plus affiché',
    acceptReport: {
      action: 'Accepter le signalement',
      question: 'Accepter le signalement ?',
      text: 'Il n’y a plus rien à retirer, mais tu peux donner un blâme.',
      keep: 'Annuler',
    },
    ignoreReport: 'Ignorer le signalement',
    abusiveReport: {
      action: 'Signalement abusif',
      question: 'Signalement abusif ?',
      text: 'Le profil reste comme il est. Les membres qui l’ont signalé reçoivent un blâme.',
      keep: 'Annuler',
    },
    feedbackTitle: 'Retour d’un membre',
    received: {
      idea: (day: string) => `${day}, une idée`,
      problem: (day: string) => `${day}, un problème`,
      other: (day: string) => `${day}, autre chose`,
    },
    handleFeedback: 'Marquer comme traité',
    mergeThis: 'Fusionner avec une autre',
    mergeTwo: 'Fusionner deux fiches',
    mergeWith: 'Fusionner avec',
    merge: 'Fusionner',
    searchBeer: 'Chercher une fiche',
    tooShort: 'Tape au moins 2 lettres de son nom.',
    noBeerTitle: 'Aucune fiche avec ce nom',
    noBeerText: 'Vérifie l’orthographe, ou tape seulement le début.',
    entryFacts: (members: number, codes: number) =>
      `${countOf(members, 'membre', 'membres')}, ${countOf(codes, 'code-barres', 'codes-barres')}`,
    kept: 'On garde',
    removed: 'Disparaît',
    mergeText:
      'Les codes-barres et les notes passent sur la fiche gardée. Personne ne perd sa bière.',
    confirmMerge: 'Fusionner les fiches',
    swap: 'Inverser les deux',
    additions: 'Ses ajouts',
    additionCount: (added: number, rejected: number) =>
      `${countOf(added, 'fiche ajoutée', 'fiches ajoutées')}, ${countOf(rejected, 'refusée', 'refusées')}`,
    latest: 'Ses derniers ajouts',
    noAddition: 'Aucun ajout pour l’instant.',
    deletedBeer: 'Fiche supprimée',
    statuses: { toCheck: 'À vérifier', approved: 'Validée', rejected: 'Refusée' },
    block: 'Bloquer ses ajouts',
    blockQuestion: (member: string) => `Bloquer les ajouts ${ofMember(member)} ?`,
    blockText:
      'Ce membre ne pourra plus ajouter de fiche. Il garde son compte, sa collection et ses notes. Ses fiches à vérifier restent dans la liste, et tu peux le débloquer quand tu veux.',
    cancel: 'Annuler',
    blocked: (date: Date) =>
      `Ses ajouts sont bloqués depuis le ${withFirst(dayFormat.format(date))}`,
    blockedUntil: (date: Date) =>
      `Ses ajouts sont bloqués jusqu’au ${withFirst(dayFormat.format(date))}`,
    unblock: 'Débloquer ses ajouts',
    suspended: (deletion: Date) =>
      `Son compte est suspendu. Il sera supprimé le ${withFirst(dayFormat.format(deletion))}.`,
    suspendedAccounts: 'Comptes suspendus',
    deletedOn: (deletion: Date) => `Supprimé le ${withFirst(dayFormat.format(deletion))}`,
    suspendNow: 'Suspendre tout de suite',
    strike: 'Blâme',
    strikes: 'Blâmes',
    noStrike: 'Aucun blâme.',
    withoutStrike: 'Aucun',
    chooseReason: 'Choisir une raison',
    strikeDates: (given: Date, expires: Date) =>
      `Donné le ${withFirst(dayFormat.format(given))}, compte jusqu’au ${withFirst(dayFormat.format(expires))}`,
    nextStrikes: {
      warning: 'C’est son premier blâme, un simple avertissement.',
      additionsBlocked: 'Ses ajouts seront aussi bloqués pendant 30 jours.',
      accountSuspended: 'Son compte sera suspendu, puis supprimé au bout de 30 jours.',
    },
    giveStrike: {
      action: 'Donner un blâme',
      question: (member: string) => `Donner un blâme à ${member} ?`,
      text: 'Ne donne pas de blâme pour une erreur de bonne foi. Tu pourras le retirer quand tu veux.',
      keep: 'Annuler',
    },
    takeBackStrike: {
      action: 'Retirer',
      question: 'Retirer ce blâme ?',
      text: 'Ce blâme ne comptera plus. S’il avait bloqué ses ajouts ou suspendu son compte, ça s’arrête aussi.',
      keep: 'Garder le blâme',
    },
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
    scope:
      'Tu reçois une notification quand un membre te suit, trinque avec toi, t’envoie une bière ou goûte celle que tu lui as envoyée, et quand ton ajout est validé.',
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
    factsTitle: 'Repères sur l’alcool',
    source: (name: string) => `Source : ${name}`,
    call: (phoneNumber: string) => `Appeler le ${phoneNumber}`,
    checkedOn: (date: Date) => `Chiffres vérifiés le ${dateFormat.format(date)}.`,
    facts: {
      driving: {
        title: 'Conduire en France',
        figures: [
          { name: 'Interdit dès', value: '0,5\u00a0g/L' },
          { name: 'Jeune permis, dès', value: '0,2\u00a0g/L' },
        ],
        paragraphs: [
          'Si tu as bu, ne conduis pas. Laisse le volant à quelqu’un qui n’a rien bu, ou dors sur place.',
          'Avec un permis probatoire ou en conduite accompagnée, une seule unité d’alcool peut suffire à atteindre la limite.',
          'À partir de là, tu perds 6\u00a0points et tu paies en général 135\u00a0€ d’amende. Dès 0,8\u00a0g/L, c’est un délit, avec jusqu’à 3\u00a0ans de prison et 9\u00a0000\u00a0€ d’amende.',
        ],
      },
      unwellFriend: {
        title: 'Un ami va mal',
        figures: [],
        paragraphs: [
          'S’il somnole de façon anormale, couche-le sur le côté, en position latérale de sécurité. Couvre-le, parle-lui et reste avec lui.',
          'S’il ne répond pas, respire mal ou a la peau froide, appelle tout de suite. Appelle aussi au moindre doute.',
        ],
      },
      unit: {
        title: 'Une unité d’alcool',
        figures: [
          { name: 'Alcool pur', value: '10\u00a0g' },
          { name: 'Bière à 5\u00a0%', value: '25\u00a0cl' },
        ],
        paragraphs: ['Une canette de 50\u00a0cl à 8\u00a0% compte déjà pour 3,2 unités d’alcool.'],
      },
      soberingUp: {
        title: 'Faire baisser son taux',
        figures: [
          { name: 'Une unité ajoute', value: '0,20 à 0,25\u00a0g/L' },
          { name: 'Une heure enlève', value: '0,10 à 0,15\u00a0g/L' },
        ],
        paragraphs: [
          'Seul le temps fait baisser le taux. Le café et les autres astuces n’y changent rien.',
          'Ce sont des moyennes, et ton corps peut réagir autrement. Ne t’en sers jamais pour décider de conduire.',
        ],
      },
      health: {
        title: 'Limiter les risques',
        figures: [
          { name: 'Par jour, au plus', value: '2 unités' },
          { name: 'Par semaine, au plus', value: '10 unités' },
          { name: 'Sans alcool, au moins', value: '2 jours par semaine' },
        ],
        paragraphs: [
          'Ne bois pas d’alcool pendant la grossesse et l’allaitement, avec certains médicaments, ou si tu conduis.',
        ],
      },
      talking: {
        title: 'En parler',
        figures: [],
        paragraphs: [
          'Pour toi ou pour un proche, Alcool info service répond tous les jours de 8\u00a0h à 23\u00a0h. L’appel est anonyme et non surtaxé.',
        ],
      },
    },
  },
  news: {
    title: 'Nouveautés',
    version: (number: string) => `Version ${number}`,
    day: (date: Date) => withFirst(dateFormat.format(date)),
    kinds: { added: 'Nouveau', changed: 'Amélioré', fixed: 'Corrigé' },
    wording: ({ fr: words }: Wording) => words,
  },
  privacy: {
    summary:
      'Décaps’ garde seulement ce qui sert à faire marcher l’appli, et ne s’en sert pas pour la publicité. Tu peux supprimer ton compte depuis les réglages.',
    owner: {
      title: 'Qui s’occupe de tes données',
      text: (name: string) =>
        `${name}, qui a créé Décaps’. Pour toute question, écris à cette adresse :`,
    },
    sections: [
      {
        title: 'Ce que Décaps’ garde',
        paragraphs: [
          'Ces données servent à te fournir l’appli. Sans elles, tu ne peux pas avoir de compte. Tu confirmes aussi avoir 18 ans ou plus, sans donner ta date de naissance.',
        ],
        entries: [
          {
            name: 'Ton profil',
            text: 'Ton pseudo, ta couleur de pastille, ta langue et ta date d’arrivée, jusqu’à la suppression du compte. Ta photo et ta description, si tu en mets, jusqu’à ce que tu les retires.',
          },
          {
            name: 'Une empreinte de ton adresse email',
            text: 'Elle sert à te reconnaître et ne permet pas de relire l’adresse. Elle reste jusqu’à la suppression du compte.',
          },
          {
            name: 'Ta collection',
            text: 'Tes bières scannées, tes notes, les goûts que tu notes et tes cœurs, jusqu’à ce que tu les retires ou que tu supprimes ton compte.',
          },
          {
            name: 'Les amis que tu suis',
            text: 'Pour le classement et l’actualité, jusqu’à ce que tu arrêtes de les suivre ou que tu supprimes ton compte.',
          },
          {
            name: 'Quand tu trinques avec un ami',
            text: 'La bière concernée, jusqu’à ce que tu changes d’avis, que ton ami retire sa bière ou que l’un de vous supprime son compte.',
          },
          {
            name: 'Les bières que tu envoies',
            text: 'À quel ami, quand, avec quel mot et le jour où il la goûte, jusqu’à la suppression de ton compte ou du sien.',
          },
          {
            name: 'Les bières que tu ajoutes au catalogue',
            text: 'Leur nom et ta photo, qui sert à préparer la fiche et que les autres membres ne voient pas. Tout reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Les erreurs que tu signales sur une bière',
            text: 'Ce que tu proposes, jusqu’à ce que tu proposes autre chose. Tout reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Les profils que tu signales',
            text: 'Ce que tu signales, pour que l’admin décide. Le membre signalé ne sait jamais que c’est toi. Le signalement reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Ce que d’autres signalent sur ton profil',
            text: 'Quand quelqu’un signale ta photo, ton pseudo ou ta description, on les garde jusqu’à la décision de l’admin, même si tu les changes. Ils sont effacés la nuit suivante, ou avec ton compte.',
          },
          {
            name: 'Les blâmes que tu reçois',
            text: 'Seuls l’admin et toi voyez la raison, la bière et la date. Un blâme ne compte plus après 6 mois, et il est effacé un mois plus tard, ou avec ton compte.',
          },
          {
            name: 'L’empreinte de ton email, si ton compte est supprimé pendant une suspension',
            text: 'On la garde un an, pour refuser une nouvelle inscription avec cette adresse. Elle ne permet pas de retrouver l’adresse.',
          },
          {
            name: 'Les retours que tu envoies',
            text: 'Ton message et ton pseudo, que seul l’admin lit, jusqu’à la suppression du compte.',
          },
          {
            name: 'L’adresse de notification de ton téléphone',
            text: 'Si tu actives les notifications, jusqu’à ce que tu les coupes, que tu te déconnectes ou que tu supprimes ton compte.',
          },
          {
            name: 'Tes connexions et les codes envoyés',
            text: 'Pour la sécurité. Ils sont effacés dans la nuit une fois expirés, un jour plus tard pour les codes.',
          },
        ],
      },
      {
        title: 'Ce que voient les autres membres',
        paragraphs: [
          'Ton pseudo, ta pastille, ta photo, ta description, tes favoris, ta collection et tes notes. Jamais ton adresse email.',
          'Quand tu trinques avec un ami, lui et ceux qui le suivent voient ton pseudo sous sa bière.',
          'Quand tu goûtes une bière qu’un ami t’a envoyée, il en est prévenu.',
          'Le goût que tu notes compte dans la moyenne de la bière, sans ton nom. Elle ne s’affiche qu’à partir de trois membres.',
          'Sans compte, le lien de ton profil montre seulement ton pseudo, ta pastille et combien de bières et de formats tu as.',
          'Tes notes, tes cœurs et tes goûts comptent aussi, sans ton nom, dans les totaux de chaque bière, visibles même sans compte.',
        ],
        entries: [],
      },
      {
        title: 'La caméra',
        paragraphs: [
          'Elle lit le code-barres directement sur ton téléphone. L’image du scan n’est pas envoyée.',
        ],
        entries: [],
      },
      {
        title: 'Qui d’autre reçoit des données',
        paragraphs: [
          'Pour Resend, l’envoi vers les États-Unis est encadré par les clauses types de la Commission européenne.',
        ],
        entries: [
          {
            name: 'Google Cloud et Firebase',
            text: 'L’appli, les photos et les journaux techniques, avec ton adresse IP, gardés 30 jours. En Belgique, et sur le réseau mondial de Google pour afficher les pages.',
          },
          { name: 'Neon', text: 'La base de données, en Allemagne.' },
          {
            name: 'Resend',
            text: 'Ton adresse email et le code envoyé, gardés 30 jours aux États-Unis.',
          },
          {
            name: 'Sentry',
            text: 'Les rapports d’erreurs, sans ton identité ni ton adresse IP, gardés 90 jours au plus, en Allemagne.',
          },
          {
            name: 'Google, si tu te connectes avec',
            text: 'Le fait que tu te connectes à Décaps’, selon les règles de Google.',
          },
          {
            name: 'Apple, Google, Mozilla ou Microsoft, si tu actives les notifications',
            text: 'Celui qui a fait ton téléphone ou ton navigateur transporte la notification, chiffrée : il sait qu’il y en a une, sans pouvoir la lire.',
          },
          {
            name: 'Anthropic',
            text: 'Les photos de bières que tu proposes, pour préparer leur fiche. Elles sont gardées aux États-Unis.',
          },
        ],
      },
      {
        title: 'Pas de publicité, pas de suivi',
        paragraphs: [
          'Décaps’ n’utilise aucun outil de mesure d’audience ni de publicité. Le seul cookie sert à te garder connecté. Ton téléphone retient aussi quelques choix, comme la langue.',
        ],
        entries: [],
      },
      {
        title: 'Les sauvegardes',
        paragraphs: [
          'Une copie de la base est faite chaque nuit et gardée 30 jours. Après la suppression de ton compte, tes données disparaissent donc des sauvegardes au bout de 30 jours.',
        ],
        entries: [],
      },
    ],
    rights: {
      title: 'Tes droits',
      paragraphs: [
        'Tu peux demander à voir tes données, à les corriger, à les récupérer, à limiter leur usage ou à les effacer. Tu effaces ton compte toi-même dans les réglages. Pour le reste, écris à l’adresse plus haut.',
        'La sécurité et les journaux techniques reposent sur notre intérêt légitime à protéger l’appli.',
        'Si la réponse ne te convient pas, tu peux t’adresser à la CNIL.',
      ],
      complaint: 'Écrire à la CNIL',
    },
  },
  legalNotice: {
    publisher: 'Éditeur',
    publisherText: (name: string) => `${name}, à titre personnel et non professionnel.`,
    host: 'Hébergeur',
    sections: [
      {
        title: 'Contenu',
        paragraphs: [
          'Les noms et les marques de bières appartiennent à leurs propriétaires. Décaps’ n’a aucun lien avec les brasseries et ne vend rien.',
        ],
        entries: [],
      },
      {
        title: 'Alcool',
        paragraphs: [
          'L’appli est réservée aux personnes de 18 ans et plus. L’abus d’alcool est dangereux pour la santé, à consommer avec modération.',
        ],
        entries: [],
      },
    ],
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
    simulate: 'Simuler une nouvelle bière',
    serverDown: 'Le serveur ne répond pas',
    offline: 'Pas de réseau',
    offlineHint: 'La fiche s’affichera dès que la connexion reviendra.',
    errors: {
      'camera-denied': {
        title: 'La caméra est bloquée',
        description: 'Ouvre les réglages de ton téléphone, puis autorise la caméra pour Décaps’.',
      },
      'camera-missing': {
        title: 'Aucune caméra trouvée',
        description: 'Ouvre Décaps’ sur ton téléphone pour scanner.',
      },
      'insecure-context': {
        title: 'Adresse non sécurisée',
        description: 'Ouvre Décaps’ depuis son lien habituel.',
      },
      'camera-failed': {
        title: 'La caméra ne démarre pas',
        description: 'Ferme les autres applis qui s’en servent, puis réessaie.',
      },
      'reader-not-loaded': {
        title: 'Le lecteur n’a pas pu se charger',
        description: 'Vérifie ta connexion, puis réessaie. Tu peux aussi taper le code à la main.',
      },
      'reader-failed': {
        title: 'Lecture impossible',
        description:
          'Ce téléphone n’arrive pas à lire les codes-barres. Tu peux taper le code à la main.',
      },
    },
  },
  identify: {
    photoTitle: 'Nouveau code',
    photoText: 'Photographie la bière entière',
    takePhoto: 'Prendre la photo',
    pickPhoto: 'Prendre une photo',
    noCameraTitle: 'Ajoute une photo',
    noCameraText: 'Photographie la bière entière.',
    checkTitle: 'Vérifie la fiche',
    photo: 'Ta photo de la bière',
    retakePhoto: 'Reprendre la photo',
    code: (printed: string) => `Code ${printed}`,
    name: 'Nom de la bière',
    nameExample: 'Marque et nom',
    suggestions: 'Déjà au catalogue',
    knownBeer: 'Déjà au catalogue',
    format: 'Format',
    chooseFormat: 'Choisir',
    changeFormat: 'Changer',
    formatMissing: 'Choisis son format.',
    add: 'Ajouter au catalogue',
    neverSeen: 'Du jamais vu',
    thanks: 'Merci ! On va vérifier la fiche.',
    blockedTitle: 'Tes ajouts sont bloqués',
    blockedText: 'Tu peux toujours scanner les bières du catalogue.',
    blockedUntil: (date: Date) =>
      `C’est jusqu’au ${withFirst(dayFormat.format(date))}. Tu peux toujours scanner les bières du catalogue.`,
    reviewed: 'Vérifiée par l’admin',
    aboutReview: 'Comment ta bière est vérifiée',
    reviewText:
      'L’admin regarde chaque nouvelle bière. Si tu inventes une bière ou si ta photo est déplacée, tu peux recevoir un blâme.',
  },
  strikes: {
    title: (rank: number) => (rank === 1 ? 'Tu as reçu un blâme' : `Tu as reçu un ${rank}e blâme`),
    reasons: {
      fakeBeer: 'Fausse bière',
      offTopicPhoto: 'Photo hors sujet',
      offensiveContent: 'Contenu offensant',
      abusiveReports: 'Signalements abusifs',
    },
    about: (reason: string, beerName: string | null) =>
      beerName === null ? reason : `${reason} : ${beerName}`,
    nextBlocks:
      'Si tu en reçois un autre, tu ne pourras plus ajouter de bières au catalogue pendant 30 jours.',
    nextSuspends: 'Si tu en reçois un autre, ton compte sera suspendu.',
    blockedUntil: (date: Date) =>
      `Tu ne peux plus ajouter de bières au catalogue jusqu’au ${withFirst(dayFormat.format(date))}.`,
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
    wrongCode: 'Vérifie les chiffres, l’un d’eux est faux',
    erase: 'Effacer le dernier chiffre',
    confirm: 'Valider le code',
  },
  codePhoto: {
    take: 'Prendre le code en photo',
    unread: 'On n’arrive pas à lire le code sur cette photo. Rapproche-toi, ou tape-le.',
  },
  newBeer: {
    title: 'Nouvelle bière',
    level: (level: number) => `Niveau ${level}`,
    remaining: (experience: number) => `encore ${experience} XP`,
    earned: (experience: number) => `+${experience} XP`,
    firstColors,
    firstStyles,
    newBrand: 'Nouvelle marque',
    seeCollection: 'Voir ma collection',
    scanAnother: 'Scanner une autre',
    seeBeer: 'Voir sa fiche',
    seeLevel: 'Voir mon niveau',
  },
  newFormat: {
    title: 'Nouveau format',
    noun: 'formats',
  },
  notOwned: {
    title: 'Tu ne l’as pas',
    add: 'Je l’ai goûtée',
  },
  limitReached: {
    title: 'Pas encore ajoutée',
    name: 'Limite d’ajouts',
    rule: 'Tu peux ajouter 5 nouvelles bières en 10 minutes, 8 en une heure, 15 en 4 heures et 30 en 24 heures. Celles que tu as déjà ne comptent pas.',
    nextAddition: (seconds: number) => `Prochain ajout dans ${waitIn(seconds)}`,
  },
  alreadyOwned: {
    title: 'Tu l’as déjà',
    missingFormat: (format: string) => `Pas encore en ${format}`,
    addFormat: 'Ajouter ce format',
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
      `Encore ${experience} XP avant le niveau ${level}.`,
  },
  myLevel: {
    experience: (experience: number) => `${decimalFormat.format(experience)} XP`,
    total: (experience: number) => `${decimalFormat.format(experience)} XP en tout`,
    gains: 'Ce qui rapporte des XP',
    newBeer: 'Une nouvelle bière',
    discoveredBeer: 'En plus, si elle manquait au catalogue',
    newFormat: 'Un nouveau format d’une bière que tu as',
    newColor: 'Une première couleur',
    newStyle: 'Un premier style',
    newBrand: 'Une nouvelle marque',
    newCode: 'Un code-barres qui manquait au catalogue',
    correction: 'Une correction acceptée',
    rules:
      'Tes ajouts au catalogue et tes corrections rapportent des XP une fois vérifiés. La couleur, le style et la marque comptent dès qu’ils sont sur la fiche. Si tu supprimes une bière ou un format, tu perds les XP gagnés avec.',
  },
  tiers: {
    path: 'Chemin des capsules',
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
    title: 'Quel format ?',
    container: 'Contenant',
    families: {
      usual: 'Courants',
      can: 'Canettes',
      bottle: 'Bouteilles',
      large: 'Grands formats',
      keg: 'Fûts',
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
    title: 'Les packs ne comptent pas',
    text: 'Scanne plutôt une canette ou une bouteille.',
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
    filter: 'Filtrer',
    activeFilters: (count: number) =>
      `Filtrer, ${countOf(count, 'filtre actif', 'filtres actifs')}`,
    colors: 'Couleurs',
    all: (count: number) => `Toutes ${count}`,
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
    noMatchTitle: 'Aucune bière ne correspond',
    emptyTitle: 'Ta collection est vide',
    emptyText: 'Appuie sur Scanner pour décapsuler ta première bière.',
    firstBeer: '1re bière',
    loadingTitle: 'Chargement',
    loadingText: 'Ta collection arrive.',
  },
  beerPage: {
    title: 'Fiche de la bière',
    rate: 'Ta note',
    rateHint:
      'Glisse ton doigt sur les étoiles pour mettre une demi-étoile. Pour enlever ta note, glisse tout à gauche.',
    removeRating: 'Retirer',
    colorAndStyle: 'Couleur et style',
    yourFormats: 'Tes formats',
    formats: 'Formats',
    moreActions: 'Plus d’actions',
    everyMember: 'Tous les membres',
    count: (count: number) => shortFormat.format(count),
    ratings: (count: number) => countOf(count, 'note', 'notes'),
    likes: 'j’aime',
    haveIt: 'l’ont',
    openApp: 'Ouvrir Décaps’',
    scannedOn: (date: Date) => withFirst(dayFormat.format(date)),
    friendsFormats: 'Les formats de tes amis',
    unsavedRating: 'Ta note n’a pas été enregistrée',
    unsavedLike: 'Ton cœur n’a pas été enregistré',
    unsavedTaste: 'Le goût n’a pas été enregistré',
    friendsHaveIt: (friends: readonly { readonly username: string }[]) =>
      friends.length > 1
        ? `${friends.length} amis l’ont aussi`
        : `${friends[0]?.username} l’a aussi`,
    atFriends: 'Chez tes amis',
    cheeredBy: (members: readonly string[]) =>
      `${listFormat.format(members)} ${members.length > 1 ? 'ont' : 'a'} trinqué à ta découverte`,
    notYours: 'Pas dans ta collection',
    scanToRate: 'Scanne-la pour la noter.',
    missing: 'Cette bière n’est plus au catalogue',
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
  suggestChange: {
    title: 'Proposer un changement',
    text: 'On vérifie ta proposition avant de changer la fiche.',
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
    same: 'C’est déjà ce qui est écrit sur la fiche.',
    thanksTitle: 'Merci',
    thanksText: 'On va vérifier ta proposition.',
    back: 'Retour à la fiche',
  },
  navigation: {
    label: 'Navigation',
    collection: 'Collection',
    activity: 'Actualité',
    scan: 'Scanner',
    friends: 'Amis',
    profile: 'Profil',
  },
  outage: {
    title: 'Ça n’a pas marché',
    offline: 'Vérifie ta connexion, puis réessaie.',
    serverDown: 'Le serveur ne répond pas. Réessaie dans un instant.',
    unexpected: 'Réessaie dans un instant.',
    broken: 'Recharge la page pour continuer.',
    reload: 'Recharger',
  },
  opening: {
    motto: 'Chaque nouvelle bière te donne une capsule',
    slow: 'Le serveur démarre, ça prend quelques secondes.',
  },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe plus, ou le lien est incomplet.',
    action: 'Retour à l’accueil',
    toCollection: 'Retour à ma collection',
  },
  design: {
    title: 'Composants',
    light: 'Clair',
    dark: 'Sombre',
    sampleBeer: 'La Factice Blonde',
    sampleStyle: 'Blonde, lager',
    longBeer: 'La Grande Factice Triple Houblonnée des Abbayes',
    longLabel: 'Garder tous mes choix pour la prochaine fois',
    longText:
      'Un texte plus long, pour vérifier que rien ne dépasse quand une autre langue prend plus de place.',
    sampleMember: 'Lucas',
    primary: 'Bouton principal',
    secondary: 'Bouton secondaire',
    ghost: 'Bouton discret',
    sheetOpen: 'Ouvrir la feuille',
    sheetTitle: "C'est laquelle ?",
    fieldLabel: 'Pseudo',
    fieldHint: 'Visible par tes amis',
    fieldError: 'Ce pseudo est déjà pris',
    emptyTitle: 'Ta collection est vide',
    emptyText: 'Scanne ta première bière.',
  },
}
