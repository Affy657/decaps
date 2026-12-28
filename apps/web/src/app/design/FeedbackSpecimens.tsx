import { ChevronLeft, Funnel } from 'lucide-react'
import { useState } from 'react'
import { photoOf } from '@/features/beers/beerPhotos'
import { Badge } from '@/shared/components/Badge/Badge'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { QrCode } from '@/shared/components/QrCode/QrCode'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { initialOf } from '@/shared/domain/member'
import styles from './FeedbackSpecimens.module.css'
import { Row, Specimen } from './Specimen'
import { useDesignTexts } from './useDesignTexts'

const BADGE_COLORS = ['black', 'blonde', 'amber', 'red', 'brown', 'green'] as const
const TIERS = ['copper', 'silver', 'gold', 'ruby', 'emerald', 'brewer'] as const
const SAMPLE_PHOTO = photoOf({ name: 'Postiche', format: 'can50' }) ?? null
const SAMPLE_LINKS = [
  'https://decaps.web.app/Lucas',
  'https://decaps.web.app/Lucas?invitation=an-invented-code-as-long-as-a-real-one',
]
const SAMPLE_RATIOS = [0, 0.55, 1]

function PageHeaderSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="PageHeader">
      <div className={styles.screenTop}>
        <PageHeader title={texts.design.sampleMember}>
          <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="highlighted" />
        </PageHeader>
      </div>
      <div className={styles.screenTop}>
        <PageHeader title={texts.collection.beers(19)} detail={texts.collection.formats(28)} />
      </div>
      <div className={styles.screenTop}>
        <PageHeader
          title={texts.design.longBeer}
          start={
            <IconButton icon={ChevronLeft} ariaLabel={texts.common.back} variant="highlighted" />
          }
        />
      </div>
    </Specimen>
  )
}

function SheetSpecimen() {
  const texts = useDesignTexts()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <Specimen name="Sheet">
      <Button fullWidth variant="secondary" onClick={() => setOpen(true)}>
        {texts.design.sheetOpen}
      </Button>
      <Sheet
        open={open}
        title={texts.design.sheetTitle}
        closeLabel={texts.common.close}
        onClose={close}
        footer={
          <Button fullWidth onClick={close}>
            {texts.design.primary}
          </Button>
        }
      >
        <p>{texts.design.longText}</p>
      </Sheet>
    </Specimen>
  )
}

function MessageScreenSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="MessageScreen">
      <MessageScreen
        title={texts.design.emptyTitle}
        description={texts.design.emptyText}
        picture={<Cap>{texts.common.appName}</Cap>}
      >
        <Button fullWidth>{texts.design.primary}</Button>
        <Button fullWidth variant="secondary">
          {texts.design.secondary}
        </Button>
      </MessageScreen>
      <MessageScreen
        tone="error"
        title={texts.design.longLabel}
        description={texts.design.longText}
        picture={<Cap tone="red">{texts.common.appName}</Cap>}
      />
    </Specimen>
  )
}

function MissingFrameSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="MissingFrame">
      <MessageScreen title={texts.design.emptyTitle} picture={<MissingFrame />} />
    </Specimen>
  )
}

export function FeedbackSpecimens() {
  const texts = useDesignTexts()
  return (
    <>
      <Specimen name="Card">
        <Card>
          <p className={styles.cardTitle}>{texts.design.sampleBeer}</p>
          <p className={styles.cardText}>{texts.design.sampleStyle}</p>
        </Card>
        <Card>
          <p className={styles.cardTitle}>{texts.design.longBeer}</p>
          <p className={styles.cardText}>{texts.design.longText}</p>
        </Card>
      </Specimen>
      <Specimen name="Badge">
        <Row>
          {BADGE_COLORS.map((color) => (
            <Badge key={color} color={color}>
              {initialOf(texts.design.sampleMember)}
            </Badge>
          ))}
          <Badge color="amber" />
        </Row>
      </Specimen>
      <Specimen name="MemberBadge">
        <Row>
          <MemberBadge
            member={{ username: texts.design.sampleMember, badgeColor: 'green', photo: null }}
          />
          <MemberBadge
            member={{
              username: texts.design.sampleMember,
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
                username: texts.design.sampleMember,
                badgeColor: BADGE_COLORS[place] ?? 'green',
                tier,
                photo: null,
              }}
            />
          ))}
          <MemberBadge
            member={{
              username: texts.design.sampleMember,
              badgeColor: 'green',
              tier: 'brewer',
              photo: SAMPLE_PHOTO,
            }}
          />
        </Row>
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
      <PageHeaderSpecimen />
      <SheetSpecimen />
      <MessageScreenSpecimen />
      <MissingFrameSpecimen />
    </>
  )
}
