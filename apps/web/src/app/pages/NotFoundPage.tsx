import { Link } from 'react-router'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { useTexts } from '@/shared/i18n/useTexts'

export function NotFoundPage() {
  const texts = useTexts()
  return (
    <main>
      <StateMessage
        title={texts.notFound.title}
        action={<Link to="/">{texts.notFound.action}</Link>}
      />
    </main>
  )
}
