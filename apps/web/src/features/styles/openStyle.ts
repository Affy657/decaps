import { replace, type LoaderFunctionArgs } from 'react-router'
import { isBeerStyle } from '@/shared/domain/beer'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'

export const openStyle = ({ params: { style = '' } }: Pick<LoaderFunctionArgs, 'params'>) =>
  isBeerStyle(style) ? loadPageTexts() : replace(PATHS.collection)
