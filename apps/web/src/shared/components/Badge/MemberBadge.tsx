import type { BadgeColor, Tier } from '../../api/client'
import { initialOf } from '../../domain/member'
import { Badge } from './Badge'

type MemberBadgeProps = {
  readonly member: {
    readonly username: string
    readonly badgeColor: BadgeColor
    readonly tier?: Tier | null
    readonly photo: string | null
  }
}

export function MemberBadge({ member }: MemberBadgeProps) {
  return (
    <Badge color={member.badgeColor} tier={member.tier} photo={member.photo}>
      {initialOf(member.username)}
    </Badge>
  )
}
