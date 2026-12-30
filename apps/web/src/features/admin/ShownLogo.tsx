import { Trash2 } from 'lucide-react'
import { Coaster } from '@/features/breweries/Coaster'
import type { BreweryEntry } from '@/shared/api/client'
import { ConfirmedAction } from './ConfirmedAction'
import styles from './ShownLogo.module.css'
import { useRemoveBreweryLogo } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type ShownLogoProps = { readonly brewery: BreweryEntry }

export function ShownLogo({ brewery: { id, name, logo } }: ShownLogoProps) {
  const admin = useAdminTexts()
  const removal = useRemoveBreweryLogo(id)
  if (logo === null) return null
  return (
    <div className={styles.shown}>
      <div className={styles.coaster}>
        <Coaster name={name} logo={logo} />
      </div>
      <ConfirmedAction
        texts={admin.removeLogo}
        change={removal}
        variant="ghostDanger"
        icon={<Trash2 className={styles.icon} aria-hidden="true" />}
        onConfirm={() => removal.mutate(undefined)}
      />
    </div>
  )
}
