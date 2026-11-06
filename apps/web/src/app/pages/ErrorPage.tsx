import { Button } from '@/shared/components/Button/Button'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { fr } from '@/shared/i18n/fr'

export function ErrorPage() {
  return (
    <main>
      <StateMessage
        tone="error"
        title={fr.errorPage.title}
        description={fr.errorPage.description}
        action={<Button onClick={() => window.location.reload()}>{fr.errorPage.reload}</Button>}
      />
    </main>
  )
}
