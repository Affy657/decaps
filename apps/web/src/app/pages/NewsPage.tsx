import { CircleFadingArrowUp, Sparkles, Wrench } from 'lucide-react'
import { useId } from 'react'
import { Screen } from '@/features/friends/Screen'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { KINDS_OF_CHANGE, news, type KindOfChange, type Wording } from '@/shared/i18n/news'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { useGoBack } from '@/shared/useGoBack'
import styles from './NewsPage.module.css'

const ICONS = { added: Sparkles, changed: CircleFadingArrowUp, fixed: Wrench }

type ChangeListProps = { readonly kind: KindOfChange; readonly changes: readonly Wording[] }

function ChangeList({ kind, changes }: ChangeListProps) {
  const texts = useTexts()
  const Icon = ICONS[kind]
  return (
    <div className={styles.kind}>
      <h3 className={styles.kindName}>
        <Icon className={styles.icon} aria-hidden="true" />
        {texts.news.kinds[kind]}
      </h3>
      <ul className={styles.changes}>
        {changes.map((change) => (
          <li key={change.en}>{texts.news.wording(change)}</li>
        ))}
      </ul>
    </div>
  )
}

function VersionCard({ version }: { readonly version: (typeof news.versions)[number] }) {
  const texts = useTexts()
  const heading = useId()
  return (
    <section aria-labelledby={heading}>
      <Card className={styles.version}>
        <div className={styles.top}>
          <h2 id={heading} className={styles.name}>
            {texts.news.version(version.version)}
          </h2>
          <time dateTime={version.date}>
            {texts.news.day(new Date(`${version.date}T12:00:00`))}
          </time>
        </div>
        {KINDS_OF_CHANGE.filter((kind) => version[kind].length > 0).map((kind) => (
          <ChangeList key={kind} kind={kind} changes={version[kind]} />
        ))}
      </Card>
    </section>
  )
}

const LATEST_VERSIONS = 5

export function NewsPage() {
  const texts = useTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(news.versions, LATEST_VERSIONS)
  const goBack = useGoBack(PATHS.settings)
  return (
    <Screen title={texts.news.title} onBack={goBack}>
      <div className={styles.page}>
        <ul ref={listRef} className={styles.versions}>
          {shown.map((version) => (
            <li key={version.version} tabIndex={-1}>
              <VersionCard version={version} />
            </li>
          ))}
        </ul>
        {hiddenCount > 0 && (
          <Button variant="ghost" onClick={unfold}>
            {texts.common.more(hiddenCount)}
          </Button>
        )}
      </div>
    </Screen>
  )
}
