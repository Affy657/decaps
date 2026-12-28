import { clsx } from 'clsx'
import { LayoutGrid, Newspaper, ScanBarcode, User, Users, type LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './BottomBar.module.css'

type TabProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly children: string
}

function Tab({ to, icon: Icon, children }: TabProps) {
  return (
    <NavLink to={to} className={({ isActive }) => clsx(styles.tab, isActive && styles.current)}>
      <span className={styles.mark}>
        <Icon className={styles.icon} aria-hidden="true" />
      </span>
      {children}
    </NavLink>
  )
}

export function BottomBar() {
  const { navigation } = useTexts()
  return (
    <nav className={styles.bar} aria-label={navigation.label}>
      <div className={styles.tabs}>
        <div className={styles.side}>
          <Tab to={PATHS.collection} icon={LayoutGrid}>
            {navigation.collection}
          </Tab>
          <Tab to={PATHS.activity} icon={Newspaper}>
            {navigation.activity}
          </Tab>
        </div>
        <Link to={PATHS.scan} className={styles.scan}>
          <Cap tone="accent">
            <ScanBarcode className={styles.scanIcon} aria-hidden="true" />
            <span className={styles.scanLabel}>{navigation.scan}</span>
          </Cap>
        </Link>
        <div className={styles.side}>
          <Tab to={PATHS.friends} icon={Users}>
            {navigation.friends}
          </Tab>
          <Tab to={PATHS.profile} icon={User}>
            {navigation.profile}
          </Tab>
        </div>
      </div>
    </nav>
  )
}
