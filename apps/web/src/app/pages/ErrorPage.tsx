import { Button } from '@/shared/components/Button/Button'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { useTexts } from '@/shared/i18n/useTexts'

export function ErrorPage() {
  const texts = useTexts()
  return (
    <main>
      <StateMessage
        tone="error"
        title={texts.errorPage.title}
        description={texts.errorPage.description}
        action={<Button onClick={() => window.location.reload()}>{texts.errorPage.reload}</Button>}
      />
    </main>
  )
}
