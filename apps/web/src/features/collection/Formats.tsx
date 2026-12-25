import { Beer } from 'lucide-react'
import { useId } from 'react'
import { BeerFrame, type BeerFrameProps } from '@/features/beers/BeerFrame'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerDetails.module.css'

type FormatsProps = {
  readonly title: string
  readonly beer: BeerFrameProps['beer'] & { readonly alcoholByVolume: number | null }
  readonly formats: readonly { readonly format: BeerFormat; readonly addedAt?: string }[]
}

export function Formats({ title, beer, formats }: FormatsProps) {
  const id = useId()
  const texts = useTexts()
  if (formats.length === 0) return null
  const { alcoholByVolume } = beer
  return (
    <section className={styles.section}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <ul className={styles.formats} aria-labelledby={id}>
        {formats.map(({ format, addedAt }) => {
          const units = alcoholUnitsIn(format, alcoholByVolume)
          return (
            <li key={format}>
              <BeerFrame beer={beer} format={format} />
              <strong className={styles.volume}>{texts.beer.volume(volumeOf(format))}</strong>
              {units !== null && (
                <span
                  className={styles.units}
                  role="img"
                  aria-label={texts.beer.alcoholUnits(units)}
                >
                  <Beer className={styles.unitIcon} aria-hidden="true" />
                  {texts.beer.alcoholUnitsNumber(units)}
                </span>
              )}
              {addedAt !== undefined && (
                <span className={styles.date}>{texts.beerPage.scannedOn(new Date(addedAt))}</span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
