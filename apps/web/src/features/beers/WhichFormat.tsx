import { ChevronLeft } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Chip } from '@/shared/components/Chip/Chip'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { useTexts } from '@/shared/i18n/useTexts'
import { firstFamilyWith, FORMAT_FAMILIES, formatsIn, type FormatFamily } from './formatFamilies'
import styles from './WhichFormat.module.css'

type WhichFormatProps = {
  readonly beerName?: string
  readonly info?: Explanation
  readonly initialFormat?: BeerFormat | null
  readonly isSending?: boolean
  readonly problem?: string | undefined
  readonly onChoose: (format: BeerFormat) => void
  readonly onBack: () => void
}

export function WhichFormat({
  beerName,
  info,
  initialFormat = null,
  isSending = false,
  problem,
  onChoose,
  onBack,
}: WhichFormatProps) {
  const texts = useTexts()
  const [chosen, setChosen] = useState(initialFormat)
  const [shown, setShown] = useState(() => firstFamilyWith(initialFormat))
  const show = (family: FormatFamily) => {
    if (isSending) return
    setShown(family)
    if (chosen !== null && !formatsIn(family).includes(chosen)) setChosen(null)
  }
  const choose = (format: BeerFormat) => {
    vibrate('tap')
    setChosen(format)
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (chosen !== null && !isSending) onChoose(chosen)
  }
  return (
    <form className={styles.screen} onSubmit={submit}>
      <PageHeader
        title={texts.whichFormat.title}
        titleRef={arriveAtTop}
        info={info}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={texts.common.back}
            variant="highlighted"
            onClick={onBack}
          />
        }
      />
      <div className={styles.content}>
        {beerName !== undefined && <p>{beerName}</p>}
        <div className={styles.families} role="group" aria-label={texts.whichFormat.container}>
          {FORMAT_FAMILIES.map((family) => (
            <Chip key={family} selected={family === shown} onClick={() => show(family)}>
              {texts.whichFormat.families[family]}
            </Chip>
          ))}
        </div>
        <fieldset className={styles.formats} aria-label={texts.whichFormat.families[shown]}>
          {formatsIn(shown).map((format) => (
            <label key={format} className={styles.format}>
              <CoveringRadio
                name="format"
                checked={format === chosen}
                onChange={() => choose(format)}
              />
              <span className={styles.icon}>
                <FormatIcon format={format} />
              </span>
              <strong>{texts.beer.volume(volumeOf(format))}</strong>{' '}
              <span className={styles.kind}>{texts.beer.formatKinds[FORMAT_KINDS[format]]}</span>
            </label>
          ))}
        </fieldset>
      </div>
      {chosen !== null && (
        <div className={styles.confirm}>
          {problem !== undefined && (
            <p role="alert" className={styles.problem}>
              {problem}
            </p>
          )}
          <Button type="submit" fullWidth loading={isSending}>
            {texts.whichFormat.confirm}
          </Button>
        </div>
      )}
    </form>
  )
}
