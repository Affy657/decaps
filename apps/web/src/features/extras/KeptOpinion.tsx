import { useState } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import type { CollectedExtra, ExtraOpinion } from './collectedExtra'
import { ExtraOpinionCard } from './ExtraOpinionCard'
import styles from './KeptOpinion.module.css'
import { useKeepExtra } from './useExtras'

export function KeptOpinion({ owned }: { readonly owned: CollectedExtra }) {
  const { extras } = useTexts()
  const keep = useKeepExtra()
  const [opinion, setOpinion] = useState<ExtraOpinion>({ rating: owned.rating, liked: owned.liked })
  const change = (changed: ExtraOpinion) => {
    setOpinion(changed)
    keep.mutate({ id: owned.extra.id, ...changed })
  }
  return (
    <>
      <ExtraOpinionCard opinion={opinion} onChange={change} />
      {keep.isError && (
        <p className={styles.problem} role="alert">
          {extras.unsaved}
        </p>
      )}
    </>
  )
}
