import type { UseQueryResult } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useState } from 'react'
import type { Recipient, SentWord } from '@/shared/api/client'
import { problemOf, problemText, problemTitle } from '@/shared/api/problem'
import { findNetwork } from '@/shared/api/findNetwork'
import { Button } from '@/shared/components/Button/Button'
import { Chip } from '@/shared/components/Chip/Chip'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { ResultCount } from '@/shared/ResultCount'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { searchList } from '@/shared/searchList'
import type { CollectedBeer } from './collectedBeer'
import { GhostRecipients } from './GhostRecipients'
import { RecipientRow } from './RecipientRow'
import styles from './SendBeer.module.css'
import { ShareBeer } from './ShareBeer'
import { SENT_WORDS, useRecipients, useSending } from './useSending'

type Sending = ReturnType<typeof useSending>

const usernameOf = ({ username }: Recipient) => username
const isUnavailable = ({ hasBeer, isSent }: Recipient) => hasBeer || isSent
const availableFirst = (recipients: readonly Recipient[]) =>
  recipients.toSorted((one, other) => Number(isUnavailable(one)) - Number(isUnavailable(other)))

type SearchedRecipientsProps = {
  readonly recipients: readonly Recipient[]
  readonly sending: Sending
}

function SearchedRecipients({ recipients, sending }: SearchedRecipientsProps) {
  const { friends } = useTexts()
  const [search, setSearch] = useState('')
  const { isLong, found } = searchList(recipients, usernameOf, search)
  return (
    <>
      {isLong && <SearchField label={friends.findByUsername} value={search} onChange={setSearch} />}
      <ResultCount count={search === '' ? null : found.length} nothing={friends.nobodyTitle} />
      {found.length === 0 ? (
        <p className={styles.waiting}>{friends.nobodyTitle}</p>
      ) : (
        <RecipientRow
          recipients={availableFirst(found)}
          chosen={sending.chosen}
          onToggle={sending.toggle}
        />
      )}
    </>
  )
}

type RecipientsProps = {
  readonly query: UseQueryResult<readonly Recipient[]>
  readonly sending: Sending
}

function Recipients({ query, sending }: RecipientsProps) {
  const texts = useTexts()
  const { data, error, isPaused, refetch } = query
  if (data !== undefined) {
    return data.length === 0 ? (
      <p className={styles.nobody}>{texts.sending.nobody}</p>
    ) : (
      <SearchedRecipients recipients={data} sending={sending} />
    )
  }
  const problem = problemOf(error, isPaused)
  if (problem === null) {
    return (
      <Ghosts>
        <div className={styles.content}>
          <GhostRecipients />
          <div className={styles.words}>
            {SENT_WORDS.map((word) => (
              <GhostButton key={word} shape="chip" />
            ))}
          </div>
        </div>
      </Ghosts>
    )
  }
  const retry = () => {
    if (isPaused) void findNetwork()
    else void refetch()
  }
  return (
    <div className={styles.waiting}>
      <p role="alert">{problemTitle(problem, texts)}</p>
      <Button variant="secondary" onClick={retry}>
        {texts.common.retry}
      </Button>
    </div>
  )
}

type WordChoiceProps = {
  readonly chosen: SentWord
  readonly onChoose: (word: SentWord) => void
}

function WordChoice({ chosen, onChoose }: WordChoiceProps) {
  const { sending } = useTexts()
  return (
    <fieldset className={styles.words} aria-label={sending.chosenWord}>
      {SENT_WORDS.map((word) => (
        <Chip key={word} selected={word === chosen} onClick={() => onChoose(word)}>
          {sending.words[word]}
        </Chip>
      ))}
    </fieldset>
  )
}

function SendingFooter({ sending }: { readonly sending: Sending }) {
  const texts = useTexts()
  const { chosen, sentCount, canSend, isSending } = sending
  const problem = sending.isNobodyChosen
    ? texts.sending.nobodyChosen
    : problemText(sending.error, texts)
  return (
    <div className={styles.footer}>
      {problem !== undefined && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
      <output className={styles.sent}>
        {sentCount > 0 && (
          <>
            <Send className={styles.flying} aria-hidden="true" />
            {texts.sending.sent(sentCount)}
          </>
        )}
      </output>
      {canSend && (
        <Button fullWidth loading={isSending} onClick={sending.send}>
          <Send className={styles.icon} aria-hidden="true" />
          {texts.sending.send(chosen.length)}
        </Button>
      )}
    </div>
  )
}

function GhostFooter() {
  return (
    <div className={styles.footer} aria-hidden="true">
      <GhostButton />
    </div>
  )
}

type SendBeerProps = {
  readonly beer: CollectedBeer
  readonly isShareable: boolean
}

export function SendBeer({ beer, isShareable }: SendBeerProps) {
  const texts = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  const recipients = useRecipients(beer.id, isOpen)
  const sending = useSending(beer.id, recipients.data)
  const open = () => {
    sending.startAfresh()
    setIsOpen(true)
  }
  const hasFooter = sending.canSend || sending.sentCount > 0 || sending.error !== null
  const footer = hasFooter ? <SendingFooter sending={sending} /> : undefined
  return (
    <>
      <IconButton icon={Send} ariaLabel={texts.sending.open} variant="raised" onClick={open} />
      <Sheet
        open={isOpen}
        title={texts.sending.title(beer.name)}
        info={{ title: texts.sending.open, text: texts.sending.rule }}
        closeLabel={texts.common.close}
        onClose={() => setIsOpen(false)}
        footer={recipients.isLoading ? <GhostFooter /> : footer}
      >
        <div className={styles.content}>
          <Recipients query={recipients} sending={sending} />
          {sending.canSend && <WordChoice chosen={sending.word} onChoose={sending.chooseWord} />}
          {isShareable && <ShareBeer beer={beer} />}
        </div>
      </Sheet>
    </>
  )
}
