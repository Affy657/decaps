import { CapPicture, FormatsPicture, StarPicture } from '@/features/profile/FigurePictures'
import { FiguresCard } from '@/features/profile/FiguresCard'
import { FigureTile } from '@/features/profile/FigureTile'
import type { MemberProfile } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberCollectionPath } from '@/shared/paths'

export function MemberFigures({ member }: { readonly member: MemberProfile }) {
  const { beer, common, profile } = useTexts()
  const { username, beerCount, formatCount, averageRating, level } = member
  if (beerCount === 0) return null
  return (
    <FiguresCard>
      <li>
        <FigureTile
          to={memberCollectionPath(username)}
          value={common.number(beerCount)}
          noun={profile.figures.beers(beerCount)}
          picture={<CapPicture />}
        />
      </li>
      <li>
        <FigureTile
          value={common.number(formatCount)}
          noun={profile.figures.formats(formatCount)}
          picture={<FormatsPicture />}
        />
      </li>
      {averageRating !== null && (
        <li>
          <FigureTile
            value={beer.ratingNumber(averageRating)}
            noun={profile.figures.average}
            picture={<StarPicture />}
          />
        </li>
      )}
      <li>
        <FigureTile
          value={common.number(level)}
          noun={profile.figures.level}
          picture={<CapPicture>{level}</CapPicture>}
        />
      </li>
    </FiguresCard>
  )
}
