import { Beer, CalendarDays } from 'lucide-react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatFigures.module.css'
import { formatInSentence } from './formatName'
import type { ShownFormat } from './shownFormats'

type AlcoholUnitsProps = {
  readonly format: BeerFormat
  readonly alcoholByVolume: number | null
}

function AlcoholUnits({ format, alcoholByVolume }: AlcoholUnitsProps) {
  const { beer, common } = useTexts()
  const units = alcoholUnitsIn(format, alcoholByVolume)
  if (units === null) return null
  return (
    <div className={styles.units}>
      <InfoBubble
        ariaLabel={common.about(beer.alcoholUnitName)}
        icon={Beer}
        text={beer.alcoholUnitRule}
      >
        <span className={styles.fact} role="img" aria-label={beer.alcoholUnits(units)}>
          <Beer className={styles.icon} aria-hidden="true" />
          {beer.alcoholUnitsNumber(units)}
        </span>
      </InfoBubble>
    </div>
  )
}

type FormatFiguresProps = {
  readonly shown: ShownFormat
  readonly alcoholByVolume: number | null
}

export function FormatFigures({ shown, alcoholByVolume }: FormatFiguresProps) {
  const texts = useTexts()
  const { format, addedAt, correctionPath } = shown
  return (
    <div className={styles.figures}>
      <p className={styles.volume}>{texts.beer.volume(volumeOf(format))}</p>
      <p className={styles.kind}>{texts.beer.formatKinds[FORMAT_KINDS[format]]}</p>
      {addedAt !== undefined && (
        <p className={styles.fact}>
          <CalendarDays className={styles.icon} aria-hidden="true" />
          {texts.beerPage.scannedOn(new Date(addedAt))}
        </p>
      )}
      <AlcoholUnits format={format} alcoholByVolume={alcoholByVolume} />
      {correctionPath !== undefined && (
        <ButtonLink
          variant="ghost"
          to={correctionPath}
          ariaLabel={texts.rightFormat.changeOf(formatInSentence(format, texts))}
        >
          {texts.rightFormat.change}
        </ButtonLink>
      )}
    </div>
  )
}
