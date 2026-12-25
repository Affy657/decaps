import { ChevronRight, Hop } from 'lucide-react'
import { useState } from 'react'
import { FLAVOR_ICONS } from '@/features/beers/flavorIcons'
import { Button } from '@/shared/components/Button/Button'
import { LevelScale } from '@/shared/components/LevelScale/LevelScale'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { FLAVORS, isSameTaste, isUnknownTaste, type Taste } from '@/shared/domain/taste'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './TasteNote.module.css'

type TasteNoteProps = {
  readonly taste: Taste
  readonly onDescribe: (taste: Taste) => void
}

export function TasteNote({ taste, onDescribe }: TasteNoteProps) {
  const texts = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState(taste)
  const open = () => {
    setDraft(taste)
    setIsOpen(true)
  }
  const confirm = () => {
    setIsOpen(false)
    if (!isSameTaste(draft, taste)) onDescribe(draft)
  }
  return (
    <>
      <button type="button" className={styles.open} onClick={open}>
        <Hop className={styles.icon} aria-hidden="true" />
        {isUnknownTaste(taste) ? texts.taste.note : texts.taste.noted}
        <ChevronRight className={styles.chevron} aria-hidden="true" />
      </button>
      <Sheet
        open={isOpen}
        title={texts.taste.title}
        info={{ ariaLabel: texts.common.about(texts.taste.title), text: texts.taste.hint }}
        closeLabel={texts.common.close}
        onClose={() => setIsOpen(false)}
        footer={
          <Button fullWidth onClick={confirm}>
            {texts.taste.confirm}
          </Button>
        }
      >
        <div className={styles.scales}>
          {FLAVORS.map((flavor) => (
            <LevelScale
              key={flavor}
              icon={FLAVOR_ICONS[flavor]}
              name={texts.taste.flavors[flavor]}
              value={draft[flavor]}
              formatLevel={texts.taste.level}
              onChange={(level) => setDraft({ ...draft, [flavor]: level })}
            />
          ))}
        </div>
      </Sheet>
    </>
  )
}
