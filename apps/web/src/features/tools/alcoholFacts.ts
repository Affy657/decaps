import {
  Beer,
  Calculator,
  Car,
  HeartPulse,
  Hourglass,
  LifeBuoy,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react'
import type { PageTexts } from '@/shared/i18n/pageTexts'

type Call = { readonly phoneNumber: string; readonly isUrgent: boolean }

type Source = { readonly name: string; readonly address: string }

export type AlcoholFact = {
  readonly topic: keyof PageTexts['alcoholFacts']['topics']
  readonly icon: LucideIcon
  readonly calls: readonly Call[]
  readonly sources: readonly Source[]
}

const DRIVING_LAW: Source = {
  name: 'Service Public',
  address: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2881',
}
const ROAD_SAFETY: Source = {
  name: 'Sécurité routière',
  address:
    'https://www.securite-routiere.gouv.fr/reglementation-liee-aux-risques/reglementation-de-lalcool-au-volant',
}
const HEALTH_INSURANCE: Source = {
  name: 'Assurance Maladie',
  address: 'https://www.ameli.fr/assure/sante/themes/alcool-sante/binge-drinking',
}
const LOW_RISK_LIMITS: Source = {
  name: 'Alcool info service',
  address:
    'https://www.alcool-info-service.fr/sinformer-et-evaluer-sa-consommation/alcool-et-sante/les-reperes-de-consommation-quest-ce-que-cest',
}
const HELPLINE: Source = {
  name: 'Alcool info service',
  address: 'https://www.alcool-info-service.fr/',
}

const BODY_WATER: Source = {
  name: 'Inserm',
  address: 'https://ipubli.inserm.fr/bitstream/handle/10608/168/?sequence=6',
}

export const UNWELL_FRIEND: AlcoholFact = {
  topic: 'unwellFriend',
  icon: LifeBuoy,
  calls: [
    { phoneNumber: '15', isUrgent: true },
    { phoneNumber: '112', isUrgent: false },
  ],
  sources: [HEALTH_INSURANCE],
}

export const LEVEL_FORMULA: AlcoholFact = {
  topic: 'levelFormula',
  icon: Calculator,
  calls: [],
  sources: [BODY_WATER, ROAD_SAFETY],
}

export const ALCOHOL_FACTS: readonly AlcoholFact[] = [
  { topic: 'driving', icon: Car, calls: [], sources: [DRIVING_LAW, ROAD_SAFETY] },
  UNWELL_FRIEND,
  { topic: 'unit', icon: Beer, calls: [], sources: [LOW_RISK_LIMITS] },
  { topic: 'soberingUp', icon: Hourglass, calls: [], sources: [ROAD_SAFETY] },
  { topic: 'health', icon: HeartPulse, calls: [], sources: [LOW_RISK_LIMITS] },
  {
    topic: 'talking',
    icon: MessageCircle,
    calls: [{ phoneNumber: '0\u00a0980\u00a0980\u00a0930', isUrgent: false }],
    sources: [HELPLINE],
  },
]

export const FACTS_CHECKED_ON = new Date('2026-12-25T12:00:00')
