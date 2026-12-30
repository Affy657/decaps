import { useMutation } from '@tanstack/react-query'
import { Beer, CircleUserRound, Download, Star, Zap } from 'lucide-react'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { OwnedBeer } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { isUnknownTaste, toTaste } from '@/shared/domain/taste'
import { vibrate } from '@/shared/feedback/vibrations'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { saveFile } from '@/shared/saveFile'
import { useGoBack } from '@/shared/useGoBack'
import { toWorkbook, WORKBOOK_TYPE } from '@/shared/workbook'
import { IconRow, IconRows } from './IconRows'
import { memberSheets } from './memberSheets'
import styles from './MyDataPage.module.css'
import { useMyData, type MemberData } from './useMyData'

const twoDigits = (number: number) => String(number).padStart(2, '0')

const fileNameOn = (day: Date) =>
  `decaps-${day.getFullYear()}-${twoDigits(day.getMonth() + 1)}-${twoDigits(day.getDate())}.xlsx`

const hasOpinion = ({ rating, liked, taste }: OwnedBeer) =>
  rating !== null || liked || !isUnknownTaste(toTaste(taste))

function MyData({ data }: { readonly data: MemberData }) {
  const texts = useTexts()
  const { myData } = usePageTexts()
  const { profile, collection, extras } = data

  const saving = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const now = new Date()
      const workbook = toWorkbook(memberSheets(data, now, { shared: texts, page: myData }))
      return saveFile(new File([workbook], fileNameOn(now), { type: WORKBOOK_TYPE }))
    },
    onSuccess: (isSaved) => {
      if (isSaved) vibrate('success')
    },
  })

  return (
    <IconRows
      ariaLabel={myData.contents}
      button={
        <Button fullWidth loading={saving.isPending} onClick={() => saving.mutate()}>
          <Download className={styles.icon} aria-hidden="true" />
          {myData.download}
        </Button>
      }
    >
      <IconRow icon={CircleUserRound} name={myData.profile}>
        {profile.username}
      </IconRow>
      <IconRow icon={Beer} name={myData.collection}>
        {texts.collection.beers(collection.beers.length)}
      </IconRow>
      <IconRow icon={Star} name={myData.opinions}>
        {texts.collection.beers(collection.beers.filter(hasOpinion).length)}
      </IconRow>
      {extras.length > 0 && (
        <IconRow icon={Zap} name={myData.extras}>
          {texts.extras.count(extras.length)}
        </IconRow>
      )}
    </IconRows>
  )
}

function GhostMyData() {
  const { myData } = usePageTexts()
  const rows = [
    { icon: CircleUserRound, name: myData.profile },
    { icon: Beer, name: myData.collection },
    { icon: Star, name: myData.opinions },
  ]
  return (
    <Ghosts>
      <IconRows ariaLabel={myData.contents} button={<GhostButton />}>
        {rows.map((row) => (
          <IconRow key={row.name} {...row}>
            <GhostLine length="short" />
          </IconRow>
        ))}
      </IconRows>
    </Ghosts>
  )
}

export function MyDataPage() {
  const { myData } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  return (
    <Screen title={myData.title} info={{ title: myData.title, text: myData.info }} onBack={goBack}>
      <Loaded query={useMyData()} loading={<GhostMyData />}>
        {(data) => <MyData data={data} />}
      </Loaded>
    </Screen>
  )
}
