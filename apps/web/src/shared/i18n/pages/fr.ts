import { dayInSentenceIn, momentIn } from '../days'
import { browserNames, systemNames } from '../deviceNames'
import type { NotificationTrial } from '@/shared/api/client'
import type { BeerColor, BeerStyle } from '@/shared/domain/beer'
import type { Flavor } from '@/shared/domain/taste'
import { countOf, dateFormat, dayFormat, numberFormat, ofName, withFirst } from '../frenchWording'

const dayInSentence = dayInSentenceIn('fr-FR')
const whenIn = momentIn('fr-FR')
const euroFormat = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const levelFormat = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1 })
const weekFormat = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
})
const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' })

export const fr = {
  notifications: {
    periods: {
      today: 'Aujourd’hui',
      yesterday: 'Hier',
      thisWeek: 'Cette semaine',
      earlier: 'Avant',
    },
    when: (date: Date, now: Date) => withFirst(whenIn(date, now)),
    isNew: 'Nouvelle',
    happened: {
      newFollower: 'te suit',
      cheerReceived: 'a trinqué à ta découverte\u00a0:',
      beerReceived: 't’envoie une bière\u00a0:',
      beerTasted: 'a goûté ta bière\u00a0:',
      additionApproved: 'Ton ajout est validé, merci\u00a0:',
      photoApproved: 'Ta photo est validée, merci\u00a0:',
      changeApproved: 'Ton info est sur la fiche, merci\u00a0:',
    },
    emptyTitle: 'Rien à signaler',
    emptyText: 'Quand un ami te suit, trinque avec toi ou t’envoie une bière, ça s’affiche ici.',
  },
  secondCheck: {
    security: 'Sécurité',
    code: 'Code de ton appli',
    recoveryCode: 'Code de secours',
    recoveryCodes: 'Codes de secours',
    open: 'Ouvrir l’admin',
    goOn: 'Continuer',
    wrongCode: 'Ce n’est pas le bon code.',
    confirm: 'Confirme avec un code',
    confirmInfo:
      'Cette action touche au compte d’un membre, efface des données ou ouvre un accès. Un code de moins d’un quart d’heure prouve que c’est bien toi.',
    gateInfo:
      'L’admin demande un code de ton appli, en plus de ta connexion. Il reste ensuite ouvert douze heures sur cet appareil.',
    setUpInfo:
      'Une appli de codes affiche un nouveau code toutes les 30 secondes. L’admin le demandera en plus de ta connexion, pour qu’un appareil volé ne suffise pas à l’ouvrir.',
    redoInfo:
      'Refais la configuration si tu changes de téléphone, ou si tu n’as presque plus de codes de secours. Tu recevras dix nouveaux codes, et les anciens ne marcheront plus.',
    useRecovery: 'Utiliser un code de secours',
    useApp: 'Utiliser mon appli',
    start: 'Commencer',
    redo: 'Refaire la configuration',
    addKey: 'Ajoute la clé à ton appli de codes',
    knownApps:
      'Google Authenticator, Bitwarden, Aegis et Proton Authenticator conviennent. Microsoft Authenticator, Authy et Duo affichent des codes que l’admin refuse.',
    qrCode: 'QR code de la clé',
    copyKey: 'Copier la clé',
    openApp: 'Ouvrir mon appli de codes',
    typeCode: 'Tape le code qu’elle affiche',
    finish: 'Terminer',
    keepCodes:
      'Garde-les ailleurs que sur ton téléphone. Si tu le perds, chacun ouvre l’admin une fois. Ils ne s’afficheront plus après cet écran.',
    copyCodes: 'Copier les codes',
    codesKept: 'Je les ai gardés',
    copied: 'C’est copié',
    notCopied: 'Rien n’a été copié. Réessaie.',
    codesLeft: (count: number) => countOf(count, 'code de secours', 'codes de secours'),
    almostNone: 'Bientôt épuisés',
  },
  usage: {
    info: 'Chaque barre est une semaine, du lundi au dimanche, et la dernière est celle en cours. Ce sont des totaux : ils ne disent pas qui a fait quoi.',
    measures: {
      memberCount: 'Membres actifs',
      scanCount: 'Scans',
      addedBeerCount: 'Bières ajoutées',
      followCount: 'Amis suivis',
      sentBeerCount: 'Bières envoyées',
    },
    day: (day: Date) => weekFormat.format(day),
    returning: 'De retour après une semaine',
    returningInfo:
      'Parmi les membres inscrits depuis au moins une semaine, on compte ceux qui ont ouvert l’appli sept jours ou plus après leur inscription. Un membre déconnecté partout ne compte pas.',
    returned: (returned: number, joined: number) =>
      `${countOf(returned, 'membre', 'membres')} sur ${numberFormat.format(joined)}`,
    nobodyYet: 'Personne n’est inscrit depuis une semaine.',
  },
  assistant: {
    info: 'Claude complète les fiches, avec la source de chaque info. Il ajoute aussi des bières et des séries. Quand il en a la preuve, il valide un ajout, corrige un code ou fusionne deux fiches, 40 fois par jour au plus. Il voit les photos envoyées, sans savoir par qui. Son accès s’arrête au bout de 30 jours.',
    off: 'Claude n’est pas connecté',
    howTo:
      'Dans les réglages de Claude, ajoute un connecteur personnalisé et colle l’adresse de Décaps’.',
    copyAddress: 'Copier l’adresse',
    connectedUntil: (date: Date) => `Connecté jusqu’au ${withFirst(dayFormat.format(date))}`,
    disconnect: {
      action: 'Déconnecter Claude',
      question: 'Déconnecter Claude ?',
      text: 'Claude ne pourra plus lire ni compléter les fiches. Ce qu’il a déjà écrit reste.',
      keep: 'Garder l’accès',
    },
    repaired: 'Ce que Claude a corrigé',
    codeReplaced: (code: string, misread: string) => `Code ${code} à la place de ${misread}`,
    codeMoved: (code: string, from: string) => `Code ${code}, déplacé depuis ${from}`,
    additionApproved: (code: string) => `Validée avec le code ${code}`,
    additionRenamed: (code: string, typed: string) =>
      `Validée avec le code ${code}. Avant : ${typed}`,
    beersMerged: (duplicate: string, codes: readonly string[]) =>
      [`Fusionnée avec ${duplicate}`, ...Array.from(codes, (code) => `code ${code}`)].join(', '),
    written: 'Ce que Claude a écrit',
    removedFromCatalog: 'retirée du catalogue',
    nothingWritten: 'Claude n’a encore rien écrit.',
    searchFact: 'Chercher une fiche',
    noFactFound: 'Claude n’a rien écrit sur cette fiche',
    fact: (field: string, value: string) => `${field} : ${value}`,
    seeSource: (site: string) => `Voir la source : ${site}`,
    undone: 'Retirée',
    undo: {
      action: 'Retirer',
      question: 'Retirer cette info ?',
      text: 'La case redevient vide sur la fiche, et Claude ne pourra pas y remettre la même valeur.',
      keep: 'Garder l’info',
    },
    removeBrewery: {
      action: 'Retirer',
      question: 'Retirer cette brasserie ?',
      text: 'La brasserie ajoutée par Claude sort du catalogue, avec tout ce qu’il a écrit sur elle.',
      keep: 'Garder la brasserie',
    },
    removeBeer: {
      action: 'Retirer',
      question: 'Retirer cette bière ?',
      text: 'La bière ajoutée par Claude sort du catalogue, avec tout ce qu’il a écrit sur elle.',
      keep: 'Garder la bière',
    },
    onlyIfYouAsked:
      'Tu reviendras ensuite sur claude.ai. Continue seulement si tu viens de lancer la connexion dans Claude. Sinon, quelqu’un essaie d’entrer à ta place.',
    allowed: 'Claude pourra',
    refused: 'Claude ne pourra pas',
    allowedActions: [
      'lire les fiches et ce qu’il y manque',
      'remplir les cases vides, avec une source',
      'voir ce qui attend une vérification, photo comprise, sans savoir qui l’a envoyé',
      'ajouter une bière ou une brasserie',
      'écrire, changer ou supprimer une série de bières',
      'valider ou corriger un ajout, sans te demander',
      'corriger un code-barres ou fusionner deux bières, sans te demander',
    ],
    refusedActions: [
      'changer ce que dit une fiche déjà vérifiée',
      'voir les membres, leurs notes ou leurs collections',
    ],
    approve: 'Donner l’accès pour 30 jours',
    refuse: 'Refuser',
  },
  admin: {
    queues: {
      reports: 'Profils signalés',
      newBeers: 'Nouvelles fiches',
      newCodes: 'Nouveaux codes-barres',
      photos: 'Photos envoyées',
      extras: 'Nouvelles canettes',
      claims: 'Codes contestés',
      changes: 'Changements proposés',
      feedback: 'Retours des membres',
      incompleteBeers: 'Bières à compléter',
      incompleteBreweries: 'Brasseries à compléter',
    },
    navigation: 'Admin',
    everything: 'Tout voir',
    catalog: 'Catalogue',
    members: 'Membres',
    countOnly: (count: number) => numberFormat.format(count),
    seeAll: (count: number) => `Voir les ${numberFormat.format(count)}`,
    firstOnes: (shown: number, count: number) =>
      `Les ${shown} premières sur ${numberFormat.format(count)}`,
    nextOnes: (count: number) => (count > 1 ? `Voir les ${count} suivantes` : 'Voir la suivante'),
    blank: 'Sans données',
    gaps: (names: readonly string[]) => `Manque : ${[...names].join(', ')}`,
    beerGaps: {
      brand: 'marque',
      variant: 'variante',
      style: 'style',
      color: 'couleur',
      alcoholByVolume: 'degré',
      format: 'format',
      photo: 'photo',
      brewery: 'brasserie',
      story: 'histoire',
    },
    breweryGaps: {
      city: 'ville',
      foundedIn: 'année de création',
      story: 'histoire',
      coordinates: 'lieu sur la carte',
    },
    memberCount: (members: number) => countOf(members, 'membre', 'membres'),
    beerCount: (beers: number) => countOf(beers, 'bière', 'bières'),
    addedBy: (day: string, member: string | null) =>
      member === null ? `${day}, compte supprimé` : `${day}, par ${member}`,
    addedByMember: (day: string, gaps: string | null) =>
      [`${day}, par un membre`, gaps].filter(Boolean).join('. '),
    nothingTitle: 'Tout est à jour',
    nothingText: 'Ce que les membres ajoutent et les fiches à compléter s’afficheront ici.',
    handledTitle: 'C’est déjà traité',
    handledText: 'Il n’y a plus rien à vérifier ici.',
    seeReviews: 'Voir la liste',
    photoAndCodes: 'Photo et codes-barres',
    saveBeer: 'Enregistrer la fiche',
    saved: 'C’est enregistré.',
    info: 'Infos',
    saveInfo: 'Enregistrer les infos',
    storyIn: { french: 'Histoire en français', english: 'Histoire en anglais' },
    storyLength: (length: number, longest: number) => `${length} sur ${longest}`,
    incompleteStory: 'Remplis l’histoire dans les deux langues, ou laisse les deux vides.',
    addBrewery: 'Ajouter une brasserie',
    saveBrewery: 'Enregistrer la brasserie',
    noBrewery: 'Aucune brasserie pour l’instant',
    searchBrewery: 'Chercher une brasserie',
    noBreweryFound: 'Aucune brasserie avec ce nom',
    missingBrewery: 'Cette brasserie n’existe pas',
    breweryFacts: {
      country: 'Pays',
      name: 'Nom',
      city: 'Ville',
      foundedIn: 'Année de création',
      coordinates: 'Latitude, longitude',
    },
    incompleteBrewery:
      'Donne au moins un nom et un pays. L’année s’écrit avec quatre chiffres, comme 1897, et le lieu avec deux nombres, comme 50.15, 5.74. Pour l’histoire, remplis les deux langues ou laisse les deux vides.',
    enlargePhoto: 'Agrandir la photo',
    sentPhoto: 'Photo envoyée',
    seeProfile: 'Voir son profil',
    addPhoto: (format: string) => `Ajouter la photo : ${format}`,
    changePhoto: (format: string) => `Changer la photo : ${format}`,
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
    replaceCode: {
      action: 'Remplacer le code',
      question: 'Remplacer ce code ?',
      text: 'Tape le code imprimé sur l’emballage. Il prend la place de celui-ci, et personne ne perd sa bière.',
      keep: 'Garder le code',
    },
    rightCode: 'Le bon code',
    sameCode: 'C’est déjà ce code.',
    codeOnPackage: 'Code-barres',
    createBeer: 'Créer la fiche',
    createOther: 'Créer une nouvelle fiche',
    moveText:
      'Au prochain scan, ce code ouvrira cette fiche. Ceux qui ont scanné ce code auront cette bière dans leur collection.',
    before: 'Avant',
    after: 'Après',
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
    checkPhoto: 'Vérifier la photo',
    approveExtra: 'Valider la canette',
    rejectExtra: {
      action: 'Refuser la canette',
      question: 'Refuser cette canette ?',
      text: 'La canette et sa photo seront supprimées, et elle quittera les hors-\u2060série des membres. Son code-barres redevient inconnu.',
      keep: 'Garder la canette',
    },
    approveAddition: {
      newBeer: 'Valider la fiche',
      newCode: 'Valider le code-barres',
      photo: 'Valider la photo',
    },
    rejectAddition: {
      newBeer: {
        action: 'Supprimer la fiche',
        question: 'Supprimer cette fiche ?',
        text: 'La fiche et son code-barres seront retirés du catalogue. Les membres qui ont cette bière ne l’auront plus dans leur collection.',
        keep: 'Garder la fiche',
      },
      newCode: {
        action: 'Refuser le code-barres',
        question: 'Refuser ce code-barres ?',
        text: 'Ce code sera retiré du catalogue. La fiche de la bière reste.',
        keep: 'Garder le code-barres',
      },
      photo: {
        action: 'Refuser la photo',
        question: 'Refuser cette photo ?',
        text: 'La photo sera supprimée. La fiche de la bière reste, et l’appli redemandera une photo.',
        keep: 'Garder la photo',
      },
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
    fields: {
      name: 'Nom',
      brand: 'Marque',
      variant: 'Variante',
      style: 'Style',
      color: 'Couleur',
      alcoholByVolume: 'Degré',
      brewery: 'Brasserie',
      city: 'Ville',
      foundedIn: 'Année de création',
      coordinates: 'Lieu sur la carte',
      story: 'Histoire',
    },
    currentValue: 'Sur sa fiche',
    proposedValue: 'Proposé',
    severalChanges: (day: string, count: number) =>
      `${day}, ${countOf(count, 'changement', 'changements')}`,
    accept: 'Accepter',
    reject: 'Refuser',
    approveChange: 'Changer la fiche',
    approveChanges: (accepted: number, all: number) =>
      accepted === all ? 'Tout accepter' : `Accepter ${accepted} sur ${all}`,
    rejectChanges: {
      action: 'Tout refuser',
      question: 'Refuser tous ces changements ?',
      text: 'La fiche reste comme elle est.',
      keep: 'Garder la proposition',
    },
    rejectChange: {
      action: 'Refuser le changement',
      question: 'Refuser ce changement ?',
      text: 'La fiche reste comme elle est.',
      keep: 'Garder la proposition',
    },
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
    received: {
      idea: (day: string) => `${day}, une idée`,
      problem: (day: string) => `${day}, un problème`,
      other: (day: string) => `${day}, autre chose`,
    },
    handleFeedback: 'Marquer comme traité',
    possibleDuplicate: 'Doublon possible',
    doubtfulCode: 'Code douteux',
    sameEnding: (code: string, beer: string | null) =>
      [`Même fin que le code ${code}`, beer === null ? null : ofName(beer)]
        .filter(Boolean)
        .join(', '),
    origin: (origin: string) => `Brasserie ou pays : ${origin}`,
    lookAlikes: 'Déjà au catalogue ?',
    mergeWithBeer: (beer: string) => `Fusionner avec ${beer}`,
    mergeThis: 'Fusionner avec une autre',
    mergeWith: 'Fusionner avec',
    merge: 'Fusionner',
    searchBeer: 'Chercher une fiche',
    tooShort: 'Tape au moins 2 lettres de son nom.',
    noBeer: 'Aucune bière pour l’instant',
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
    additionCount: (added: number, rejected: number) =>
      `${countOf(added, 'fiche ajoutée', 'fiches ajoutées')}, ${countOf(rejected, 'refusée', 'refusées')}`,
    latest: 'Ses derniers ajouts',
    noAddition: 'Aucun ajout pour l’instant.',
    deletedBeer: 'Fiche supprimée',
    statuses: { toCheck: 'À vérifier', approved: 'Validée', rejected: 'Refusée' },
    block: 'Bloquer ses ajouts',
    blockQuestion: (member: string) => `Bloquer les ajouts ${ofName(member)} ?`,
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
  guide: {
    origin: 'D’où ça vient',
    seeInCollection: 'Voir dans ma collection',
    colors: {
      blonde: {
        what: 'Une bière faite avec des céréales séchées doucement, qui gardent une couleur de paille ou d’or. C’est la couleur la plus courante, mais elle ne dit pas tout du goût\u00a0: une pils et une triple sont blondes toutes les deux, et elles ne se ressemblent pas.',
        origin:
          'En Europe centrale, presque toutes les bières étaient brunes avant 1840, car on séchait les céréales au-dessus d’un feu difficile à régler. De l’air chaud, sans flamme, les a gardées claires. En 1842, à Pilsen, aujourd’hui en Tchéquie, un brasseur bavarois en a tiré une lager dorée que l’on a ensuite copiée partout.',
      },
      white: {
        what: 'Une bière de blé, souvent trouble. Elle est plutôt jaune pâle que blanche, et son voile vient du blé et de la levure. Elle est un peu acidulée, avec des notes d’agrumes et d’épices en Belgique, de banane et de clou de girofle en Allemagne.',
        origin:
          'D’Allemagne et de Belgique. En Bavière, on l’a appelée blanche parce qu’elle était plus pâle que les brunes. À Hoegaarden, en Belgique, la dernière brasserie qui en faisait a fermé en 1957. Pierre Celis, un laitier de la ville, l’a relancée en 1966.',
      },
      amber: {
        what: 'Une bière cuivrée, entre la blonde et la brune. Ses céréales ont chauffé un peu plus fort, et une partie a souvent caramélisé, d’où un léger goût de caramel et de pain grillé. C’est une couleur, pas une recette\u00a0: une pale ale, une bière de garde ou une lager peuvent être ambrées.',
        origin:
          'De plusieurs pays. En 1841, près de Vienne, Anton Dreher a vendu une lager ambrée, grâce à une façon anglaise de sécher les céréales à l’air chaud. Dans le nord de la France, beaucoup de bières de garde sont ambrées aussi.',
      },
      red: {
        what: 'Une bière aux reflets rouges, qui viennent de céréales caramélisées ou d’une petite part de céréales très grillées. Certaines sont douces, avec un goût de caramel, d’autres sont acides. Une bière aux cerises ou aux framboises peut aussi être rouge, à cause des fruits.',
        origin:
          'De Belgique et d’Irlande, surtout. En Flandre-Occidentale, des rouges acides vieillissent un an ou plus, souvent dans de grands fûts de chêne. Les rousses d’Irlande sont plus douces, et personne ne sait vraiment quand elles sont nées.',
      },
      brown: {
        what: 'Une bière faite avec des céréales séchées plus fort ou grillées, qui rappellent le pain, la noisette, le caramel ou le chocolat. Brune ne veut pas dire forte, car une brune peut être plus légère qu’une blonde.',
        origin:
          'C’était la couleur la plus courante en Europe centrale avant les blondes. À Londres, on parlait déjà de «\u00a0brown ale\u00a0» à la fin du XVIIe siècle. Munich a gardé sa lager brune, la dunkel, un mot allemand qui veut dire «\u00a0foncé\u00a0».',
      },
      black: {
        what: 'Une bière si foncée que la lumière passe à peine. Une petite part de céréales très grillées suffit à la colorer, et donne des notes de café ou de chocolat noir. Elle n’est pas plus forte pour autant\u00a0: beaucoup font autour de 5\u00a0%.',
        origin:
          'D’Angleterre, d’Irlande et d’Allemagne, surtout. En 1817, Daniel Wheeler a trouvé comment griller les céréales dans un tambour, comme le café, et les brasseurs de Londres s’en sont vite servis pour leur porter. L’Allemagne a sa lager noire, la schwarzbier.',
      },
    } satisfies Record<BeerColor, { what: string; origin: string }>,
    styles: {
      lager: {
        what: 'Une bière qui fermente au froid, puis qui repose au frais. C’est la famille la plus répandue dans le monde, et la pils en fait partie. Elle a en général un goût net, avec peu d’arômes de fruits.',
        origin:
          'De Bavière, où on la brassait déjà au XVe siècle. En allemand, «\u00a0Lager\u00a0» veut dire «\u00a0réserve\u00a0», car la bière attendait dans des caves fraîches. La première lager blonde a été brassée en 1842 à Pilsen, aujourd’hui en Tchéquie.',
      },
      paleAle: {
        what: 'Une bière dorée ou cuivrée, qui fermente plus au chaud qu’une lager. On y sent à la fois les céréales et le houblon, avec une amertume modérée.',
        origin:
          'D’Angleterre, vers 1700. Les céréales séchées au coke, un combustible tiré du charbon, donnaient une bière plus claire que les autres, d’où son nom, qui veut dire «\u00a0bière pâle\u00a0». Les Américains en ont fait une version aux arômes d’agrumes vers 1980.',
      },
      ipa: {
        what: 'Une pale ale avec beaucoup plus de houblon, la plante qui rend la bière amère. Selon la variété, il donne aussi des arômes d’agrumes, de pin ou de fruits tropicaux. IPA veut dire India Pale Ale.',
        origin:
          'D’Angleterre, à la fin du XVIIIe siècle. Des brasseurs de Londres envoyaient de la bière en Inde, et le houblon l’aidait à tenir pendant le voyage. Des brasseurs américains l’ont remise à la mode à partir des années 1970.',
      },
      abbey: {
        what: 'Une bière dans l’esprit de celles des moines, blonde ou brune, souvent ronde, avec des notes de fruits et d’épices. En général, c’est une brasserie ordinaire qui la fait.',
        origin:
          'Surtout de Belgique. Elle porte le nom d’une abbaye, qui existe encore ou non. Depuis la fin des années 1990, un label belge signale les bières qui ont un vrai lien avec leur abbaye et qui lui versent de l’argent.',
      },
      trappist: {
        what: 'Une bière faite dans une abbaye trappiste ou juste à côté, sous le contrôle des moines ou des moniales. Le mot ne dit rien du goût, car il y en a des blondes, des brunes, des légères et des fortes.',
        origin:
          'L’ordre des trappistes est né à l’abbaye de la Trappe, en Normandie, mais ses brasseries les plus connues sont en Belgique. Depuis 1997, une association protège leur nom. Les bénéfices servent à la communauté et à des œuvres.',
      },
      tripel: {
        what: 'Une bière blonde et forte, qui fait en général entre 7,5 et 9,5\u00a0%. Elle est sèche, un peu épicée, avec des notes de fruits qui viennent de la levure.',
        origin:
          'De Belgique. L’abbaye de Westmalle a donné ce nom à sa bière la plus forte en 1956, et d’autres brasseries l’ont repris. Personne ne sait d’où vient le mot. Il pourrait venir des trois croix que l’on marquait sur les tonneaux de bière forte.',
      },
      farmhouse: {
        what: 'Une bière où l’on sent surtout les céréales, souvent ambrée, avec un houblon discret. On la laisse mûrir avant de la boire, et c’est ce que veut dire «\u00a0garde\u00a0».',
        origin:
          'Des fermes du nord de la France et du Hainaut, en Belgique. On brassait en hiver et au printemps, car la chaleur de l’été gênait la levure. Les dernières bières de la saison étaient plus fortes, pour se conserver pendant les mois chauds.',
      },
      stout: {
        what: 'Une bière noire, avec un goût de café et de chocolat noir qui vient de céréales très grillées. Sa couleur ne dit rien de sa force, car il y en a des légères.',
        origin:
          'De Londres, au XVIIIe siècle. «\u00a0Stout\u00a0» voulait dire «\u00a0fort\u00a0» et désignait les porters les plus forts. Le porter était la bière brune que buvaient les porteurs de la ville. L’Irlande en a fait ensuite sa spécialité.',
      },
      sour: {
        what: 'Une bière acide, parfois autant qu’un jus de citron. Ce goût vient de bactéries, de la même famille que celles du yaourt, qui changent une partie du sucre en acide.',
        origin:
          'De plusieurs endroits. Près de Bruxelles, le lambic fermente grâce aux levures et aux bactéries de l’air. En Allemagne, la gose de Goslar est un peu salée, et la Berliner Weisse vient de Berlin.',
      },
      fruit: {
        what: 'Une bière à laquelle on ajoute des fruits entiers, en purée ou en jus. Elle est douce ou acide selon la bière de départ et le sucre qui reste.',
        origin:
          'La kriek, de la région de Bruxelles, est une des plus anciennes. Des cerises acides y passent plusieurs mois dans du lambic, et «\u00a0kriek\u00a0» veut dire «\u00a0cerise\u00a0» en flamand. On mettait déjà des fruits dans la bière avant que le houblon devienne la règle.',
      },
      radler: {
        what: 'Un mélange de bière et de limonade, souvent moitié-moitié. Il contient donc moins d’alcool que la bière qui a servi à le faire.',
        origin:
          'On en buvait déjà en Bavière vers 1900, sous le nom de Radler, qui veut dire «\u00a0cycliste\u00a0». On raconte qu’un aubergiste l’a inventé pour des cyclistes près de Munich en 1922, mais des textes en parlent avant.',
      },
    } satisfies Record<BeerStyle, { what: string; origin: string }>,
    strength: {
      title: 'Le degré',
      share: (degree: string) => `${degree} d’alcool`,
      what: 'C’est la part d’alcool dans la bière. À 5\u00a0%, un litre contient 5\u00a0cl d’alcool pur.',
      cause: 'Ce qui rend une bière forte',
      sugar:
        'L’alcool vient du sucre des céréales, que la levure transforme en fermentant. Plus il y a de sucre au départ, plus la bière peut être forte. Sa couleur n’y est pour rien.',
      without: 'Sans alcool',
      threshold:
        'En France, une bière peut s’appeler «\u00a0sans alcool\u00a0» jusqu’à 1,2\u00a0%. Lis l’étiquette si tu n’en veux pas du tout. Pour en faire une, on enlève l’alcool à la fin, ou on empêche la levure d’en fabriquer.',
    },
    whereToFind: 'Où le retrouver',
    flavors: {
      bitter: {
        title: 'Le goût amer',
        what: 'Ce goût vient du houblon. Quand on le fait bouillir longtemps, ses résines se transforment et rendent la bière amère. Ajouté à la fin, il donne surtout des arômes.',
        where:
          'Surtout dans les IPA, et dans beaucoup de pils et de pale ales. Les stouts sont souvent amers aussi, à cause de leurs céréales très grillées.',
      },
      sweet: {
        title: 'Le goût sucré',
        what: 'En fermentant, la levure mange une bonne partie du sucre des céréales. Celui qui reste donne ce goût, et une bière plus ronde. L’amertume le cache, donc une bière amère paraît moins sucrée qu’elle ne l’est.',
        where:
          'Dans les panachés, dans beaucoup de bières aux fruits et dans certaines bières fortes. Les milk stouts ont aussi du lactose, un sucre du lait que la levure ne mange pas.',
      },
      sour: {
        title: 'Le goût acide',
        what: 'Ce goût vient de bactéries, de la même famille que celles du yaourt, qui changent une partie du sucre en acide. Des fruits acides, comme certaines cerises, peuvent en ajouter.',
        where:
          'Dans les lambics de la région de Bruxelles, les rouges de Flandre, et deux bières allemandes, la gose et la Berliner Weisse. Les blanches le sont un peu.',
      },
      fruity: {
        title: 'Le goût fruité',
        what: 'Ce goût ne vient pas toujours de fruits. Quand elle fermente au chaud, la levure fabrique des arômes de banane ou de pomme, et certains houblons sentent les agrumes ou les fruits tropicaux.',
        where:
          'Dans les blanches allemandes pour la banane, dans les IPA pour les agrumes, et dans les krieks pour la cerise, qui est vraiment dans la bière.',
      },
      roasted: {
        title: 'Le goût grillé',
        what: 'Ce goût vient des céréales. Plus on les chauffe, plus elles brunissent, comme du pain. Peu grillées, elles rappellent la noisette ou le caramel. Très grillées, elles rappellent le café et le chocolat noir.',
        where:
          'Surtout dans les stouts et les porters. Les brunes et certaines ambrées l’ont aussi, en plus doux, avec un goût de pain grillé ou de caramel.',
      },
    } satisfies Record<Flavor, { title: string; what: string; where: string }>,
    formats: {
      title: 'Les formats',
      light:
        'Le contenant joue sur le goût, à cause de la lumière. Elle abîme le houblon et donne à la bière une odeur de putois. La canette et le fût ne laissent rien passer. Le verre brun protège bien, le verre vert ou transparent presque pas.',
      quantity: 'La quantité',
      units:
        'À degré égal, un plus grand format contient plus d’alcool. À 5\u00a0%, une 33\u00a0cl compte pour 1,3 unité, une 50\u00a0cl pour 2 et une 75\u00a0cl pour 3. Une 75\u00a0cl remplit trois verres de 25\u00a0cl, donc elle se partage bien.',
      origin:
        'La canette est arrivée bien après la bouteille. Une brasserie américaine, Krueger, a vendu les premières bières en canette en 1935.',
    },
  },
  calculators: {
    title: 'Calculateurs',
    whichBeer: 'Quelle bière ?',
    choose: 'Choisir dans ma collection',
    change: (beer: string) => `Changer de bière : ${beer}`,
    otherBeer: 'Pas dans ma collection',
    recent: 'Récentes',
    eraseRecent: 'Effacer les bières récentes',
    collection: 'Ma collection',
    withDetail: (text: string, detail: string) => `${text}, ${detail}`,
    volume: 'Quantité (cl)',
    volumeProblem: 'Écris un nombre comme 33.',
    strength: 'Degré (%)',
    strengthProblem: 'Écris un degré comme 5,5.',
    price: 'Prix (€)',
    priceProblem: 'Écris un prix comme 2,50.',
    unitPrice: 'Une unité coûte',
    contains: (units: string) => `Cette bière contient ${units}.`,
    missing: {
      both: 'Choisis une bière et écris son prix.',
      beer: 'Choisis maintenant une bière.',
      price: 'Écris le prix de cette bière.',
    },
    typedNumber: (number: number) => String(number).replace('.', ','),
    compare: 'Comparer',
    compared: 'Prix comparés',
    eraseCompared: 'Effacer tous les prix comparés',
    removeCompared: (name: string, price: string) => `Enlever ${name} à ${price}`,
    perUnit: 'l’unité',
    amount: (euros: number) => euroFormat.format(euros),
    withoutAlcohol: 'Il n’y a pas d’alcool dans cette bière, donc pas de prix à calculer.',
  },
  bloodAlcohol: {
    privacy:
      'Ton poids et ce que tu as bu restent sur ton téléphone. Après deux jours, une bière s’efface quand tu rouvres l’appli. Tes cinq dernières bières choisies restent proposées, sans date, jusqu’à ce que tu les effaces. Tout s’efface quand tu te déconnectes.',
    estimateAt: (now: Date) => `Estimation à ${timeFormat.format(now)}`,
    range: (lowest: number, highest: number) =>
      lowest === 0
        ? `Jusqu’à ${levelFormat.format(highest)}\u00a0g/L`
        : `${levelFormat.format(lowest)} à ${levelFormat.format(highest)}\u00a0g/L`,
    dangerous: 'Peut dépasser 3\u00a0g/L',
    rising: 'Ton taux peut encore monter.',
    warning: 'Si tu as bu, ne conduis pas, même avec un chiffre bas.',
    missing: {
      both: 'Écris ton poids, puis ajoute ce que tu as bu.',
      weight: 'Il manque ton poids.',
      drinks: 'Ajoute maintenant ce que tu as bu.',
    },
    drinks: 'Ce que tu as bu',
    weight: 'Ton poids (kg)',
    weightProblem: 'Écris un poids entre 30 et 250.',
    add: 'Ajouter ce que j’ai bu',
    save: 'Ajouter',
    time: 'Heure',
    timeProblem: 'Choisis l’heure.',
    hoursAgo: (hours: number) => (hours === 0 ? 'Maintenant' : `Il y a ${hours}\u00a0h`),
    unnamed: 'Bière',
    facts: (time: string, volume: string, strength: string) =>
      `${time}, ${volume} à\u00a0${strength}`,
    drunkAt: (day: string, moment: Date) => `${day} à ${timeFormat.format(moment)}`,
    remove: (name: string) => `Enlever ${name}`,
    full: (most: number) =>
      `Tu peux indiquer ${most} bières au plus. Enlèves-en une pour en ajouter une autre.`,
    method: 'Comprendre l’estimation',
  },
  alcoholFacts: {
    title: 'Repères sur l’alcool',
    source: (name: string) => `Source : ${name}`,
    keyFigure: ({ name, value }: { readonly name: string; readonly value: string }) =>
      `${name} ${value}`,
    call: (phoneNumber: string) => `Appeler le ${phoneNumber}`,
    checkedOn: (date: Date) => `Chiffres vérifiés le ${dateFormat.format(date)}.`,
    topics: {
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
      levelFormula: {
        title: 'La formule',
        figures: [
          { name: 'Une bière ajoute', value: 'alcool\u00a0(g) ÷ poids ÷ 0,5\u00a0à\u00a00,6' },
          { name: 'Une heure enlève', value: '0,10 à 0,15\u00a0g/L' },
        ],
        paragraphs: [
          'L’alcool se répand dans l’eau du corps. On compte en moyenne 0,5\u00a0litre par kilo chez une femme et 0,6 chez un homme.',
          'Le bas de la fourchette prend la moyenne la plus favorable, et le haut la moins favorable. Ce que tu as mangé, ton âge ou ta santé peuvent te faire sortir de cette fourchette, donc ton vrai taux peut être plus haut.',
          'L’alcool met jusqu’à une heure pour passer dans le sang. Ton taux peut donc monter après ta dernière bière.',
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
  devices: {
    info: 'Si tu ne reconnais pas un appareil, déconnecte-le, puis change le mot de passe de ta boîte mail ou de ton compte Google.',
    systems: { ...systemNames, macOrIpad: 'Mac ou iPad' },
    browsers: browserNames,
    unknown: 'Appareil inconnu',
    current: 'Cet appareil',
    lastVisit: (day: Date, now: Date) => `Dernière visite : ${dayInSentence(day, now)}`,
    signedInOn: (date: Date) => `Connecté le ${withFirst(dayFormat.format(date))}`,
    disconnect: 'Déconnecter',
    disconnectOne: (name: string) => `Déconnecter ${name}`,
    question: 'Déconnecter cet appareil ?',
    text: (name: string) =>
      `Pour rouvrir ton compte sur cet appareil (${name}), il faudra se connecter à nouveau.`,
    keep: 'Le garder connecté',
    disconnectOthers: 'Déconnecter tous les autres',
    questionOthers: 'Déconnecter tous les autres appareils ?',
    textOthers: (count: number) =>
      `Ton compte reste ouvert ici. Il faudra se connecter à nouveau sur ${countOf(count, 'autre appareil', 'autres appareils')}.`,
    keepOthers: 'Les garder connectés',
  },
  blockedMembers: {
    info: 'Un membre bloqué ne te trouve plus dans l’appli, et tu ne le trouves plus non plus. Si tu le débloques, vous pourrez de nouveau vous suivre.',
    unblock: 'Débloquer',
    unblockMember: (name: string) => `Débloquer ${name}`,
    nobody: 'Tu n’as bloqué personne',
  },
  myData: {
    title: 'Mes données',
    info: 'Le fichier s’ouvre dans Excel, Numbers ou Google Sheets. Tes photos, ta liste d’envies et la liste de tes amis n’y sont pas. Pour les avoir aussi, écris à l’adresse de la page Confidentialité.',
    contents: 'Dans le fichier',
    profile: 'Ton profil',
    collection: 'Ta collection',
    opinions: 'Tes notes, tes cœurs et tes goûts',
    extras: 'Tes canettes sans bière',
    download: 'Télécharger',
    sheets: {
      profile: 'Profil',
      collection: 'Collection',
      formats: 'Formats',
      extras: 'Hors-série',
    },
    memberSince: 'Membre depuis le',
    fileMadeOn: 'Fichier créé le',
    beer: 'Bière',
    can: 'Canette',
    family: 'Famille',
    brand: 'Marque',
    variant: 'Variante',
    style: 'Style',
    color: 'Couleur',
    alcohol: 'Alcool (%)',
    format: 'Format',
    addedOn: 'Ajout',
    rating: 'Note sur 5',
    liked: 'Cœur',
    yes: 'Oui',
    flavor: (name: string) => `${name}, sur 5`,
    favorite: 'Rang dans les favoris',
    favoriteFormat: 'Format préféré',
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
            text: 'Tes bières et tes canettes hors-série scannées, tes notes, les goûts que tu notes et tes cœurs, jusqu’à ce que tu les retires ou que tu supprimes ton compte.',
          },
          {
            name: 'Ta liste d’envies',
            text: 'Les bières que tu aimerais goûter et le jour où tu les as ajoutées, jusqu’à ce que tu les retires ou que tu supprimes ton compte. Les autres membres ne la voient pas.',
          },
          {
            name: 'Les amis que tu suis',
            text: 'Pour le classement et l’actualité, jusqu’à ce que tu arrêtes de les suivre ou que tu supprimes ton compte.',
          },
          {
            name: 'Les membres que tu bloques',
            text: 'Pour que vous ne vous voyiez plus dans l’appli, jusqu’à ce que tu les débloques ou que l’un de vous supprime son compte. On ne prévient jamais un membre bloqué.',
          },
          {
            name: 'Quand tu trinques avec un ami',
            text: 'La bière concernée, jusqu’à ce que tu changes d’avis, que ton ami retire sa bière ou que l’un de vous supprime son compte.',
          },
          {
            name: 'Les notifications que tu déclenches',
            text: 'Quand tu suis un membre ou que tu trinques avec lui, on retient le jour et l’heure, pour ne pas le prévenir deux fois. C’est effacé au bout de deux jours au plus.',
          },
          {
            name: 'Les notifications que tu reçois',
            text: 'De qui, à quel sujet, quand, et si tu l’as vue, pour te les montrer dans l’appli même si ton téléphone ne les affiche pas. C’est effacé au bout de 30 jours, ou avec ton compte, celui du membre ou la bière concernée.',
          },
          {
            name: 'Les bières que tu envoies',
            text: 'À quel ami, quand, avec quel mot et le jour où il la goûte, jusqu’à la suppression de ton compte ou du sien.',
          },
          {
            name: 'Les bières et les canettes que tu ajoutes au catalogue',
            text: 'Leur nom, ta photo et ce que tu as lu sur l’étiquette. La photo et la brasserie ou le pays servent à préparer la fiche, et les autres membres ne les voient pas. Tout reste, sans ton nom, après la suppression du compte.',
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
            text: 'Seuls l’admin et toi voyez la raison, la bière ou la canette, et la date. Un blâme ne compte plus après 6 mois, et il est effacé un mois plus tard, ou avec ton compte.',
          },
          {
            name: 'L’empreinte de ton email, si ton compte est supprimé pendant une suspension',
            text: 'On la garde un an, pour refuser une nouvelle inscription avec cette adresse ou une de ses variantes. Elle ne permet pas de retrouver l’adresse.',
          },
          {
            name: 'Les retours que tu envoies',
            text: 'Ton message et ton pseudo, que seul l’admin lit, jusqu’à la suppression du compte.',
          },
          {
            name: 'L’adresse de notification de ton téléphone',
            text: 'Si tu actives les notifications, jusqu’à ce que tu les coupes, que tu déconnectes ce téléphone ou que tu supprimes ton compte.',
          },
          {
            name: 'Tes connexions et les codes envoyés',
            text: 'Pour la sécurité, et pour compter combien de membres reviennent. Pour chaque appareil connecté, on garde son type, son navigateur, le jour de sa connexion et celui de sa dernière visite, jusqu’à ce que tu le déconnectes. Sinon, c’est effacé la nuit qui suit ses 180 jours de connexion. Tu les vois dans les réglages. Avec un code, on garde aussi l’empreinte de ton adresse internet, pour que personne d’autre ne puisse épuiser tes demandes. Les codes, cette empreinte et la date des alertes de nouvel appareil sont effacés au bout de deux jours au plus. Avec Google, ton adresse est chiffrée le temps de te connecter, puis effacée la nuit suivante au plus tard.',
          },
        ],
      },
      {
        title: 'Ce que voient les autres membres',
        paragraphs: [
          'Ton pseudo, ta pastille, ta photo, ta description, tes favoris, ta collection et tes notes. Jamais ton adresse email.',
          'Quand tu trinques avec un ami, lui et ceux qui le suivent voient ton pseudo sous sa bière.',
          'Quand une info ou une photo que tu envoies est acceptée, ton pseudo s’affiche sur la fiche de la bière.',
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
        title: 'Les calculateurs',
        paragraphs: [
          'Ton poids et les bières ajoutées au calcul du taux d’alcoolémie restent sur ton téléphone. Décaps’ ne les reçoit pas. Après deux jours, une bière s’efface quand tu rouvres l’appli.',
          'Les cinq dernières bières choisies dans les calculateurs et les vingt derniers prix comparés restent aussi sur ton téléphone, sans date, jusqu’à ce que tu les effaces. Tout s’efface quand tu te déconnectes ou que tu supprimes ton compte.',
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
            text: 'Ton adresse email, et le code ou l’alerte de nouvel appareil qu’on t’envoie, gardés 30 jours aux États-Unis.',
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
          'Il garde une copie de ton profil et de ta collection, pour te les montrer sans réseau. Il garde aussi, une semaine au plus, ta liste d’envies, tes Hors-série, ce que tu as vu de tes amis et les photos des membres. Tout s’efface quand tu te déconnectes ou que tu supprimes ton compte.',
          'Pour savoir ce qui sert, on garde seulement des totaux par semaine, comme le nombre de scans. Ils ne disent pas qui a fait quoi.',
        ],
        entries: [],
      },
      {
        title: 'Les sauvegardes',
        paragraphs: [
          'Une copie de la base est faite chaque jour et gardée 30 jours. Après la suppression de ton compte, tes données disparaissent donc des sauvegardes au bout de 30 jours.',
        ],
        entries: [],
      },
    ],
    rights: {
      title: 'Tes droits',
      paragraphs: [
        'Tu peux demander à voir tes données, à les corriger, à les récupérer, à limiter leur usage ou à les effacer. Dans les réglages, tu télécharges toi-même ton profil, ta collection et tes notes, et tu peux effacer ton compte. Pour le reste, écris à l’adresse plus haut.',
        'La sécurité, les journaux techniques et les totaux par semaine reposent sur notre intérêt légitime à protéger l’appli et à l’améliorer.',
        'Si la réponse ne te convient pas, tu peux t’adresser à la CNIL.',
      ],
      complaint: 'Écrire à la CNIL',
    },
  },
  game: {
    capCount: (count: number) => countOf(count, 'capsule', 'capsules'),
    lives: (lives: number) =>
      lives === 0 ? 'Il ne te reste plus de vie' : `Il te reste ${countOf(lives, 'vie', 'vies')}`,
    board: 'Des capsules tombent sur ta pile',
    ready: 'Empile tout\u00a0!',
    paused: 'Pause',
    spared: 'Ouf',
    surprises: {
      magnet: 'Aimant\u00a0!',
      slow: 'Ralenti\u00a0!',
      heart: 'Une vie\u00a0!',
      shower: 'Averse\u00a0!',
    },
    beaten: 'Record\u00a0!',
    recordLine: (record: number) => `Record ${numberFormat.format(record)}`,
    networkBack: 'Le réseau est revenu',
    over: 'Tout s’écroule',
    newRecord: 'Nouveau record\u00a0!',
    result: (count: number) => `Ta pile est montée à ${countOf(count, 'capsule', 'capsules')}.`,
    record: (record: number) => `Ton record : ${countOf(record, 'capsule', 'capsules')}.`,
    again: 'Rejouer',
    stop: 'Arrêter de jouer',
  },
  simulations: {
    title: 'Tester un cas',
    place: 'Sujet',
    everyPage: 'Voir les autres pages',
    thisPage: 'Revenir à cette page',
    places: {
      scan: 'Bière trouvée',
      unknownCode: 'Code inconnu',
      can: 'Canette',
      scanTrouble: 'Limites et pannes',
      collection: 'Collection',
      activity: 'Actualité',
      friends: 'Amis',
      receivedNotifications: 'Notifications reçues',
      profile: 'Profil',
      strikes: 'Blâmes',
      account: 'Compte',
      tools: 'Outils',
      arrival: 'Arrivée',
      app: 'Appli',
      admin: 'Admin',
    },
    notifications: {
      title: 'Notifications',
      leaving: 'Elle part dans 5\u00a0secondes, verrouille ton téléphone.',
      outcome: ({ devices, reached }: NotificationTrial) => {
        if (devices === 0) {
          return 'Aucun appareil à prévenir. Active d’abord les notifications dans les réglages.'
        }
        if (reached === 0) return 'Aucun de tes appareils ne l’a acceptée.'
        const sent = `Partie vers ${countOf(reached, 'appareil', 'appareils')}`
        return reached === devices ? `${sent}.` : `${sent} sur ${devices}.`
      },
      prove: 'Donner un code',
      kinds: {
        newFollower: 'Un membre te suit',
        cheerReceived: 'On trinque à ta découverte',
        beerReceived: 'On t’envoie une bière',
        beerTasted: 'Un ami a goûté ta bière',
        additionApproved: 'Ton ajout est validé',
        photoApproved: 'Ta photo est validée',
        changeApproved: 'Ton info est validée',
      },
    },
    cases: {
      strikes: {
        firstStrike: 'Premier blâme',
        secondStrike: 'Deuxième blâme',
        suspended: 'Compte suspendu',
      },
      account: {
        tenDevices: 'Dix appareils connectés',
        onlyDevice: 'Un seul appareil connecté',
        blockedMembers: 'Deux membres bloqués',
        manyBlocked: 'Beaucoup de membres bloqués',
        nobodyBlocked: 'Aucun membre bloqué',
        stuckUnblocking: 'Déblocage en panne',
        stuckDevice: 'Appareil impossible à déconnecter',
        hugeData: 'Mes données, avec 180 bières',
        emptyData: 'Mes données, sans aucune bière',
        brokenData: 'Mes données impossibles à lire',
      },
      scan: {
        newBeer: 'Nouvelle bière',
        newFormat: 'Nouveau format',
        alreadyOwned: 'Bière déjà dans la collection',
        formatNeeded: 'Format à choisir',
        firstBeer: 'Toute première bière',
        discovery: 'Bière que personne n’avait',
        addedWithoutPhoto: 'Nouvelle bière, sans photo',
        addedNearlyEmpty: 'Nouvelle bière, fiche presque vide',
        levelGained: 'Passage de niveau',
        tierGained: 'Nouvelle capsule',
        sentByFriend: 'Bière envoyée par un ami',
        seriesAdvanced: 'Nouvelle bière, des séries avancent',
        longName: 'Nom très long',
        atFriends: 'Beaucoup d’amis l’ont',
        manyFormats: 'Nouveau format, quatre déjà là',
      },
      unknownCode: {
        unknownCode: 'Bière inconnue',
        firstAddition: 'Premier ajout au catalogue',
        lookAlike: 'Bière inconnue, une lui ressemble',
        manyLookAlikes: 'Bière inconnue, trois lui ressemblent',
        alcoholFree: 'Bière inconnue, avec et sans alcool',
        photoTooDark: 'Photo trop sombre',
        photoTinted: 'Photo sous une lumière colorée',
        photoBlurry: 'Photo floue',
      },
      can: {
        notABeer: 'Canette hors-série',
        ownedCan: 'Canette hors-série déjà ajoutée',
        longNamedCan: 'Canette hors-série au nom très long',
        unknownCan: 'Canette inconnue à ajouter',
        canOfABeer: 'Canette, code d’une bière',
        failedCan: 'Canette hors-série, ajout raté',
      },
      scanTrouble: {
        limitReached: 'Limite d’ajouts atteinte',
        limitOnNewCode: 'Limite d’ajouts, code inconnu',
        additionsBlocked: 'Ajouts bloqués',
        pack: 'Code d’un pack',
        offlineAddition: 'Ajout sans réseau',
        failedAddition: 'Ajout en panne',
        offline: 'Hors ligne',
        serverDown: 'Serveur en panne',
        tooManyCalls: 'Trop d’actions d’un coup',
        cameraDenied: 'Caméra refusée',
        cameraMissing: 'Pas de caméra',
      },
      collection: {
        empty: 'Collection vide',
        huge: 'Très grande collection',
        loading: 'Chargement',
        failure: 'Serveur en panne',
        cheers: 'Des amis ont trinqué',
        popular: 'Beaucoup d’amis l’ont',
        completedByMembers: 'Complétée par des membres',
        sentByMany: 'Envoyée par beaucoup d’amis',
        fromMemory: 'Sans réseau, collection gardée',
        overflowing: 'Mousse qui déborde',
        unowned: 'Bière d’un ami',
        ownedFromMemory: 'Sans réseau, bière de ma collection gardée',
        unownedFromMemory: 'Sans réseau, bière d’un ami gardée',
        unchecked: 'Bière en vérification, chez un ami',
        wished: 'Bière déjà dans la liste d’envies',
        wishes: 'Liste d’envies',
        noWish: 'Liste d’envies vide',
        manyWishes: 'Très longue liste d’envies',
        wishesFromMemory: 'Sans réseau, liste d’envies gardée',
        wishesFailure: 'Liste d’envies en panne',
        series: 'Séries',
        noSeries: 'Aucune série',
        manySeries: 'Beaucoup de séries',
        seriesOfCategory: 'Une catégorie de séries',
        formatsToComplete: 'Formats à compléter',
        manyFormatsToComplete: 'Beaucoup de formats à compléter',
        noSuchSeries: 'Série cherchée, introuvable',
        seriesFromMemory: 'Sans réseau, séries gardées',
        seriesFailure: 'Séries en panne',
        seriesToFill: 'Série à compléter',
        seriesNotStarted: 'Série pas commencée',
        seriesFull: 'Série complète',
        seriesRemoved: 'Série retirée',
        formatsToFind: 'Formats qui manquent',
        everyFormatFound: 'Tous les formats trouvés',
        breweries: 'Carte des brasseries',
        noBreweryFound: 'Carte, aucune brasserie trouvée',
        noBrewery: 'Carte toute blanche',
        manyBreweries: 'Carte, 360 brasseries partout',
        breweriesFromMemory: 'Sans réseau, carte gardée',
        breweriesFailure: 'Carte en panne',
        photoMissing: 'Bière sans photo',
        formatPhotoMissing: 'Format sans photo',
        factsMissing: 'Fiche presque vide',
        factNotSent: 'Fiche presque vide, envoi raté',
        suggestChange: 'Changement à proposer',
        tooManyCorrections: 'Trop de changements proposés',
        correctionsBlocked: 'Changements bloqués',
        beerRemoved: 'Bière retirée du catalogue',
      },
      activity: {
        empty: 'Aucune actualité',
        loading: 'Chargement',
        beersReceived: 'Bières reçues',
        beerTasted: 'Un ami a goûté ta bière',
        cheers: 'Des amis ont trinqué',
        fromMemory: 'Sans réseau, actualité gardée',
        unchecked: 'Bières en vérification',
      },
      friends: {
        alone: 'Aucun ami',
        podium: 'Trois au classement',
        crowd: 'Beaucoup d’amis',
        fromMemory: 'Sans réseau, classement gardé',
        collectionFromMemory: 'Sans réseau, collection d’un ami gardée',
        memberMissing: 'Membre introuvable',
        newMember: 'Profil sans bière',
        uncheckedBeers: 'Collection avec des bières en vérification',
        stuckBlocking: 'Blocage en panne',
        greatCollector: 'Profil avec plus de mille bières',
        nothingInCommon: 'Rien en commun',
        fewCommonRatings: 'Peu de notes en commun',
        commonBeersFailure: 'Bières en commun en panne',
      },
      receivedNotifications: {
        someNew: 'Trois nouvelles sur la cloche',
        manyNew: 'Plus de neuf nouvelles',
        everyKind: 'Toutes les sortes',
        hundred: 'Cent notifications, noms très longs',
        unchecked: 'Notifications de bières en vérification',
        empty: 'Aucune notification',
        loading: 'Chargement des notifications',
        failure: 'Panne des notifications',
        fromMemory: 'Sans réseau, notifications gardées',
      },
      profile: {
        empty: 'Profil vide',
        noTier: 'Sans capsule',
        copper: 'Capsule Cuivre',
        silver: 'Capsule Argent',
        gold: 'Capsule Or',
        ruby: 'Capsule Rubis',
        emerald: 'Capsule Émeraude',
        brewer: 'Capsule Brasseur',
        additions: 'Bières envoyées à vérifier',
        shelves: 'Carte Hors-série',
        extras: 'Hors-série',
        manyExtras: 'Hors-série, 180 canettes',
        extrasFromMemory: 'Sans réseau, Hors-série gardés',
        noExtra: 'Hors-série, page vide',
        extrasFailure: 'Hors-série en panne',
      },
      arrival: {
        newMember: 'Nouveau membre',
        withoutInvitation: 'Sans invitation',
        membersOnly: 'Code réservé aux membres',
        wrongCode: 'Mauvais code',
        expiredCode: 'Code expiré',
        excludedAddress: 'Adresse exclue',
        tooManyCodes: 'Trop de codes demandés',
        noMoreCodes: 'Plus de code disponible',
        emailNotSent: 'Email pas envoyé',
        usernameTaken: 'Pseudo déjà pris',
        googleRefused: 'Google : refusé',
        googleNotInvited: 'Google : pas invité',
        googleAddressExcluded: 'Google : adresse exclue',
        googleUnmanagedAddress: 'Google : adresse non gérée',
        profileLink: 'Lien d’un profil',
        beerLink: 'Lien d’une bière',
      },
      tools: {
        withoutWeight: 'Taux sans le poids',
        oneBeer: 'Taux après une bière',
        evening: 'Taux après une soirée',
        dangerous: 'Taux dangereux',
        fullLog: 'Vingt bières bues',
        recentBeers: 'Cinq bières récentes',
        comparedPrices: 'Vingt prix comparés',
        priceWithoutCollection: 'Prix sans collection',
        priceWithHugeCollection: 'Prix, 180 bières au choix',
      },
      app: {
        offline: 'Hors ligne',
        serverDown: 'Serveur en panne',
        tooManyCalls: 'Trop d’actions d’un coup',
        slow: 'Ouverture lente',
        crash: 'L’appli plante',
        notFound: 'Page introuvable',
        game: 'Jeu des capsules',
      },
      admin: {
        everythingToCheck: 'Un peu de tout à faire',
        nothingToCheck: 'Rien à faire',
        severalChanges: 'Changements groupés',
        blockedMember: 'Membre bloqué',
        suspendedMember: 'Membre suspendu',
        possibleDuplicate: 'Doublon possible et code douteux',
        canToCheck: 'Canette hors-série à vérifier',
        misreadCode: 'Code mal lu à remplacer',
        mergeRefused: 'Fusion refusée, une seule sans alcool',
        codeToMove: 'Code à déplacer',
        moveRefused: 'Déplacement refusé',
        beerToSplit: 'Deux bières à séparer',
        beerToCreate: 'Bière à créer',
        setSecondCheckUp: 'Première configuration',
        enterCode: 'Code demandé à l’entrée',
        wrongSecondCode: 'Code refusé',
        tooManyWrongCodes: 'Trop de codes faux',
        sensitiveAction: 'Code demandé avant de bloquer',
        fewRecoveryCodes: 'Presque plus de codes de secours',
        usage: 'Six semaines de chiffres',
        firstWeek: 'Chiffres de la première semaine',
        assistantToConnect: 'Claude à connecter',
        assistantConnected: 'Claude à déconnecter',
        factToUndo: 'Info de Claude à retirer',
        factChanged: 'Info de Claude corrigée depuis',
        assistantRefused: 'Demande qui ne vient pas de Claude',
      },
    },
  },
}
