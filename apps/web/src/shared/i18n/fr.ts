import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import type { FormatKind } from '../domain/format'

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

const formatKinds: Record<FormatKind, string> = {
  slimCan: 'Canette fine',
  can: 'Canette',
  bottle: 'Bouteille',
  stubbyBottle: 'Bouteille trapue',
  magnum: 'Magnum',
  jeroboam: 'Jéroboam',
  keg: 'Fût',
}

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Un problème est survenu de notre côté. Réessaie plus tard.',
  invalidGtin: 'Ce code-barres n’est pas valide.',
  unknownGtin: 'Cette bière n’est pas encore au catalogue',
}

export const fr = {
  common: {
    appName: "Décaps'",
    close: 'Fermer',
    loading: 'Chargement',
    retry: 'Réessayer',
  },
  beer: {
    colors: beerColors,
    styles: beerStyles,
    formatKinds,
    alcohol: (percent: number) => `${decimalFormat.format(percent)} %`,
    volume: (centiliters: number) => `${decimalFormat.format(centiliters)} cl`,
    photo: (kind: string, name: string) => `${kind} de ${name}`,
    rank: (position: number) => (position === 1 ? '1re' : `${position}e`),
    noun: 'bière',
    ratingLabel: 'Ta note',
    ratingValue: (stars: number) => `${decimalFormat.format(stars)} sur 5`,
    like: 'Aimer cette bière',
  },
  errors,
  scan: {
    title: 'Autorise la caméra',
    intro: 'Elle sert à lire le code-barres de tes bières.',
    start: 'Lancer la caméra',
    aim: 'Vise le code-barres',
    aimHint: 'Il se lit tout seul',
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
        description: 'Mets ton téléphone à jour, puis réessaie.',
      },
    },
  },
  newBeer: {
    title: 'Nouvelle bière',
    level: (level: number) => `Niveau ${level}`,
    remaining: (experience: number) => `encore ${experience} XP`,
    friendHasIt: (friend: string) => `${friend} l’a aussi`,
    seeCollection: 'Voir ma collection',
    scanAnother: 'Scanner une autre',
  },
  collection: {
    title: 'Ta collection arrive',
    description: 'Tes bières scannées s’afficheront ici.',
  },
  errorPage: {
    title: 'Un problème est survenu',
    description: 'Recharge la page pour reprendre.',
    reload: 'Recharger',
  },
  notFound: {
    title: 'Page introuvable',
    action: 'Retour au scan',
  },
  design: {
    title: 'Composants',
    light: 'Clair',
    dark: 'Sombre',
    sampleBeer: 'La Factice Blonde',
    sampleStyle: 'Blonde, lager',
    samplePlayer: 'Lucas',
    primary: 'Bouton principal',
    secondary: 'Bouton secondaire',
    ghost: 'Bouton discret',
    sheetOpen: 'Ouvrir la feuille',
    sheetTitle: "C'est laquelle ?",
    sheetText: 'Choisis la bonne bière.',
    fieldLabel: 'Pseudo',
    fieldHint: 'Visible par tes amis',
    fieldError: 'Ce pseudo est déjà pris',
    emptyTitle: 'Ta collection est vide',
    emptyText: 'Scanne ta première bière.',
  },
}
