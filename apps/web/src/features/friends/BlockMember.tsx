import { Ban } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './MemberPage.module.css'
import { useBlockMember } from './useBlocks'

export function BlockMember({ username }: { readonly username: string }) {
  const { block, common } = useTexts()
  const navigate = useNavigate()
  const blocking = useBlockMember(username)
  const [asking, setAsking] = useState(false)

  const keep = () => {
    if (blocking.isPending) return
    setAsking(false)
    blocking.reset()
  }

  const leave = () => void navigate(PATHS.friends, { replace: true })

  return (
    <>
      <IconButton
        icon={Ban}
        ariaLabel={block.open(username)}
        variant="raised"
        onClick={() => setAsking(true)}
      />
      <Sheet
        open={asking}
        title={block.question(username)}
        closeLabel={common.close}
        onClose={keep}
      >
        <div className={styles.choice}>
          <p>{block.text(username)}</p>
          <Problem error={blocking.error} />
          <Button
            variant="danger"
            fullWidth
            loading={blocking.isPending}
            onClick={() => blocking.mutate(undefined, { onSuccess: leave })}
          >
            {block.confirm}
          </Button>
          <Button variant="secondary" fullWidth disabled={blocking.isPending} onClick={keep}>
            {block.keep}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
