export const pourOf = (place: number) => ({
  '--pour-delay': `${-0.7 * place}s`,
  '--pour-level': `${30 + ((place * 17) % 45)}%`,
})
