import type { ComponentProps } from 'react'
import styles from './CoveringRadio.module.css'

type CoveringRadioProps = Omit<ComponentProps<'input'>, 'type' | 'className'>

export function CoveringRadio(props: Readonly<CoveringRadioProps>) {
  return <input {...props} type="radio" className={styles.radio} />
}
