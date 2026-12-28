import type { Problem } from '@/shared/api/problem'
import type { Texts } from '@/shared/i18n/texts'

export const additionProblemTitle = (problem: Problem, { scan, outage }: Texts) =>
  problem === 'offline' ? scan.offline : outage.title
