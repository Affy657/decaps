import { clsx } from 'clsx'
import { Link } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath } from '@/shared/paths'
import textStyles from '@/styles/text.module.css'
import styles from './BreweryTile.module.css'
import { Coaster } from './Coaster'
import type { FoundBrewery } from './foundBreweries'

export function BreweryTile({ brewery }: { readonly brewery: FoundBrewery }) {
  const { collection, map } = useTexts()
  const { id, name, logo, mine } = brewery
  const state = mine.length > 0 ? collection.beers(mine.length) : map.toFind
  return (
    <Link className={styles.brewery} to={breweryPath(id)} aria-label={`${name}, ${state}`}>
      <Coaster name={name} logo={logo} count={mine.length} />
      <span className={clsx(textStyles.clamped, styles.name)}>{name}</span>
    </Link>
  )
}
