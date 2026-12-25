import { Beer } from 'lucide-react'
import { useId } from 'react'
import { BeerFrame, type BeerFrameProps } from '@/features/beers/BeerFrame'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { WithInfo } from '@/shared/components/InfoBubble/InfoBubble'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerDetails.module.css'
import { formatInSentence } from './formatName'

type ShownFormat = {
  readonly format: BeerFormat
  readonly addedAt?: string
  readonly correctionPath?: string | undefined
}

type FormatsProps = {
  readonly title: string
  readonly beer: BeerFrameProps['beer'] & { readonly alcoholByVolume: number | null }
  readonly formats: readonly ShownFormat[]
}

export function Formats({ title, beer, formats }: FormatsProps) {
  const id = useId()
  const texts = useTexts()
  if (formats.length === 0) return null
  const { alcoholByVolume } = beer
  const volumes = formats.map(({ format }) => volumeOf(format))
  const isShared = (volume: number) => volumes.filter((other) => other === volume).length > 1
  const unitRule = {
    ariaLabel: texts.common.about(texts.beer.alcoholUnitName),
    icon: Beer,
    text: texts.beer.alcoholUnitRule,
  }
  return (
    <section className={styles.section}>
      <WithInfo info={alcoholByVolume === null ? undefined : unitRule}>
        <h2 id={id} className={styles.sectionTitle}>
          {title}
        </h2>
      </WithInfo>
      <ul className={styles.formats} aria-labelledby={id}>
        {formats.map(({ format, addedAt, correctionPath }) => {
          const volume = volumeOf(format)
          const units = alcoholUnitsIn(format, alcoholByVolume)
          return (
            <li key={format}>
              <BeerFrame beer={beer} format={format} />
              <strong className={styles.volume}>{texts.beer.volume(volume)}</strong>
              {isShared(volume) && (
                <span className={styles.kind}>{texts.beer.formatKinds[FORMAT_KINDS[format]]}</span>
              )}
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
              {correctionPath !== undefined && (
                <div className={styles.change}>
                  <ButtonLink
                    variant="ghost"
                    to={correctionPath}
                    ariaLabel={texts.rightFormat.changeOf(formatInSentence(format, texts))}
                  >
                    {texts.rightFormat.change}
                  </ButtonLink>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
