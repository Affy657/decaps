import type { Language } from './languages'

const fr = {
  title: 'On a tout renversé',
  offline: 'Vérifie ta connexion, puis réessaie.',
  serverDown: 'Le serveur nous ignore. Réessaie dans un instant.',
  unexpected: 'Ça n’a pas marché. Réessaie dans un instant.',
  broken: 'Ça n’a pas marché. Recharge la page pour continuer.',
  reload: 'Recharger',
}

export type OutageTexts = typeof fr

const en: OutageTexts = {
  title: 'We spilled everything',
  offline: 'Check your connection, then try again.',
  serverDown: 'The server is ignoring us. Try again in a moment.',
  unexpected: 'That didn’t work. Try again in a moment.',
  broken: 'That didn’t work. Reload the page to continue.',
  reload: 'Reload',
}

export const OUTAGE_TEXTS: Record<Language, OutageTexts> = { fr, en }
