import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { FormatCount } from './collectionStatistics'
import styles from './MyFormats.module.css'
import { SectionHeading } from './SectionHeading'

const FORMATS_IN_VIEW = 4

type FormatsProps = {
  readonly title: string
  readonly formats: readonly FormatCount[]
}

function FormatList({ title, formats }: FormatsProps) {
  const { beer } = useTexts()
  return (
    <ul className={styles.formats} aria-label={title}>
      {formats.map(({ format, count }) => (
        <li key={format} className={styles.format}>
          <span className={styles.icon}>
            <FormatIcon format={format} />
          </span>
          <strong>{beer.volume(volumeOf(format))}</strong>{' '}
          <span className={styles.kind}>{beer.formatKinds[FORMAT_KINDS[format]]}</span>{' '}
          <span className={styles.count}>
            <Cap>{count}</Cap>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function MyFormats({ formats }: { readonly formats: readonly FormatCount[] }) {
  const { collection, common, profile } = useTexts()
  const [open, setOpen] = useState(false)
  const title = collection.formats(formats.reduce((total, { count }) => total + count, 0))
  return (
    <section>
      <SectionHeading title={title}>
        {formats.length > FORMATS_IN_VIEW && (
          <Button variant="ghost" onClick={() => setOpen(true)}>
            {profile.allFormats}
          </Button>
        )}
      </SectionHeading>
      <FormatList title={title} formats={formats.slice(0, FORMATS_IN_VIEW)} />
      <Sheet open={open} title={title} closeLabel={common.close} onClose={() => setOpen(false)}>
        <FormatList title={title} formats={formats} />
      </Sheet>
    </section>
  )
}
