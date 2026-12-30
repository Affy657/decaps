import styles from './EmptyPictures.module.css'

const TORN_PAPER =
  'M8 14l10-6 12 5 14-5 12 5 16-5 14 5 14-5 14 5 14-5 14 6 10-4v178l-10 6-14-5-12 5-16-5-14 5-14-5-14 5-14-5-14 5-12-5-10 5z'
const BOTTLE_AT_LARGE = 'M70 72h20v22c0 12 12 14 12 28v38q0 8-8 8H66q-8 0-8-8v-38c0-14 12-16 12-28z'
const BELL_STICKER =
  'M110 14a10 10 0 0 1 10 10v8c44 5 74 38 76 82h10v26H14v-26h10c2-44 32-77 76-82v-8a10 10 0 0 1 10-10z'

export function WantedPoster() {
  return (
    <svg className={styles.picture} viewBox="0 0 160 200" aria-hidden="true">
      <g transform="rotate(-5 80 100)">
        <path className={styles.paper} d={TORN_PAPER} />
        <circle className={styles.wood} cx="80" cy="20" r="7" />
        <circle className={styles.gilt} cx="78" cy="18" r="2" />
        <rect className={styles.wood} x="28" y="36" width="104" height="22" rx="6" />
        <path className={styles.headline} d="M44 47h72" />
        <path className={styles.missing} d={BOTTLE_AT_LARGE} />
        <path className={styles.question} d="M71 128a9.5 9.5 0 1 1 13 8.8c-3 1.2-4 2.6-4 5.2" />
        <circle className={styles.wood} cx="80" cy="152" r="4.5" />
      </g>
    </svg>
  )
}

export function CounterBell() {
  return (
    <svg className={styles.picture} viewBox="0 0 220 150" aria-hidden="true">
      <path className={styles.sticker} d={BELL_STICKER} />
      <rect className={styles.darkWood} x="104" y="20" width="12" height="20" rx="3" />
      <rect className={styles.darkWood} x="96" y="14" width="28" height="14" rx="7" />
      <path className={styles.dome} d="M26 114c2-46 38-78 84-78s82 32 84 78z" />
      <path className={styles.shine} d="M50 98c5-22 20-37 40-43" />
      <rect className={styles.stand} x="14" y="112" width="192" height="26" rx="9" />
    </svg>
  )
}

function Coaster({ place }: { readonly place: string }) {
  return (
    <g transform={place}>
      <rect className={styles.paper} x="-54" y="-54" width="108" height="108" rx="24" />
      <circle className={styles.ring} r="37" />
      <circle className={styles.damp} r="24" />
    </g>
  )
}

export function Coasters() {
  return (
    <svg className={styles.picture} viewBox="0 0 230 150" aria-hidden="true">
      <Coaster place="translate(72 78) rotate(-9)" />
      <Coaster place="translate(160 72) rotate(8)" />
    </svg>
  )
}

export function EmptyCrate() {
  return (
    <svg className={styles.picture} viewBox="0 0 230 150" aria-hidden="true">
      <path className={styles.sticker} d="M16 40h198v100H16z" />
      <path className={styles.darkWood} d="M16 40h198v60H16z" />
      <path className={styles.slats} d="M72 43v50M124 43v50M172 43v50" />
      <rect className={styles.plank} x="13" y="66" width="204" height="42" rx="9" />
      <rect className={styles.wood} x="16" y="116" width="198" height="24" rx="7" />
      <rect className={styles.darkWood} x="90" y="78" width="50" height="16" rx="8" />
      <circle className={styles.gilt} cx="27" cy="87" r="3" />
      <circle className={styles.gilt} cx="203" cy="87" r="3" />
      <circle className={styles.gilt} cx="27" cy="128" r="3" />
      <circle className={styles.gilt} cx="203" cy="128" r="3" />
    </svg>
  )
}
