import { ArrowRightLeft } from 'lucide-react'
import { useId, useState } from 'react'
import { Problem } from '@/features/account/Problem'
import type { EntryCode, WholeEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { BEER_FORMATS } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import { movedCodePath } from './adminPaths'
import { ConfirmedAction } from './ConfirmedAction'
import codeStyles from './EntryCodes.module.css'
import { ReplaceCode } from './ReplaceCode'
import { SelectField } from './SelectField'
import { shownCode } from './shownCode'
import { useCorrectCode, useDetachCode, type ChosenBeer, type CodeUse } from './useAdmin'
import { useFormatName } from './useFormatName'
import { useAdminTexts } from './useAdminTexts'

const CODE_USES = [...BEER_FORMATS, 'pack'] as const

type CodeProps = {
  readonly beer: ChosenBeer
  readonly code: EntryCode
}

function Code({ beer, code }: CodeProps) {
  const { identify } = useTexts()
  const admin = useAdminTexts()
  const formatName = useFormatName()
  const titleId = useId()
  const known: CodeUse = code.isPack ? 'pack' : code.format
  const [use, setUse] = useState(known)
  const correction = useCorrectCode(beer.id, code.gtin)
  const detaching = useDetachCode(code.gtin)
  return (
    <li aria-labelledby={titleId}>
      <Card>
        <div className={styles.details}>
          <h3 id={titleId}>{identify.code(shownCode(code.gtin))}</h3>
          <SelectField
            label={admin.format}
            choices={CODE_USES}
            value={use}
            nameOf={(choice) => (choice === 'pack' ? admin.pack : formatName(choice))}
            onChange={setUse}
          />
          <Problem error={correction.error} />
          {use !== known && (
            <Button
              variant="secondary"
              fullWidth
              loading={correction.isPending}
              onClick={() => correction.mutate(use)}
            >
              {admin.saveCode}
            </Button>
          )}
          <ReplaceCode misread={code.gtin} />
          <ButtonLink to={movedCodePath(code.gtin, beer)} variant="ghost">
            <ArrowRightLeft className={styles.icon} aria-hidden="true" />
            {admin.moveCode}
          </ButtonLink>
          <ConfirmedAction
            texts={admin.detachCode}
            change={detaching}
            variant="ghostDanger"
            onConfirm={() => detaching.mutate()}
          />
        </div>
      </Card>
    </li>
  )
}

export function EntryCodes({ entry }: { readonly entry: WholeEntry }) {
  const admin = useAdminTexts()
  return (
    <section className={styles.details}>
      <h2 className={styles.heading}>{admin.codes}</h2>
      {entry.codes.length === 0 ? (
        <p className={styles.text}>{admin.noCode}</p>
      ) : (
        <ul className={codeStyles.codes}>
          {entry.codes.map((code) => (
            <Code key={code.gtin} beer={entry} code={code} />
          ))}
        </ul>
      )}
    </section>
  )
}
