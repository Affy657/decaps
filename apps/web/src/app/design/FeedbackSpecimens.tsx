import { useState } from 'react'
import { Avatar } from '@/shared/components/Avatar/Avatar'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FeedbackSpecimens.module.css'
import { Row, Specimen } from './Specimen'

const SAMPLE_AVATAR_COLOR = '#de8a2e'
const SAMPLE_RATIOS = [0, 0.55, 1]

function SheetSpecimen() {
  const texts = useTexts()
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
  const texts = useTexts()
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

export function FeedbackSpecimens() {
  const texts = useTexts()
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
      <Specimen name="Avatar">
        <Row>
          <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} size="sm" />
          <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} />
          <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} size="lg" />
        </Row>
      </Specimen>
      <Specimen name="ProgressBar">
        {SAMPLE_RATIOS.map((ratio) => (
          <ProgressBar key={ratio} ratio={ratio} ariaLabel={texts.newBeer.level(1)} />
        ))}
      </Specimen>
      <Specimen name="Spinner">
        <Row>
          <Spinner ariaLabel={texts.common.loading} />
          <Spinner size="lg" ariaLabel={texts.common.loading} />
        </Row>
      </Specimen>
      <SheetSpecimen />
      <MessageScreenSpecimen />
    </>
  )
}
