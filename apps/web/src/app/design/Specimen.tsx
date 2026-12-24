import { useId, type ReactNode } from 'react'
import styles from './Specimen.module.css'

type SpecimenProps = {
  readonly name: string
  readonly children: ReactNode
}

export function Specimen({ name, children }: SpecimenProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={styles.specimen}>
      <h2 id={titleId} className={styles.name}>
        {name}
      </h2>
      {children}
    </section>
  )
}

export function Row({ children }: Pick<SpecimenProps, 'children'>) {
  return <div className={styles.row}>{children}</div>
}
