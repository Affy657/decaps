import { ChevronLeft, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { photoOf } from '@/features/beers/beerPhotos'
import { Badge } from '@/shared/components/Badge/Badge'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { QrCode } from '@/shared/components/QrCode/QrCode'
import { CountingNumber } from '@/shared/components/CountingNumber/CountingNumber'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { initialOf } from '@/shared/domain/member'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FeedbackSpecimens.module.css'
import { InfoSheet } from '@/shared/components/WithInfo/InfoSheet'
import { Row, Specimen } from './Specimen'

const BADGE_COLORS = ['black', 'blonde', 'amber', 'red', 'brown', 'green'] as const
const TIERS = ['copper', 'silver', 'gold', 'ruby', 'emerald', 'brewer'] as const
const SAMPLE_PHOTO = photoOf({ name: 'Postiche', format: 'can50' }) ?? null
const SAMPLE_LINKS = [
  'https://decaps.web.app/Lucas',
  'https://decaps.web.app/Lucas?invitation=an-invented-code-as-long-as-a-real-one',
]
const SAMPLE_RATIOS = [0, 0.55, 1]

function PageHeaderSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="PageHeader">
      <div className={styles.screenTop}>
        <PageHeader title={design.sampleMember}>
          <IconButton
            icon={SlidersHorizontal}
            ariaLabel={texts.collection.arrange}
            variant="highlighted"
          />
        </PageHeader>
      </div>
      <div className={styles.screenTop}>
        <PageHeader title={texts.collection.beers(19)} detail={texts.collection.formats(28)} />
      </div>
      <div className={styles.screenTop}>
        <PageHeader
          title={design.longBeer}
          start={
            <IconButton icon={ChevronLeft} ariaLabel={texts.common.back} variant="highlighted" />
          }
        />
      </div>
    </Specimen>
  )
}

function SheetSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <Specimen name="Sheet">
      <Button fullWidth variant="secondary" onClick={() => setOpen(true)}>
        {design.sheetOpen}
      </Button>
      <Sheet
        open={open}
        title={design.sheetTitle}
        closeLabel={texts.common.close}
        onClose={close}
        footer={
          <Button fullWidth onClick={close}>
            {design.primary}
          </Button>
        }
      >
        <p>{design.longText}</p>
      </Sheet>
    </Specimen>
  )
}

function InfoSheetSpecimen() {
  const { design } = usePageTexts()
  const [open, setOpen] = useState(false)
  return (
    <Specimen name="InfoSheet">
      <Button fullWidth variant="secondary" onClick={() => setOpen(true)}>
        {design.sampleMember}
      </Button>
      <InfoSheet open={open} title={design.sampleMember} onClose={() => setOpen(false)}>
        <p>{design.longText}</p>
        <h3>{design.secondary}</h3>
        <p>{design.emptyText}</p>
      </InfoSheet>
    </Specimen>
  )
}

function MessageScreenSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="MessageScreen">
      <MessageScreen
        title={design.emptyTitle}
        description={design.emptyText}
        picture={<Cap>{texts.common.appName}</Cap>}
      >
        <Button fullWidth>{design.primary}</Button>
        <Button fullWidth variant="secondary">
          {design.secondary}
        </Button>
      </MessageScreen>
      <MessageScreen
        tone="error"
        title={design.longLabel}
        description={design.longText}
        picture={<Cap tone="red">{texts.common.appName}</Cap>}
      />
    </Specimen>
  )
}

function MissingFrameSpecimen() {
  const { design } = usePageTexts()
  return (
    <Specimen name="MissingFrame">
      <MessageScreen title={design.emptyTitle} picture={<MissingFrame />} />
    </Specimen>
  )
}

function GhostSpecimens() {
  return (
    <>
      <Specimen name="Ghosts">
        <Card>
          <Ghosts>
            <GhostLine length="short" />
            <GhostLine length="full" />
            <GhostButton />
          </Ghosts>
        </Card>
      </Specimen>
      <Specimen name="GhostLine">
        <GhostLine length="full" />
        <GhostLine length="long" />
        <GhostLine />
        <GhostLine length="short" />
      </Specimen>
      <Specimen name="GhostBadge">
        <GhostBadge />
      </Specimen>
      <Specimen name="GhostButton">
        <GhostButton />
        <Row>
          <GhostButton shape="round" />
          <GhostButton shape="chip" />
        </Row>
      </Specimen>
    </>
  )
}

export function FeedbackSpecimens() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <>
      <Specimen name="Card">
        <Card>
          <p className={styles.cardTitle}>{design.sampleBeer}</p>
          <p className={styles.cardText}>{design.sampleStyle}</p>
        </Card>
        <Card>
          <p className={styles.cardTitle}>{design.longBeer}</p>
          <p className={styles.cardText}>{design.longText}</p>
        </Card>
      </Specimen>
      <Specimen name="Badge">
        <Row>
          {BADGE_COLORS.map((color) => (
            <Badge key={color} color={color}>
              {initialOf(design.sampleMember)}
            </Badge>
          ))}
          <Badge color="amber" />
        </Row>
      </Specimen>
      <Specimen name="MemberBadge">
        <Row>
          <MemberBadge
            member={{ username: design.sampleMember, badgeColor: 'green', photo: null }}
          />
          <MemberBadge
            member={{
              username: design.sampleMember,
              badgeColor: 'green',
              photo: SAMPLE_PHOTO,
            }}
          />
        </Row>
        <Row>
          {TIERS.map((tier, place) => (
            <MemberBadge
              key={tier}
              member={{
                username: design.sampleMember,
                badgeColor: BADGE_COLORS[place] ?? 'green',
                tier,
                photo: null,
              }}
            />
          ))}
          <MemberBadge
            member={{
              username: design.sampleMember,
              badgeColor: 'green',
              tier: 'brewer',
              photo: SAMPLE_PHOTO,
            }}
          />
        </Row>
      </Specimen>
      <Specimen name="CountingNumber">
        <p>
          <CountingNumber from={0} to={47} write={texts.collection.beers} />
        </p>
        <p>
          <CountingNumber from={1185} to={12_110} write={texts.myLevel.experience} />
        </p>
      </Specimen>
      <Specimen name="RisingNumber">
        <RisingNumber name="beers" value={47} write={texts.collection.beers} />
      </Specimen>
      <Specimen name="ProgressBar">
        {SAMPLE_RATIOS.map((ratio) => (
          <ProgressBar key={ratio} ratio={ratio} ariaLabel={texts.newBeer.level(1)} />
        ))}
      </Specimen>
      <Specimen name="QrCode">
        {SAMPLE_LINKS.map((link) => (
          <QrCode key={link} value={link} ariaLabel={texts.profileLink.code} />
        ))}
      </Specimen>
      <Specimen name="Spinner">
        <Row>
          <Spinner ariaLabel={texts.common.loading} />
          <Spinner size="lg" ariaLabel={texts.common.loading} />
        </Row>
      </Specimen>
      <GhostSpecimens />
      <PageHeaderSpecimen />
      <SheetSpecimen />
      <InfoSheetSpecimen />
      <MessageScreenSpecimen />
      <MissingFrameSpecimen />
    </>
  )
}
