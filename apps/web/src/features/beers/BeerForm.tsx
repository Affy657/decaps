import { ChevronLeft } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/WithInfo/explanation'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { focusOnMount } from '@/shared/focusOnMount'
import { foamAtTop } from '@/shared/topOfScreen'
import layoutStyles from '@/styles/layout.module.css'
import styles from './BeerForm.module.css'

type BeerFormProps = {
  readonly title: string
  readonly info?: Explanation
  readonly backLabel: string
  readonly sendLabel: string
  readonly sendRef?: Ref<HTMLButtonElement>
  readonly picture?: ReactNode
  readonly intro: ReactNode
  readonly problem?: string | undefined
  readonly sending: boolean
  readonly onBack: () => void
  readonly onSend: () => void
  readonly children: ReactNode
}

export function BeerForm({
  title,
  info,
  backLabel,
  sendLabel,
  sendRef,
  picture,
  intro,
  problem,
  sending,
  onBack,
  onSend,
  children,
}: BeerFormProps) {
  return (
    <div className={layoutStyles.pageOnFoam}>
      <PageHeader
        title={title}
        titleRef={focusOnMount}
        info={info}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={backLabel}
            variant="highlighted"
            onClick={onBack}
          />
        }
      />
      <div className={styles.intro}>
        {picture}
        <div className={styles.words}>{intro}</div>
      </div>
      <div ref={foamAtTop} className={layoutStyles.foamToBottom} data-surface="light">
        <FoamEdge />
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSend()
          }}
        >
          {children}
          {problem !== undefined && (
            <p role="alert" className={styles.problem}>
              {problem}
            </p>
          )}
          <Button ref={sendRef} type="submit" fullWidth loading={sending} className={styles.send}>
            {sendLabel}
          </Button>
        </form>
      </div>
    </div>
  )
}
