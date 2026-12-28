import { Info } from 'lucide-react'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { ContactLink } from './ContactLink'
import { HOST, PUBLISHER } from './publisher'
import { TextPage, TextSection } from './TextPage'

export function LegalNoticePage() {
  const { about } = useTexts()
  const { legalNotice } = usePageTexts()
  return (
    <TextPage title={about.legalNotice} icon={Info}>
      <TextSection
        title={legalNotice.publisher}
        paragraphs={[legalNotice.publisherText(PUBLISHER.name)]}
      >
        <ContactLink />
      </TextSection>
      <TextSection title={legalNotice.host} paragraphs={HOST} />
      {legalNotice.sections.map((section) => (
        <TextSection key={section.title} {...section} />
      ))}
    </TextPage>
  )
}
