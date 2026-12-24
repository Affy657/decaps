import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import type { Gtin } from '@/shared/domain/gtin'
import { fr } from '@/shared/i18n/fr'
import { BeerCard } from './BeerCard'
import { useBeerByCode } from './useBeerByCode'

type ScannedBeerResultProps = {
  readonly gtin: Gtin | null
}

export function ScannedBeerResult({ gtin }: ScannedBeerResultProps) {
  const beer = useBeerByCode(gtin)

  if (beer.data === null) return <StateMessage title={fr.scan.unknownCode} />
  if (beer.data !== undefined) return <BeerCard beer={beer.data} />
  if (beer.isError) return <StateMessage tone="error" title={fr.scan.serverDown} />
  if (beer.isPaused) {
    return <StateMessage title={fr.scan.offline} description={fr.scan.offlineHint} />
  }
  return <Spinner ariaLabel={fr.common.loading} />
}
