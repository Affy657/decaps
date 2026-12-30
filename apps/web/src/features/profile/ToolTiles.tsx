import { clsx } from 'clsx'
import { BookOpen, Coins, Gauge, LifeBuoy, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS, unwellFriendPath } from '@/shared/paths'
import { FiguresCard } from './FiguresCard'
import styles from './ToolTiles.module.css'

type ToolTileProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly name: string
  readonly isUrgent?: boolean
}

function ToolTile({ to, icon: Icon, name, isUrgent = false }: ToolTileProps) {
  return (
    <li>
      <Link className={styles.tile} to={to}>
        <span className={clsx(styles.disc, isUrgent && styles.urgent)}>
          <Icon className={styles.icon} aria-hidden="true" />
        </span>
        {name}
      </Link>
    </li>
  )
}

export function ToolTiles() {
  const { tools } = useTexts()
  return (
    <nav aria-label={tools.title}>
      <FiguresCard>
        <ToolTile to={PATHS.bloodAlcohol} icon={Gauge} name={tools.tiles.bloodAlcohol} />
        <ToolTile to={PATHS.unitPrice} icon={Coins} name={tools.tiles.unitPrice} />
        <ToolTile to={PATHS.alcoholFacts} icon={BookOpen} name={tools.facts} />
        <ToolTile to={unwellFriendPath} icon={LifeBuoy} name={tools.tiles.unwellFriend} isUrgent />
      </FiguresCard>
    </nav>
  )
}
