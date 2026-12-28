import { Copy } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useCopy } from '@/shared/useLinkSharing'
import styles from './SecondCheck.module.css'

type CopyButtonProps = { readonly text: string; readonly children: string }

export function CopyButton({ text, children }: CopyButtonProps) {
  const { secondCheck } = usePageTexts()
  const { status, mutate } = useCopy(text)
  return (
    <div>
      <Button variant="secondary" fullWidth onClick={() => mutate()}>
        <Copy aria-hidden="true" />
        {children}
      </Button>
      <output className={styles.answer}>
        {status === 'success' && secondCheck.copied}
        {status === 'error' && secondCheck.notCopied}
      </output>
    </div>
  )
}
