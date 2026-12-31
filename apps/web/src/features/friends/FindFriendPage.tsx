import { ScanQrCode } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { ResultCount } from '@/shared/ResultCount'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { Screen } from '@/shared/page/Screen'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { useSettled } from '@/shared/useSettled'
import styles from './FindFriendPage.module.css'
import { GhostMembers } from './GhostMembers'
import { MemberList } from './MemberList'
import { ShareMyLink } from './ShareMyLink'
import { isSearchable, useMemberSearch } from './useFriends'

const SEARCH_KEY = 'username'

type SearchResultsProps = {
  readonly username: string
  readonly search: ReturnType<typeof useMemberSearch>
  readonly isLookingAgain: boolean
}

function SearchResults({ username, search, isLookingAgain }: SearchResultsProps) {
  const texts = useTexts()
  if (username === '') {
    return (
      <div className={styles.scan}>
        <ButtonLink variant="secondary" to={PATHS.scan}>
          <ScanQrCode aria-hidden="true" />
          {texts.friends.scanCode}
        </ButtonLink>
      </div>
    )
  }
  if (!isSearchable(username)) {
    return <p className={styles.hint}>{texts.friends.tooShort}</p>
  }
  if (isLookingAgain) return <GhostMembers />
  return (
    <Loaded query={search} loading={<GhostMembers />}>
      {(members) =>
        members.length === 0 ? (
          <EmptyPanel
            picture={
              <Cap>
                <span className={styles.nobody} aria-hidden="true">
                  ?
                </span>
              </Cap>
            }
            title={texts.friends.nobodyTitle}
            text={texts.friends.nobodyText}
          >
            <ShareMyLink button={texts.friends.shareMyLink} />
          </EmptyPanel>
        ) : (
          <MemberList members={members} />
        )
      }
    </Loaded>
  )
}

export function FindFriendPage() {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.friends)
  const [address, setAddress] = useSearchParams()
  const [username, setUsername] = useState(address.get(SEARCH_KEY) ?? '')

  const typed = username.trim()
  const search = useMemberSearch(useSettled(typed))
  const isLookingAgain = search.isPlaceholderData && !search.isPaused && search.data?.length === 0

  const searchFor = (text: string) => {
    setUsername(text)
    setAddress(text === '' ? {} : { [SEARCH_KEY]: text }, { replace: true })
  }

  return (
    <Screen title={texts.friends.find} onBack={goBack}>
      <div className={styles.search}>
        <SearchField
          focused
          label={texts.friends.findByUsername}
          value={username}
          onChange={searchFor}
        />
      </div>
      <ResultCount
        count={isSearchable(typed) && !isLookingAgain ? (search.data?.length ?? null) : null}
        nothing={`${texts.friends.nobodyTitle}. ${texts.friends.nobodyText}`}
      />
      <SearchResults username={typed} search={search} isLookingAgain={isLookingAgain} />
    </Screen>
  )
}
