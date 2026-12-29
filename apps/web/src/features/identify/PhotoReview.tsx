import type { ReactNode } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { PhotoProblem } from '@/shared/domain/photoProblem'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './PhotoReview.module.css'

type PhotoReviewProps = {
  readonly photoAddress: string
  readonly problem: PhotoProblem | null
  readonly caption?: string
  readonly keepLabel: string
  readonly keeping?: boolean
  readonly onKeep: () => void
  readonly onRetake: () => void
  readonly children?: ReactNode
}

export function PhotoReview({
  photoAddress,
  problem,
  caption,
  keepLabel,
  keeping = false,
  onKeep,
  onRetake,
  children,
}: PhotoReviewProps) {
  const { identify } = useTexts()
  const isDoubtful = problem !== null
  const { title, text } = isDoubtful
    ? identify.photoProblems[problem]
    : { title: identify.checkPhoto, text: caption }
  const keep = (
    <Button
      variant={isDoubtful ? 'secondary' : 'primary'}
      fullWidth
      loading={keeping}
      onClick={onKeep}
    >
      {keepLabel}
    </Button>
  )
  return (
    <MessageScreen
      title={title}
      titleRef={focusOnMount}
      description={text}
      picture={<img className={styles.photo} src={photoAddress} alt={identify.photo} />}
    >
      {children}
      {!isDoubtful && keep}
      <Button variant={isDoubtful ? 'primary' : 'secondary'} fullWidth onClick={onRetake}>
        {identify.retakePhoto}
      </Button>
      {isDoubtful && keep}
    </MessageScreen>
  )
}
