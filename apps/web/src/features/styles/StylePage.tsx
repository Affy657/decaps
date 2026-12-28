import { useParams } from 'react-router'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import { capitalized } from '@/shared/capitalized'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { isBeerStyle, type BeerStyle } from '@/shared/domain/beer'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { GuideSection } from './GuideSection'
import { MyBeersOfStyle } from './MyBeersOfStyle'
import { OtherStyles } from './OtherStyles'

function StyleGuide({ style }: { readonly style: BeerStyle }) {
  const { beer, common } = useTexts()
  const { styleGuide } = usePageTexts()
  const { what, origin } = styleGuide.styles[style]
  const goBack = useGoBack(PATHS.collection)
  const collection = useCollectionQuery()
  return (
    <Screen title={capitalized(beer.styles[style])} titleRef={focusOnMount} onBack={goBack}>
      <FoamPanel>
        <GuideSection title={styleGuide.what}>
          <Card>
            <p>{what}</p>
          </Card>
        </GuideSection>
        <GuideSection title={styleGuide.origin}>
          <Card>
            <p>{origin}</p>
          </Card>
        </GuideSection>
        <Loaded query={collection} loading={<Spinner size="lg" ariaLabel={common.loading} />}>
          {({ beers }) => <MyBeersOfStyle style={style} beers={beers} />}
        </Loaded>
        <OtherStyles shown={style} />
      </FoamPanel>
    </Screen>
  )
}

export function StylePage() {
  const { style = '' } = useParams()
  return isBeerStyle(style) && <StyleGuide key={style} style={style} />
}
