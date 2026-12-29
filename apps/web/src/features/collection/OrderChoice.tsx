import { Check } from 'lucide-react'
import { Cap } from '@/shared/components/Cap/Cap'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import styles from './OrderChoice.module.css'

type OrderChoiceProps<Order extends string> = {
  readonly orders: readonly Order[]
  readonly names: Record<Order, string>
  readonly chosen: Order
  readonly onChoose: (order: Order) => void
}

export function OrderChoice<Order extends string>({
  orders,
  names,
  chosen,
  onChoose,
}: OrderChoiceProps<Order>) {
  return orders.map((order) => (
    <label key={order} className={styles.order}>
      <CoveringRadio name="order" checked={order === chosen} onChange={() => onChoose(order)} />
      <Cap tone={order === chosen ? 'brown' : 'open'}>
        {order === chosen && <Check className={styles.check} aria-hidden="true" />}
      </Cap>
      {names[order]}
    </label>
  ))
}
