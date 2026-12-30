import type { UseQueryResult } from '@tanstack/react-query'
import { KeyRound, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { knownPasskey } from '@/features/account/knownPasskey'
import { Problem } from '@/features/account/Problem'
import { useCanUsePasskeys } from '@/features/account/useCanUsePasskeys'
import { useCreatePasskey } from '@/features/account/useCreatePasskey'
import { StatusTag } from '@/features/admin/StatusTag'
import { Loaded } from '@/features/friends/Loaded'
import type { Passkey } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { deviceName, pastDay } from './deviceFacts'
import styles from './DevicesPage.module.css'
import { ExplainedSection } from './ExplainedSection'
import { GhostIconRow, IconRow, IconRows } from './IconRows'
import { useDeletePasskey } from './usePasskeys'

const MOST_PASSKEYS = 10

const nameOf = (passkey: Passkey, { devices, passkeys }: PageTexts) =>
  passkey.manager === null ? deviceName(passkey, devices) : passkeys.managers[passkey.manager]

type PasskeyRowProps = {
  readonly passkey: Passkey
  readonly now: Date
  readonly onDelete: () => void
}

function PasskeyRow({ passkey, now, onDelete }: PasskeyRowProps) {
  const texts = usePageTexts()
  const { credential, createdAt, lastUsedOn } = passkey
  const name = nameOf(passkey, texts)
  return (
    <IconRow
      icon={KeyRound}
      name={name}
      action={
        <IconButton
          icon={Trash2}
          ariaLabel={texts.passkeys.deleteOne(name)}
          variant="danger"
          onClick={onDelete}
        />
      }
    >
      {credential === knownPasskey() && (
        <span>
          <StatusTag tone="good">{texts.passkeys.here}</StatusTag>
        </span>
      )}
      <span>
        {lastUsedOn === null
          ? texts.passkeys.neverUsed
          : texts.passkeys.lastSignIn(pastDay(lastUsedOn, now), now)}
      </span>
      <span>{texts.passkeys.createdOn(new Date(createdAt))}</span>
    </IconRow>
  )
}

function NewPasskey({ count }: { readonly count: number }) {
  const { errors, passkeys } = useTexts()
  const canUse = useCanUsePasskeys()
  const creation = useCreatePasskey()
  if (count >= MOST_PASSKEYS) return <p>{errors.tooManyPasskeys}</p>
  if (!canUse) return null
  return (
    <div className={styles.choice}>
      <Problem error={creation.error} />
      <Button
        variant={count === 0 ? 'primary' : 'secondary'}
        fullWidth
        loading={creation.isPending}
        onClick={() => creation.mutate()}
      >
        {passkeys.create}
      </Button>
    </div>
  )
}

type PasskeyRowsProps = {
  readonly passkeys: readonly Passkey[]
  readonly now: Date
  readonly onDelete: (passkey: Passkey) => void
}

function PasskeyRows({ passkeys, now, onDelete }: PasskeyRowsProps) {
  const texts = usePageTexts()
  const newPasskey = <NewPasskey count={passkeys.length} />
  if (passkeys.length === 0) {
    return (
      <div className={styles.none}>
        <p>{texts.passkeys.none}</p>
        {newPasskey}
      </div>
    )
  }
  return (
    <IconRows ariaLabel={texts.passkeys.title} button={newPasskey}>
      {passkeys.map((passkey) => (
        <PasskeyRow
          key={passkey.id}
          passkey={passkey}
          now={now}
          onDelete={() => onDelete(passkey)}
        />
      ))}
    </IconRows>
  )
}

function GhostPasskeys() {
  const { passkeys } = usePageTexts()
  return (
    <Ghosts>
      <IconRows ariaLabel={passkeys.title} button={<GhostButton />}>
        <GhostIconRow>
          <GhostLine />
          <GhostLine />
        </GhostIconRow>
      </IconRows>
    </Ghosts>
  )
}

export function PasskeySection({ passkeys }: { readonly passkeys: UseQueryResult<Passkey[]> }) {
  const { common } = useTexts()
  const texts = usePageTexts()
  const deletion = useDeletePasskey()
  const [asked, setAsked] = useState<Passkey | null>(null)

  const keep = () => {
    if (deletion.isPending) return
    setAsked(null)
    deletion.reset()
  }

  return (
    <ExplainedSection title={texts.passkeys.title} info={texts.passkeys.info}>
      <Loaded query={passkeys} loading={<GhostPasskeys />}>
        {(latest) => (
          <PasskeyRows
            passkeys={latest}
            now={new Date(passkeys.dataUpdatedAt)}
            onDelete={setAsked}
          />
        )}
      </Loaded>
      <Sheet
        open={asked !== null}
        title={texts.passkeys.question}
        closeLabel={common.close}
        onClose={keep}
      >
        {asked && (
          <div className={styles.choice}>
            <p>{texts.passkeys.text(nameOf(asked, texts))}</p>
            <Problem error={deletion.error} />
            <Button
              variant="danger"
              fullWidth
              loading={deletion.isPending}
              onClick={() => deletion.mutate(asked, { onSuccess: () => setAsked(null) })}
            >
              {texts.passkeys.delete}
            </Button>
            <Button variant="secondary" fullWidth disabled={deletion.isPending} onClick={keep}>
              {texts.passkeys.keep}
            </Button>
          </div>
        )}
      </Sheet>
    </ExplainedSection>
  )
}
