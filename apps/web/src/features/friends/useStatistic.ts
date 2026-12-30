import { useSearchParams } from 'react-router'
import { isStatistic, type Statistic } from '@/shared/domain/statistic'

const STATISTIC_KEY = 'by'

export function useStatistic() {
  const [address, setAddress] = useSearchParams()
  const asked = address.get(STATISTIC_KEY)
  const statistic: Statistic = isStatistic(asked) ? asked : 'beers'
  const choose = (next: Statistic) =>
    setAddress({ [STATISTIC_KEY]: next }, { replace: true, preventScrollReset: true })
  return { statistic, choose }
}
