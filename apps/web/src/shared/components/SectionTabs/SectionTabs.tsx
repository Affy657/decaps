import { NavLink } from 'react-router'
import { vibrate } from '../../feedback/vibrations'
import styles from './SectionTabs.module.css'

type SectionTab = {
  readonly to: string
  readonly name: string
}

type SectionTabsProps = {
  readonly ariaLabel: string
  readonly tabs: readonly SectionTab[]
}

export function SectionTabs({ ariaLabel, tabs }: SectionTabsProps) {
  return (
    <nav className={styles.tabs} aria-label={ariaLabel}>
      {tabs.map(({ to, name }) => (
        <NavLink
          key={to}
          className={styles.tab ?? ''}
          to={to}
          end
          replace
          onClick={() => vibrate('tap')}
        >
          {name}
        </NavLink>
      ))}
    </nav>
  )
}
