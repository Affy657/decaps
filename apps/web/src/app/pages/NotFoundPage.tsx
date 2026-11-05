import { Link } from 'react-router'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { fr } from '@/shared/i18n/fr'

export function NotFoundPage() {
  return (
    <main>
      <StateMessage title={fr.notFound.title} action={<Link to="/">{fr.notFound.action}</Link>} />
    </main>
  )
}
