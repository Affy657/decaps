import { X } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { lineOf } from '@/shared/comparedPrices'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { useFoldedList } from '@/shared/useFoldedList'
import styles from './ComparedPrices.module.css'
import { ErasableHeader } from './ErasableHeader'
import { NameWithFacts } from './NameWithFacts'
import { unitPriceOf } from './unitPrice'
import { useChoiceTexts } from './useChoiceTexts'
import type { useComparedPrices } from './useComparedPrices'

const FOLDED_PRICES = 10

function showLine(line: HTMLElement | null): void {
  line?.focus({ preventScroll: true })
  line?.closest('section')?.scrollIntoView({ block: 'nearest' })
}

type ComparedPricesProps = Readonly<Omit<ReturnType<typeof useComparedPrices>, 'add'>>

export function ComparedPrices({ prices, added, remove, erase }: ComparedPricesProps) {
  const { common } = useTexts()
  const { calculators } = usePageTexts()
  const { typedName, typedFactsOf } = useChoiceTexts()
  const headingId = useId()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(prices, FOLDED_PRICES)
  return (
    <Card>
      <section aria-labelledby={headingId} className={styles.comparison}>
        <ErasableHeader
          as="h2"
          id={headingId}
          title={calculators.compared}
          eraseLabel={calculators.eraseCompared}
          onErase={erase}
        />
        <ul ref={listRef}>
          {shown.map((compared) => {
            const name = compared.name ?? typedName
            const price = calculators.amount(compared.price)
            return (
              <li
                key={lineOf(compared)}
                ref={compared === added ? showLine : undefined}
                tabIndex={-1}
                className={styles.line}
              >
                <NameWithFacts name={name}>
                  {calculators.withDetail(typedFactsOf(compared), price)}
                </NameWithFacts>
                <span className={styles.unit}>
                  <strong className={styles.amount}>
                    {calculators.amount(unitPriceOf(compared.price, compared) ?? 0)}
                  </strong>
                  <span className={styles.perUnit}>{calculators.perUnit}</span>
                </span>
                <IconButton
                  icon={X}
                  ariaLabel={calculators.removeCompared(name, price)}
                  variant="danger"
                  onClick={() => remove(compared)}
                />
              </li>
            )
          })}
        </ul>
        {hiddenCount > 0 && (
          <Button variant="ghost" fullWidth onClick={unfold}>
            {common.more(hiddenCount)}
          </Button>
        )}
      </section>
    </Card>
  )
}
