import { Problem } from '@/features/account/Problem'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BlockQuestion.module.css'
import type { useBlockMember } from './useBlocks'

type BlockQuestionProps = {
  readonly username: string
  readonly blocking: Pick<ReturnType<typeof useBlockMember>, 'error' | 'isPending'>
  readonly onBlock: () => void
  readonly onKeep: () => void
}

export function BlockQuestion({ username, blocking, onBlock, onKeep }: BlockQuestionProps) {
  const { block } = useTexts()
  return (
    <div className={styles.choice}>
      <p>{block.text(username)}</p>
      <Problem error={blocking.error} />
      <Button variant="danger" fullWidth loading={blocking.isPending} onClick={onBlock}>
        {block.confirm}
      </Button>
      <Button variant="secondary" fullWidth disabled={blocking.isPending} onClick={onKeep}>
        {block.keep}
      </Button>
    </div>
  )
}
