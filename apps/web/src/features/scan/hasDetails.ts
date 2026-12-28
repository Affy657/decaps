import type { AnswerTo } from './useScan'

export const hasDetails = ({
  discovered,
  newTraits: { color, style, brand },
}: Pick<AnswerTo<'newBeer'>, 'discovered' | 'newTraits'>) =>
  discovered || color !== null || style !== null || brand !== null
