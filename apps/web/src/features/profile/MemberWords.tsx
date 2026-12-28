import type { Ref } from 'react'
import { fittingWords } from '@/shared/fittingWords'
import styles from './MemberWords.module.css'

type MemberWordsProps = {
  readonly username: string
  readonly description: string
  readonly nameRef?: Ref<HTMLHeadingElement>
}

export function MemberWords({ username, description, nameRef }: MemberWordsProps) {
  return (
    <div className={styles.words}>
      <h1 ref={nameRef} tabIndex={-1} className={styles.name} style={fittingWords(username)}>
        {username}
      </h1>
      {description !== '' && <p>{description}</p>}
    </div>
  )
}
