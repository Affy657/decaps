import { StyleLink } from '@/features/collection/StyleLink'
import { BEER_STYLES, type BeerStyle } from '@/shared/domain/beer'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { GuideSection } from './GuideSection'
import styles from './OtherStyles.module.css'

export function OtherStyles({ shown }: { readonly shown: BeerStyle }) {
  const { styleGuide } = usePageTexts()
  return (
    <GuideSection title={styleGuide.otherStyles}>
      <ul className={styles.others}>
        {BEER_STYLES.filter((style) => style !== shown).map((style) => (
          <li key={style}>
            <StyleLink style={style} />
          </li>
        ))}
      </ul>
    </GuideSection>
  )
}
