import { ChevronLeft } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import type { BeerFormat } from '@/shared/domain/format'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { useTexts } from '@/shared/i18n/useTexts'
import { FormatPicker } from './FormatPicker'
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
        <FormatPicker staged format={chosen} readOnly={isSending} onChange={setChosen} />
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
