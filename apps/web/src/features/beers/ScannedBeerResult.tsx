import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerCard } from './BeerCard'
import { useBeerByCode } from './useBeerByCode'

type ScannedBeerResultProps = {
  gtin: Gtin | null
}

export function ScannedBeerResult({ gtin }: ScannedBeerResultProps) {
  const texts = useTexts()
  const beer = useBeerByCode(gtin)

  if (beer.data === null) return <StateMessage title={texts.scan.unknownCode} />
  if (beer.data !== undefined) return <BeerCard beer={beer.data} />
  if (beer.isError) return <StateMessage tone="error" title={texts.scan.serverDown} />
  if (beer.isPaused) {
    return <StateMessage title={texts.scan.offline} description={texts.scan.offlineHint} />
  }
  return <Spinner ariaLabel={texts.common.loading} />
}
