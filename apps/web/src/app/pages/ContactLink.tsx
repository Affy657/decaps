import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { PUBLISHER } from './publisher'

export function ContactLink() {
  return (
    <ButtonLink variant="ghost" to={`mailto:${PUBLISHER.address}`}>
      {PUBLISHER.address}
    </ButtonLink>
  )
}
