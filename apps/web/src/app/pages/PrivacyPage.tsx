import { Lock } from 'lucide-react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { ContactLink } from './ContactLink'
import { PUBLISHER } from './publisher'
import { TextPage, TextSection } from './TextPage'

const COMPLAINTS = 'https://www.cnil.fr/fr/plaintes'

export function PrivacyPage() {
  const { about } = useTexts()
  const { privacy } = usePageTexts()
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
        <ButtonLink variant="ghost" to={COMPLAINTS}>
          {privacy.rights.complaint}
        </ButtonLink>
      </TextSection>
    </TextPage>
  )
}
