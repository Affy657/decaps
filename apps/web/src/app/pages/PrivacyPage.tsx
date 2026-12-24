import { Lock } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import { ContactLink } from './ContactLink'
import { PUBLISHER } from './publisher'
import styles from './TextLink.module.css'
import { TextPage, TextSection } from './TextPage'

const COMPLAINTS = 'https://www.cnil.fr/fr/plaintes'

export function PrivacyPage() {
  const { about, privacy } = useTexts()
  return (
    <TextPage title={about.privacy} icon={Lock}>
      <p>{privacy.summary}</p>
      <TextSection title={privacy.owner.title} paragraphs={[privacy.owner.text(PUBLISHER.name)]}>
        <ContactLink />
      </TextSection>
      {privacy.sections.map((section) => (
        <TextSection key={section.title} {...section} />
      ))}
      <TextSection title={privacy.rights.title} paragraphs={privacy.rights.paragraphs}>
        <a className={styles.link} href={COMPLAINTS}>
          {privacy.rights.complaint}
        </a>
      </TextSection>
    </TextPage>
  )
}
