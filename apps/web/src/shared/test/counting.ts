import styles from '@/shared/components/CountingNumber/CountingNumber.module.css'

const allIn = (container: Element) => [...container.querySelectorAll(`.${styles['running'] ?? ''}`)]

export const countsIn = (container: Element): readonly string[] =>
  allIn(container).map(({ textContent }) => textContent)

export const runningIn = (container: Element): Element => {
  const [running] = allIn(container)
  if (running === undefined) throw new Error('No number counts.')
  return running
}
