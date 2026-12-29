import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { readTypedCode } from '@/shared/domain/typedCode'
import styles from './AdminPages.module.css'
import { CodeField, type CodeProblem } from './CodeField'
import { ConfirmedAction } from './ConfirmedAction'
import { useReplaceCode } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

export function ReplaceCode({ misread }: { readonly misread: string }) {
  const admin = useAdminTexts()
  const replacement = useReplaceCode(misread)
  const [digits, setDigits] = useState('')
  const [problem, setProblem] = useState<CodeProblem | null>(null)

  const type = (typed: string) => {
    setDigits(typed)
    setProblem(null)
    replacement.reset()
  }
  const { error, isPending } = replacement
  const replace = () => {
    const right = readTypedCode(digits)
    if ('problem' in right) setProblem(right.problem)
    else if (right.gtin === misread) setProblem('sameCode')
    else replacement.mutate(right.gtin)
  }

  return (
    <ConfirmedAction
      texts={admin.replaceCode}
      change={{ error, isPending, reset: () => type('') }}
      variant="ghost"
      icon={<Pencil className={styles.icon} aria-hidden="true" />}
      onConfirm={replace}
    >
      <CodeField label={admin.rightCode} digits={digits} problem={problem} onChange={type} />
    </ConfirmedAction>
  )
}
