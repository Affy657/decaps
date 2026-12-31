import { ChevronLeft } from 'lucide-react'
import type { ReactNode, SubmitEvent } from 'react'
import type { BadgeColor, Tier } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { foamAtTop } from '@/shared/topOfScreen'
import layoutStyles from '@/styles/layout.module.css'
import styles from './ProfileFormScreen.module.css'

type ProfileFormScreenProps = {
  readonly title: string
  readonly username: string
  readonly badgeColor: BadgeColor
  readonly tier?: Tier | null | undefined
  readonly photo?: string | null
  readonly photoSetting?: ReactNode
  readonly onBack: () => void
  readonly onSubmit: () => void
  readonly children: ReactNode
}

export function ProfileFormScreen({
  title,
  username,
  badgeColor,
  tier,
  photo = null,
  photoSetting,
  onBack,
  onSubmit,
  children,
}: ProfileFormScreenProps) {
  const texts = useTexts()
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    onSubmit()
  }
  return (
    <main className={layoutStyles.pageOnFoam}>
      <PageHeader
        title={title}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={texts.common.back}
            variant="highlighted"
            onClick={onBack}
          />
        }
      />
      <div className={styles.badge}>
        <Bubbles />
        <div className={styles.picture}>
          <Badge color={badgeColor} tier={tier} photo={photo}>
            {username.trim() !== '' && initialOf(username)}
          </Badge>
          {photoSetting}
        </div>
      </div>
      <div ref={foamAtTop} className={layoutStyles.foamToBottom} data-surface="light">
        <FoamEdge />
        <form className={styles.form} noValidate onSubmit={submit}>
          {children}
        </form>
      </div>
    </main>
  )
}
