import { Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { EmptyPanel } from './EmptyPanel'
import styles from './FindFriendPage.module.css'
import { Loaded } from './Loaded'
import { LoadingMembers, MemberList } from './MemberList'
import { Screen } from './Screen'
import { isSearchable, useMemberSearch } from './useFriends'
import { useSettled } from './useSettled'

const SEARCH_KEY = 'username'

function SearchResults({ username }: { readonly username: string }) {
  const texts = useTexts()
  const search = useMemberSearch(useSettled(username))
  if (!isSearchable(username)) {
    return <p className={styles.hint}>{texts.friends.tooShort}</p>
  }
  return (
    <Loaded query={search} loading={<LoadingMembers />}>
      {(members) =>
        members.length === 0 ? (
          <EmptyPanel
            announced
            picture={
              <Cap>
                <span className={styles.nobody} aria-hidden="true">
                  ?
                </span>
              </Cap>
            }
            title={texts.friends.nobodyTitle}
            text={texts.friends.nobodyText}
          />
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

  const search = (text: string) => {
    setUsername(text)
    setAddress(text === '' ? {} : { [SEARCH_KEY]: text }, { replace: true })
  }

  return (
    <Screen title={texts.friends.find} onBack={goBack}>
      <div className={styles.field}>
        <Search className={styles.icon} aria-hidden="true" />
        <input
          ref={focusOnMount}
          type="search"
          className={styles.input}
          aria-label={texts.friends.findByUsername}
          placeholder={texts.friends.findByUsername}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          spellCheck={false}
          value={username}
          onChange={(event) => search(event.target.value)}
        />
      </div>
      <SearchResults username={username.trim()} />
    </Screen>
  )
}
