import type { StrikeReason } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import { SelectField } from './SelectField'
import { useMemberAdditions } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type StrikeChoiceProps = {
  readonly member: string
  readonly reasons: readonly StrikeReason[]
  readonly noneLabel: string
  readonly value: StrikeReason | null
  readonly isSerious?: boolean
  readonly onChange: (reason: StrikeReason | null) => void
}

type NextStrikeProps = {
  readonly member: string
  readonly isSerious: boolean
}

function NextStrike({ member, isSerious }: NextStrikeProps) {
  const admin = useAdminTexts()
  const { data } = useMemberAdditions(member)
  if (data === undefined) return null
  return (
    <p className={styles.text}>
      {admin.nextStrikes[isSerious ? 'accountSuspended' : data.nextStrike]}
    </p>
  )
}

export function StrikeChoice(props: StrikeChoiceProps) {
  const { member, reasons, noneLabel, value, isSerious = false, onChange } = props
  const { strikes } = useTexts()
  const admin = useAdminTexts()
  return (
    <>
      <SelectField
        label={admin.strike}
        choices={reasons}
        value={value}
        noneLabel={noneLabel}
        nameOf={(reason) => strikes.reasons[reason]}
        onChange={onChange}
      />
      <output>{value !== null && <NextStrike member={member} isSerious={isSerious} />}</output>
    </>
  )
}
