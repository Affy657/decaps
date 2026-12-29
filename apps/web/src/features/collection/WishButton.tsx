import { Bookmark, BookmarkCheck } from 'lucide-react'
import type { CatalogBeer } from '@/shared/api/client'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { useToggleWish } from './useWishes'
import styles from './WishButton.module.css'

export function WishButton({ beer }: { readonly beer: CatalogBeer }) {
  const texts = useTexts()
  const toggling = useToggleWish(beer)
  const { isWished } = beer
  const problem = problemText(toggling.error, texts)
  const Icon = isWished ? BookmarkCheck : Bookmark
  return (
    <div className={styles.wish}>
      <Button
        fullWidth
        variant={isWished ? 'secondary' : 'primary'}
        loading={toggling.isPending}
        onClick={() => toggling.mutate()}
      >
        <Icon className={styles.icon} aria-hidden="true" />
        {isWished ? texts.wishes.wished : texts.wishes.wish}
      </Button>
      {problem !== undefined && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
    </div>
  )
}
