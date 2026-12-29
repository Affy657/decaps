import { BeerPicture } from '@/features/beers/BeerPicture'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { FormatChoice } from '@/features/collection/FormatChoice'
import { ownedPlaces } from '@/features/collection/formatPlaces'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { ChosenFavorite } from './ChosenFavorites'
import styles from './FavoriteSheet.module.css'

type FavoriteSheetProps = {
  readonly favorite: ChosenFavorite | undefined
  readonly onChoose: (beer: CollectedBeer, format: BeerFormat) => void
  readonly onRemove: (beer: CollectedBeer) => void
  readonly onClose: () => void
}

export function FavoriteSheet({ favorite, onChoose, onRemove, onClose }: FavoriteSheetProps) {
  const texts = useTexts()
  return (
    <Sheet
      open={favorite !== undefined}
      title={favorite?.beer.name ?? ''}
      closeLabel={texts.common.close}
      onClose={onClose}
    >
      {favorite !== undefined && (
        <div className={styles.favorite}>
          <div className={styles.picture}>
            <BeerPicture beer={favorite.beer} format={favorite.format} />
          </div>
          {favorite.beer.formats.length > 1 && (
            <div className={styles.formats}>
              <h3 className={styles.title}>{texts.favorites.format}</h3>
              <FormatChoice
                title={texts.favorites.format}
                places={ownedPlaces(favorite.beer.formats)}
                chosen={favorite.format}
                onChoose={(format) => onChoose(favorite.beer, format)}
              />
            </div>
          )}
          <Button variant="ghostDanger" onClick={() => onRemove(favorite.beer)}>
            {texts.favorites.remove}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
