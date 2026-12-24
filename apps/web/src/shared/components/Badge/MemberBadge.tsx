import type { BadgeColor } from '../../api/client'
import { initialOf } from '../../domain/member'
import { Badge } from './Badge'

type MemberBadgeProps = {
  readonly member: {
    readonly username: string
    readonly badgeColor: BadgeColor
    readonly photo: string | null
  }
}

export function MemberBadge({ member }: MemberBadgeProps) {
  return (
    <Badge color={member.badgeColor} photo={member.photo}>
      {initialOf(member.username)}
    </Badge>
  )
}
