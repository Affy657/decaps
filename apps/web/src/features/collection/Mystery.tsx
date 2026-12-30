import { Camera, Droplet, Hop, Percent } from 'lucide-react'
import { useId } from 'react'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Mystery.module.css'

export function Mystery() {
  const id = useId()
  const { beer, beerPage, suggestChange } = useTexts()
  const { color, style, alcoholByVolume } = suggestChange.fields
  const unknown = [
    { name: beerPage.photo, Icon: Camera },
    { name: color, Icon: Droplet },
    { name: style, Icon: Hop },
    { name: alcoholByVolume, Icon: Percent },
  ]
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.title}>
        {beerPage.mystery}
      </h2>
      <Card>
        <ul className={styles.facts}>
          {unknown.map(({ name, Icon }) => (
            <li key={name} className={styles.fact}>
              <Icon className={styles.icon} aria-hidden="true" />
              {name}
              <span className={styles.mark}>{beer.unknown}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}
