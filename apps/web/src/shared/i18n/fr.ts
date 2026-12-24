import type { BeerColor, Container } from '../domain/beer'

const decimalFormat = new Intl.NumberFormat('fr-FR')

const beerColors: Record<BeerColor, string> = {
  blonde: 'Blonde',
  white: 'Blanche',
  amber: 'Ambrée',
  red: 'Rouge',
  brown: 'Brune',
  black: 'Noire',
}

const containers: Record<Container, string> = {
  can33: 'Canette 33 cl',
  can50: 'Canette 50 cl',
  bottle25: 'Bouteille 25 cl',
  bottle33: 'Bouteille 33 cl',
  bottle75: 'Bouteille 75 cl',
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
    containers,
    alcohol: (percent: number) => `${decimalFormat.format(percent)} %`,
    volume: (centiliters: number) => `${decimalFormat.format(centiliters)} cl`,
    ratingLabel: 'Ta note',
    ratingValue: (stars: number) => `${decimalFormat.format(stars)} sur 5`,
    like: 'Aimer cette bière',
  },
  scan: {
    title: 'Scanner une bière',
    intro: 'Lance la caméra et vise le code-barres.',
    start: 'Lancer la caméra',
    aim: 'Vise le code-barres',
    again: 'Scanner une autre bière',
    unknownCode: 'Cette bière n’est pas encore au catalogue',
    serverDown: 'Le serveur ne répond pas',
    offline: 'Pas de réseau',
    offlineHint: 'La fiche s’affichera dès que la connexion reviendra.',
    errors: {
      'camera-denied': 'Autorise la caméra pour scanner.',
      'camera-missing': 'Aucune caméra trouvée.',
      'insecure-context': 'La caméra demande une adresse en https.',
      'camera-failed': 'La caméra ne démarre pas.',
      'reader-failed': 'Ce téléphone n’arrive pas à lire les codes-barres.',
    },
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
    sampleStyle: 'Blonde, abbaye',
    samplePlayer: 'Lucas',
    primary: 'Bouton principal',
    secondary: 'Bouton secondaire',
    ghost: 'Bouton discret',
    sheetOpen: 'Ouvrir la feuille',
    sheetTitle: "C'est laquelle ?",
    sheetText: 'Choisis la bonne bière.',
    fieldLabel: 'Pseudo',
    fieldHint: 'Visible par tes potes',
    fieldError: 'Ce pseudo est déjà pris',
    emptyTitle: 'Ta collection est vide',
    emptyText: 'Scanne ta première bière.',
  },
}
