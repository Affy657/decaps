import type { BadgeColor } from '../api/client'
import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import {
  CENTILITERS_PER_LITER,
  type BeerSize,
  type ContainerKind,
  type FormatKind,
} from '../domain/format'
import { dayNamesIn } from './days'
import { MEMBER_LANGUAGES } from './languages'
import { pluralsIn } from './plurals'

const decimalFormat = new Intl.NumberFormat('fr-FR')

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
  magnum: 'Magnum',
  jeroboam: 'Jéroboam',
  keg: 'Fût',
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })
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

const beerSizes: Record<BeerSize, string> = {
  cl25: '25 cl',
  cl33: '33 cl',
  cl37: '37,5 cl',
  cl44: '44 cl',
  cl50: '50 cl',
  cl56: '56,8 cl',
  cl65: '65 cl',
  cl75: '75 cl',
  cl100: '1 L',
  moreThanOneLiter: 'Plus de 1 L',
}

const countOf = pluralsIn('fr-FR')
const beersCount = (count: number) => countOf(count, 'bière', 'bières')
const formatsCount = (count: number) => countOf(count, 'format', 'formats')

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Un problème est survenu de notre côté. Réessaie plus tard.',
  invalidGtin: 'Ce code-barres n’est pas valide.',
  unknownGtin: 'Cette bière n’est pas encore au catalogue',
  invalidEmail: 'Vérifie ton adresse email.',
  tooManyCodes: 'Attends un peu avant de demander un autre code.',
  emailNotSent: 'L’email n’est pas parti. Réessaie dans un instant.',
  wrongCode: 'Ce n’est pas le bon code',
  expiredCode: 'Ce code n’est plus valable. Demandes-en un nouveau.',
  adultsOnly: 'Décaps’ est réservé aux 18 ans et plus.',
  invalidUsername: 'De 2 à 20 lettres ou chiffres, sans espace',
  usernameTaken: 'Ce pseudo est déjà pris',
  signUpExpired: 'Reconnecte-toi pour créer ton profil.',
  invalidPhoto: 'Cette photo ne passe pas. Reprends-la.',
  invalidBeerName: 'Écris le nom de la bière, de 2 à 80 caractères.',
  unknownBeer: 'Cette bière n’est plus au catalogue. Écris son nom.',
  tooManyAdditions: 'Tu as ajouté 30 bières en un jour. Réessaie dans quelques heures.',
  unknownMember: 'Ce membre n’existe pas, ou plus.',
  cannotFollowYourself: 'Tu ne peux pas te suivre toi-même.',
  cannotReportYourself: 'Tu ne peux pas te signaler toi-même.',
  additionsBlocked: 'Tes ajouts sont bloqués. Les bières du catalogue se scannent toujours.',
  beerToCheck: 'Cette fiche est encore à vérifier. Valide-la d’abord.',
  invalidDescription: 'Écris 80 caractères au plus.',
  invalidFavorites: 'Choisis 4 bières au plus.',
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
    alcohol: (percent: number) => `${decimalFormat.format(percent)} %`,
    volume: (centiliters: number) =>
      centiliters < CENTILITERS_PER_LITER
        ? `${decimalFormat.format(centiliters)} cl`
        : `${decimalFormat.format(centiliters / CENTILITERS_PER_LITER)} L`,
    photo: (kind: string, name: string) => `${kind} de ${name}`,
    rank: (position: number) => (position === 1 ? '1re' : `${position}e`),
    noun: 'bière',
    ratingLabel: 'Ta note',
    ratingNumber: (stars: number) => decimalFormat.format(stars),
    ratingValue: (stars: number | null) =>
      stars === null ? 'pas encore notée' : `${decimalFormat.format(stars)} sur 5`,
    like: 'Aimer cette bière',
  },
  errors,
  home: {
    promise: 'Scanne tes bières et compare ta collection à celle de tes amis.',
    signInByEmail: 'Recevoir un code par email',
    signIn: 'J’ai déjà un compte',
    betaTitle: 'Bêta privée',
    betaText: 'Pour t’inscrire, ouvre le lien d’invitation que tu as reçu.',
    legal:
      'Réservé aux 18 ans et plus. L’abus d’alcool est dangereux pour la santé, à consommer avec modération.',
  },
  signIn: {
    emailTitle: 'Ton adresse email',
    emailText: 'On t’envoie un code pour te connecter, sans mot de passe.',
    email: 'Email',
    emailExample: 'prenom@exemple.fr',
    sendCode: 'Recevoir le code',
    codeTitle: 'Vérifie tes emails',
    codeText: (email: string) => `On a envoyé un code à ${email}. Il dure 10 minutes.`,
    codeTextIfMember: (email: string) =>
      `Si un compte existe pour ${email}, un code vient de partir. Il dure 10 minutes.`,
    noAccount: 'Pas encore de compte ? Ouvre d’abord le lien d’invitation que tu as reçu.',
    code: 'Code à 6 chiffres',
    openSession: 'Me connecter',
    resend: 'Renvoyer un code',
    resent: 'Nouveau code envoyé',
    resendIn: (seconds: number) => `Renvoyer dans ${seconds} s`,
    changeEmail: 'Changer d’adresse',
    expiredTitle: 'Ce code a expiré',
    expiredText: 'Il n’est plus valable. Demande un nouveau code pour te connecter.',
    newCode: 'Recevoir un nouveau code',
    backHome: 'Retour à l’accueil',
  },
  newProfile: {
    title: 'Crée ton profil',
    username: 'Pseudo',
    usernameHint: 'Visible par tes amis',
    badgeColor: 'Couleur de ta pastille',
    badgeColors,
    adult: 'J’ai 18 ans ou plus',
    adultHint: 'Coche la case pour continuer.',
    create: 'Créer mon profil',
  },
  profile: {
    memberSince: (date: Date) => `Membre depuis ${monthFormat.format(date)}`,
    averageRating: 'Note moyenne',
    noRating: 'Pas encore de note',
    uncolored: 'À préciser',
    formatsHint: 'canettes, bouteilles et fûts',
    levelHint: 'en scannant et en aidant le catalogue',
    missing: 'Ce membre n’existe pas',
    seeFriends: 'Voir mes amis',
  },
  friends: {
    title: 'Amis',
    leaderboard: 'Classement',
    leaderboardRule: 'On compte les bières différentes, jamais la quantité.',
    you: 'Toi',
    following: (count: number) => countOf(count, 'ami', 'amis'),
    followers: (count: number) => countOf(count, 'te suit', 'te suivent'),
    pile: (name: string, count: number) => `${name}, ${beersCount(count)}`,
    stacking: 'On empile les capsules',
    aloneTitle: 'Ta pile s’ennuie',
    aloneText: 'Trouve tes amis par leur pseudo pour comparer vos collections.',
    find: 'Trouver un ami',
    findByUsername: 'Trouver un ami par son pseudo',
    tooShort: 'Tape au moins 2 lettres de son pseudo.',
    nobodyTitle: 'Personne avec ce pseudo',
    nobodyText: 'Vérifie l’orthographe, ou tape seulement le début.',
    follow: 'Suivre',
    unfollow: 'Ne plus suivre',
    followMember: (name: string) => `Suivre ${name}`,
    unfollowMember: (name: string) => `Ne plus suivre ${name}`,
    followingHint:
      'Tu vois leurs nouvelles bières dans Actualité, et leur pile dans le classement.',
    noFollowingTitle: 'Tu ne suis personne',
    followersHint: 'Pour voir leurs bières, suis-les à ton tour.',
    noFollowersTitle: 'Personne ne te suit encore',
    noFollowersText: 'Donne ton pseudo à tes amis pour qu’ils te trouvent.',
  },
  activity: {
    title: 'Actualité',
    uncapped: (count: number) => `a décapsulé ${beersCount(count)}`,
    discovered: 'Du jamais vu',
    day: dayNamesIn('fr-FR'),
    more: (count: number) => (count > 1 ? `Voir les ${count} autres` : 'Voir l’autre'),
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
    visibility: 'Visible par toi seul',
    newBeers: 'Nouvelles fiches',
    newCodes: 'Nouveaux codes-barres',
    disputedCodes: 'Codes contestés',
    suggestedChanges: 'Changements proposés',
    addedBy: (day: string, member: string | null) =>
      member === null ? `${day}, compte supprimé` : `${day}, par ${member}`,
    seeAdditions: (member: string) => `Voir les ajouts de ${member}`,
    nothingTitle: 'Tout est vérifié',
    nothingText: 'Ce que les membres ajoutent ou proposent arrivera ici.',
    handledTitle: 'C’est déjà traité',
    handledText: 'Il n’y a plus rien à vérifier ici.',
    seeReviews: 'Voir la liste',
    correctBeer: 'Corriger la fiche',
    checkCode: 'Vérifier le code',
    correctOne: 'Corriger une fiche',
    photoAndCodes: 'Photo et codes-barres',
    saveBeer: 'Enregistrer la fiche',
    saved: 'C’est enregistré.',
    addPhoto: 'Ajouter une photo',
    changePhoto: 'Changer la photo',
    codes: 'Codes-barres',
    noCode: 'Aucun code-barres ne mène à cette fiche.',
    pack: 'Pack',
    saveCode: 'Enregistrer le code',
    detachCode: {
      action: 'Détacher le code',
      question: 'Détacher ce code ?',
      text: 'Au prochain scan, il sera inconnu et demandera une fiche. Les collections ne changent pas.',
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
      text: 'Elle quitte le catalogue avec son code-barres. Les membres qui l’ont la perdent de leur collection.',
      keep: 'Garder la fiche',
    },
    rejectCode: {
      action: 'Refuser le code-barres',
      question: 'Refuser ce code-barres ?',
      text: 'Il quitte le catalogue. La fiche de la bière reste.',
      keep: 'Garder le code-barres',
    },
    disputed: 'Contestée',
    proposed: 'Proposée',
    claimedName: (name: string, member: string | null) =>
      member === null ? `Le bon nom proposé : ${name}` : `Le bon nom, selon ${member} : ${name}`,
    claimText:
      'Aux prochains scans, ce code donnera la fiche proposée. Les collections ne changent pas.',
    approveClaim: 'Corriger le code',
    rejectClaim: {
      action: 'Laisser le code où il est',
      question: 'Laisser ce code où il est ?',
      text: 'La contestation quitte la liste, et le code garde sa fiche actuelle.',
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
    blockHint: 'Bloquer empêche seulement de créer de nouvelles fiches.',
    blockQuestion: (member: string) => `Bloquer les ajouts de ${member} ?`,
    blockText:
      'Plus aucune nouvelle fiche de sa part. Son compte, sa collection et ses notes restent. Ses fiches à vérifier restent dans la liste, et tu peux débloquer quand tu veux.',
    cancel: 'Annuler',
    blocked: (date: Date) =>
      `Ses ajouts sont bloqués depuis le ${withFirst(dayFormat.format(date))}`,
    blockedHint: 'Les bières déjà au catalogue se scannent toujours.',
    unblock: 'Débloquer ses ajouts',
  },
  language: {
    title: 'Langue',
    scope: 'Elle vaut aussi pour les emails.',
    phone: 'Celle du téléphone',
    today: { fr: 'Français aujourd’hui', en: 'Anglais aujourd’hui' },
    limits: 'Le nom des bières et les textes des membres ne sont pas traduits.',
  },
  about: {
    title: 'À propos',
    privacy: 'Confidentialité',
    legalNotice: 'Mentions légales',
  },
  privacy: {
    summary:
      'Décaps’ garde ce qu’il faut pour ta collection, et rien pour la publicité. Tu peux tout effacer depuis les réglages.',
    owner: {
      title: 'Qui s’occupe de tes données',
      text: (name: string) =>
        `${name}, qui a créé Décaps’. Pour toute question, écris à cette adresse :`,
    },
    sections: [
      {
        title: 'Ce que Décaps’ garde',
        paragraphs: [
          'Ces données servent à te fournir l’app. Sans elles, tu ne peux pas avoir de compte. Tu confirmes aussi avoir 18 ans ou plus, sans donner ta date de naissance.',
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
            text: 'Tes bières scannées, tes notes et tes cœurs, jusqu’à ce que tu les retires ou que tu supprimes ton compte.',
          },
          {
            name: 'Les amis que tu suis',
            text: 'Pour le classement et l’actualité, jusqu’à ce que tu arrêtes de les suivre ou que tu supprimes ton compte.',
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
            name: 'Tes connexions et les codes envoyés',
            text: 'Pour la sécurité. Ils sont effacés dans la nuit une fois expirés, un jour plus tard pour les codes.',
          },
        ],
      },
      {
        title: 'Ce que voient les autres membres',
        paragraphs: [
          'Ton pseudo, ta pastille, ta photo, ta description, tes favoris, ta collection et tes notes. Jamais ton adresse email.',
          'Sans compte, le lien de ton profil montre seulement ton pseudo, ta pastille et combien de bières et de formats tu as.',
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
            text: 'L’app, les photos et les journaux techniques, avec ton adresse IP, gardés 30 jours. En Belgique, et sur le réseau mondial de Google pour afficher les pages.',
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
        'La sécurité et les journaux techniques reposent sur notre intérêt légitime à protéger l’app.',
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
          'L’app est réservée aux personnes de 18 ans et plus. L’abus d’alcool est dangereux pour la santé, à consommer avec modération.',
        ],
        entries: [],
      },
    ],
  },
  installation: {
    open: 'Installer l’appli',
    title: 'Installer Décaps’',
    ways: {
      offer: 'Elle s’ouvre en plein écran depuis ton écran d’accueil.',
      safari: 'Sur iPhone, ça se passe dans Safari.',
      menu: 'Ouvre le menu de ton navigateur, puis choisis « Installer » ou « Ajouter à l’écran d’accueil ». Dans Safari sur Mac, c’est « Ajouter au Dock ».',
    },
    steps: [
      'Touche Partager, parfois rangé derrière les trois points',
      'Choisis « Sur l’écran d’accueil »',
    ],
    install: 'Installer',
    later: 'Plus tard',
    understood: 'Compris',
  },
  scan: {
    title: 'Autorise la caméra',
    intro: 'Elle sert à lire le code-barres de tes bières.',
    start: 'Lancer la caméra',
    aim: 'Vise le code-barres',
    aimHint: 'Il se lit tout seul',
    closer: 'Rapproche-toi',
    closerHint: 'Le code doit remplir le cadre',
    lightOn: 'Allumer la lampe',
    lightOff: 'Éteindre la lampe',
    again: 'Scanner une autre bière',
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
      'reader-failed': {
        title: 'Lecture impossible',
        description:
          'Ce téléphone n’arrive pas à lire les codes-barres. Tu peux taper le code à la main.',
      },
    },
  },
  identify: {
    photoTitle: 'Nouveau code',
    photoText: 'Prends la bière entière en photo pour l’ajouter au catalogue.',
    takePhoto: 'Prendre la photo',
    pickPhoto: 'Prendre une photo',
    noCameraTitle: 'Ajoute une photo',
    noCameraText: 'La caméra ne démarre pas ici. Prends la bière entière avec l’appareil photo.',
    checkTitle: 'Vérifie la fiche',
    checkText: 'Écris son nom et choisis son format.',
    photo: 'Ta photo de la bière',
    retakePhoto: 'Reprendre la photo',
    code: (printed: string) => `Code ${printed}`,
    name: 'Nom de la bière',
    nameHint: 'La marque, puis le nom écrit sur l’étiquette',
    suggestions: 'Déjà au catalogue',
    knownBeer: 'Elle est déjà au catalogue. On y ajoute ce code.',
    format: 'Format',
    chooseFormat: 'Choisir',
    changeFormat: 'Changer',
    formatText: 'Choisis ce que tu as en main.',
    formatMissing: 'Choisis son format.',
    add: 'Ajouter au catalogue',
    neverSeen: 'Du jamais vu',
    thanks: 'Merci, elle n’était pas au catalogue. On vérifie sa fiche.',
    blockedTitle: 'Tes ajouts sont bloqués',
    blockedText:
      'Cette bière n’est pas au catalogue, et tu ne peux plus créer de fiche. Les autres bières se scannent toujours.',
  },
  typeCode: {
    title: 'Taper le code',
    hint: 'Les 8 ou 13 chiffres écrits sous le code-barres.',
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
    unread: 'Pas de code lisible sur cette photo. Rapproche-toi, ou tape-le.',
  },
  newBeer: {
    title: 'Nouvelle bière',
    level: (level: number) => `Niveau ${level}`,
    remaining: (experience: number) => `encore ${experience} XP`,
    earned: (experience: number) => `+${experience} XP`,
    seeCollection: 'Voir ma collection',
    scanAnother: 'Scanner une autre',
    seeBeer: 'Voir sa fiche',
    seeLevel: 'Voir mon niveau',
  },
  newFormat: {
    title: 'Nouveau format',
    noun: 'formats',
    text: 'Elle compte toujours pour une seule bière.',
  },
  alreadyOwned: {
    title: 'Tu l’as déjà',
    text: (date: Date) =>
      `Scannée le ${withFirst(dateFormat.format(date))}. Rien ne change dans ta collection.`,
  },
  wrongBeer: {
    title: 'Pas la bonne ?',
    text: (beer: string) => `Ce code donne ${beer}. Dis-nous quelle bière tu as en main.`,
    knownBeer: 'Elle est au catalogue. On la met tout de suite dans ta collection.',
    same: 'Ce code donne déjà cette bière.',
    correctedTitle: 'C’est corrigé',
    correctedText: (beer: string) =>
      `${beer} est dans ta collection. On vérifie ce code pour les autres membres.`,
    notedTitle: 'C’est noté',
    notedText: 'On vérifie ce code. Ta collection ne change pas en attendant.',
  },
  levelUp: {
    title: 'Niveau gagné',
    level: 'Niveau',
    text: (level: number) => `Tu passes au niveau ${level}`,
    next: (experience: number, level: number) =>
      `Encore ${experience} XP avant le niveau ${level}.`,
  },
  whichFormat: {
    title: 'Quel format ?',
    text: (beer: string) =>
      `Ce code de ${beer} n’a pas encore de format. Choisis ce que tu as en main.`,
    groups: { can: 'Canettes', bottle: 'Bouteilles', large: 'Grands formats' },
    confirm: 'Valider ce format',
  },
  pack: {
    title: 'Les packs ne comptent pas',
    text: 'Ce code-barres est celui du pack. Scanne plutôt une canette ou une bouteille.',
    scanBeer: 'Scanner une bière',
  },
  collection: {
    beers: beersCount,
    formats: formatsCount,
    rating: (stars: number) => `note ${decimalFormat.format(stars)} sur 5`,
    liked: 'aimée',
    remaining: (experience: number) => `Encore ${experience} XP`,
    arrange: 'Affichage et tri',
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
      largestFormat: 'Format le plus grand',
    },
    filterGroups: {
      color: 'Couleur',
      container: 'Contenant',
      size: 'Taille',
      opinion: 'Ta note',
      strength: 'Degré',
    },
    sizes: beerSizes,
    opinions: {
      liked: 'Aimées',
      fourStars: '4 étoiles et plus',
      threeStars: '3 étoiles et plus',
      unrated: 'Pas notées',
    },
    strengths: { light: 'Moins de 5 %', medium: '5 à 7 %', strong: 'Plus de 7 %' },
    clear: 'Tout effacer',
    show: (count: number) => `Voir ${beersCount(count)}`,
    noMatchTitle: 'Aucune bière ne correspond',
    emptyTitle: 'Ta collection est vide',
    emptyText: 'Appuie sur Scanner pour décapsuler ta première bière.',
    firstBeer: '1re bière',
    loadingTitle: 'On remplit',
    loadingText: 'Ta collection arrive, ça peut prendre quelques secondes.',
  },
  beerPage: {
    unrated: 'À noter',
    rate: 'Ta note',
    rateHint: 'Retouche la même étoile pour une demie.',
    removeRating: 'Retirer',
    yourFormats: (count: number) => (count > 1 ? `Tes ${count} formats` : 'Ton format'),
    scannedOn: (date: Date) => withFirst(dayFormat.format(date)),
    unsavedRating: 'Ta note n’est pas enregistrée',
    unsavedLike: 'Ton cœur n’est pas enregistré',
    friendsHaveIt: (count: number) =>
      count > 1 ? `${count} amis l’ont aussi` : 'Un ami l’a aussi',
    atFriends: 'Chez tes amis',
    notYours: 'Pas dans ta collection',
    scanToRate: 'Scanne-la pour la noter.',
    missing: 'Cette bière n’est plus au catalogue',
  },
  removal: {
    open: 'Supprimer un format ou la bière',
    whatToRemove: 'Que veux-tu supprimer ?',
    beerAndFormats: (name: string, count: number) => `${name}, ${count} formats`,
    scannedOn: (date: Date) => `Scanné le ${withFirst(dayFormat.format(date))}`,
    removeFormat: (format: string) => `Supprimer ${format}`,
    removeWholeBeer: 'Supprimer toute la bière',
    removeThis: (name: string) => `Supprimer ${name} ?`,
    warning: 'Ta note et ton cœur seront effacés. Tu auras 6 secondes pour annuler.',
    removeBeer: 'Supprimer la bière',
    keepBeer: 'Garder la bière',
    beerRemoved: (name: string) => `${name} est supprimée`,
    formatRemoved: (format: string) => `Format supprimé : ${format}`,
    levelLost: (level: number) => `Tu repasses au niveau ${level}.`,
    undo: 'Annuler',
    beerNotRemoved: (name: string) => `${name} n’est pas supprimée`,
    formatNotRemoved: (format: string) => `Format non supprimé : ${format}`,
    notGivenBack: 'L’annulation n’est pas enregistrée',
  },
  suggestChange: {
    title: 'Proposer un changement',
    text: 'Rien ne change avant qu’on ait vérifié.',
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
    unwritten: 'Sa fiche ne le dit pas encore.',
    invalid: {
      name: errors.invalidBeerName,
      color: 'Choisis sa couleur.',
      style: 'Choisis son style.',
      alcoholByVolume: 'Écris le degré lu sur l’étiquette, comme 5,5.',
    },
    same: 'C’est déjà ce que dit sa fiche.',
    thanksTitle: 'Merci',
    thanksText: 'On vérifie, puis on change sa fiche si tu as raison.',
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
    title: 'Oups, ça a débordé',
    offline: 'Vérifie ta connexion, puis réessaie.',
    serverDown: 'Le serveur ne répond pas. Réessaie dans un instant.',
    unexpected: 'Un problème est survenu. Réessaie dans un instant.',
    broken: 'Un problème est survenu. Recharge la page pour reprendre.',
    reload: 'Recharger',
  },
  opening: {
    motto: 'Une bière scannée, une capsule en plus',
    slow: 'Le serveur se réveille, encore quelques secondes.',
  },
  notFound: {
    title: 'Page introuvable',
    action: 'Retour à l’accueil',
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
