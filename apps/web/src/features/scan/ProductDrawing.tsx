import type { ReactNode } from 'react'
import type { OtherProductKind } from './otherProduct'
import styles from './ProductDrawing.module.css'

type Shapes = {
  readonly body: ReactNode
  readonly details: ReactNode
}

const SHAPES: Record<OtherProductKind, Shapes> = {
  book: {
    body: <path d="M46 22H160q10 0 10 10V228q0 10-10 10H46q-18 0-18-18V40q0-18 18-18Z" />,
    details: (
      <>
        <path className={styles.filled} d="M46 204H170V222H46q-9 0-9-9t9-9Z" />
        <path className={styles.engraved} d="M52 213H170" />
        <path d="M54 22V204" />
        <rect className={styles.filled} x="76" y="56" width="72" height="50" rx="6" />
        <path className={styles.engraved} d="M88 74H136M96 89H128" />
        <path d="M92 150H132M100 166H124" />
      </>
    ),
  },
  toothpaste: {
    body: (
      <>
        <path d="M46 18H154q4 0 4 4V44H42V22q0-4 4-4Z" />
        <path d="M46 44H154L138 200H62Z" />
        <path d="M72 200H128V236q0 6-6 6H78q-6 0-6-6Z" />
      </>
    ),
    details: (
      <>
        <path d="M56 20V42M70 20V42M84 20V42M98 20V42M112 20V42M126 20V42M140 20V42" />
        <path className={styles.filled} d="M72 206H128V236q0 6-6 6H78q-6 0-6-6Z" />
        <path className={styles.engraved} d="M86 212V236M100 212V236M114 212V236" />
        <path
          className={styles.filled}
          d="M54 108Q78 88 100 108T147 106L143 146Q122 162 100 144T57 142Z"
        />
      </>
    ),
  },
  shampoo: {
    body: (
      <>
        <path d="M58 104H142q18 0 18 18V222q0 18-18 18H58q-18 0-18-18V122q0-18 18-18Z" />
        <path d="M80 78H120V106H80Z" />
        <path d="M92 46H108V80H92Z" />
        <path d="M46 28H116q10 0 10 10V52H60q0 8-14 8Z" />
      </>
    ),
    details: (
      <>
        <path className={styles.filled} d="M80 82H120V98H80Z" />
        <circle className={styles.filled} cx="86" cy="176" r="22" />
        <circle className={styles.filled} cx="118" cy="164" r="17" />
        <circle className={styles.filled} cx="116" cy="194" r="13" />
        <circle className={styles.filled} cx="96" cy="146" r="9" />
        <path d="M58 40H108" />
      </>
    ),
  },
  toiletPaper: {
    body: (
      <>
        <path d="M24 74C24 40 150 40 150 74V186C150 220 24 220 24 186Z" />
        <path d="M138 98Q176 86 176 112V232H138Z" />
      </>
    ),
    details: (
      <>
        <ellipse cx="87" cy="74" rx="56" ry="20" />
        <ellipse className={styles.filled} cx="87" cy="74" rx="22" ry="8" />
        <path className={styles.dashed} d="M144 142H174M144 190H174" />
        <path d="M44 122Q87 142 130 122M44 162Q87 182 130 162" />
      </>
    ),
  },
  pasta: {
    body: (
      <path d="M44 22L56 32L68 22L80 32L92 22L104 32L116 22L128 32L140 22L156 34L160 224q0 14-14 14H54q-14 0-14-14Z" />
    ),
    details: (
      <>
        <path d="M46 52H154" />
        <path
          className={styles.filled}
          d="M52 86L94 108H106L148 86L141 98L152 108L141 119L152 130L141 140L148 152L106 130H94L52 152L59 140L48 130L59 119L48 108L59 98Z"
        />
        <path className={styles.engraved} d="M92 108V130M108 108V130" />
        <path d="M66 182H134M80 200H120" />
      </>
    ),
  },
  petFood: {
    body: <path d="M14 92C14 58 186 58 186 92V184C186 218 14 218 14 184Z" />,
    details: (
      <>
        <ellipse cx="100" cy="92" rx="76" ry="19" />
        <path d="M100 90q14-12 26 0q-12 10-26 0Z" />
        <path className={styles.filled} d="M66 128L84 138H116L134 128V166C134 192 66 192 66 166Z" />
        <path
          className={styles.engraved}
          d="M86 158V160M114 158V160M96 170L100 174L104 170M56 164L76 168M144 164L124 168"
        />
      </>
    ),
  },
  water: {
    body: (
      <>
        <path d="M80 14H120V36H80Z" />
        <path d="M84 34H116V54C116 72 142 76 142 104V130Q134 138 142 146V222q0 18-18 18H76q-18 0-18-18V146Q66 138 58 130V104C58 76 84 72 84 54Z" />
      </>
    ),
    details: (
      <>
        <path className={styles.filled} d="M80 14H120V34H80Z" />
        <path
          className={styles.filled}
          d="M100 88C112 106 122 114 122 128A22 22 0 0 1 78 128C78 114 88 106 100 88Z"
        />
        <path d="M70 178Q85 168 100 178T130 178M70 198Q85 188 100 198T130 198M70 218Q85 208 100 218T130 218" />
      </>
    ),
  },
  anything: {
    body: <path d="M22 70L100 40L178 70V206L100 238L22 206Z" />,
    details: (
      <>
        <path d="M22 72L100 104L178 72M100 104V234" />
        <path className={styles.thick} d="M48 134q0-16 14-14t12 18q-2 10-12 14v8" />
        <path className={styles.thick} d="M62 184v1" />
      </>
    ),
  },
}

type ProductDrawingProps = {
  readonly kind: OtherProductKind
  readonly label: string
}

export function ProductDrawing({ kind, label }: ProductDrawingProps) {
  const { body, details } = SHAPES[kind]
  return (
    <svg className={styles.drawing} viewBox="-10 -4 220 268" role="img" aria-label={label}>
      <g className={styles.outline}>{body}</g>
      <g className={styles.body}>{body}</g>
      <g className={styles.details}>{details}</g>
    </svg>
  )
}
