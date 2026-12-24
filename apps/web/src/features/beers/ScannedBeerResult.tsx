import { ApiError } from '@/shared/api/errors'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import type { Gtin } from '@/shared/domain/gtin'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerCard } from './BeerCard'
import { useBeerByCode } from './useBeerByCode'

type ScannedBeerResultProps = {
  readonly gtin: Gtin | null
}

function errorTitle(error: Error, texts: Texts): string {
  const code = error instanceof ApiError ? error.code : null
  return code === null ? texts.scan.serverDown : texts.errors[code]
}

export function ScannedBeerResult({ gtin }: ScannedBeerResultProps) {
  const texts = useTexts()
  const beer = useBeerByCode(gtin)

  if (beer.data === null) return <StateMessage title={texts.errors.unknownGtin} />
  if (beer.data !== undefined) return <BeerCard beer={beer.data} />
  if (beer.isError) return <StateMessage tone="error" title={errorTitle(beer.error, texts)} />
  if (beer.isPaused) {
    return <StateMessage title={texts.scan.offline} description={texts.scan.offlineHint} />
  }
  return <Spinner ariaLabel={texts.common.loading} />
}
