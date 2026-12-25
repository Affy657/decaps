import { clsx } from 'clsx'
import { capitalized } from '@/shared/capitalized'
import { Chip } from '@/shared/components/Chip/Chip'
import { isBeerColor } from '@/shared/domain/beer'
import styles from './ChipGroup.module.css'

type ChipGroupProps<Option extends string> = {
  readonly title: string
  readonly hint?: string | undefined
  readonly problem?: string | undefined
  readonly options: readonly Option[]
  readonly nameOf: (option: Option) => string
  readonly isSelected: (option: Option) => boolean
  readonly onPress: (option: Option) => void
}

export function ChipGroup<Option extends string>({
  title,
  hint,
  problem,
  options,
  nameOf,
  isSelected,
  onPress,
}: ChipGroupProps<Option>) {
  const help = problem ?? hint
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{title}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <Chip
            key={option}
            selected={isSelected(option)}
            {...(isBeerColor(option) && { beerColor: option })}
            onClick={() => onPress(option)}
          >
            {capitalized(nameOf(option))}
          </Chip>
        ))}
      </div>
      {help !== undefined && (
        <p
          role={problem === undefined ? undefined : 'alert'}
          className={clsx(styles.help, problem !== undefined && styles.problem)}
        >
          {help}
        </p>
      )}
    </fieldset>
  )
}
