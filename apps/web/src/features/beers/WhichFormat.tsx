import { ChevronLeft } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import {
  CENTILITERS_PER_LITER,
  containerOf,
  FORMAT_KINDS,
  OFFERED_FORMATS,
  volumeOf,
  type BeerFormat,
} from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './WhichFormat.module.css'

const FORMAT_GROUPS = ['can', 'bottle', 'large'] as const

function groupOf(format: BeerFormat): (typeof FORMAT_GROUPS)[number] {
  const container = containerOf(format)
  return container === 'keg' || volumeOf(format) > CENTILITERS_PER_LITER ? 'large' : container
}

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
        {FORMAT_GROUPS.map((group) => (
          <fieldset key={group} className={styles.group}>
            <legend className={styles.legend}>{texts.whichFormat.groups[group]}</legend>
            <div className={styles.formats}>
              {OFFERED_FORMATS.filter((format) => groupOf(format) === group).map((format) => (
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
                  <span className={styles.kind}>
                    {texts.beer.formatKinds[FORMAT_KINDS[format]]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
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
