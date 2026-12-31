import { clsx } from 'clsx'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import textStyles from '@/styles/text.module.css'
import rowStyles from './CardRow.module.css'
import styles from './PanelLink.module.css'

type PanelContent = {
  readonly icon: LucideIcon
  readonly title: string
  readonly detail: string
}

type PanelLinkProps = PanelContent & {
  readonly to: string
  readonly replace?: boolean
}

type PanelButtonProps = PanelContent & { readonly onPress: () => void }

const look = clsx(rowStyles.row, styles.panel)

function Content({ icon: Icon, title, detail }: PanelContent) {
  return (
    <>
      <Cap>
        <Icon aria-hidden="true" />
      </Cap>
      <span className={styles.words}>
        <strong className={clsx(textStyles.clamped, styles.title)}>{title}</strong> {detail}
      </span>
      <ChevronRight aria-hidden="true" />
    </>
  )
}

export function PanelLink({ to, replace = false, ...content }: PanelLinkProps) {
  return (
    <Link className={look} to={to} replace={replace}>
      <Content {...content} />
    </Link>
  )
}

export function PanelButton({ onPress, ...content }: PanelButtonProps) {
  return (
    <button type="button" className={look} onClick={onPress}>
      <Content {...content} />
    </button>
  )
}
