const FARTHEST_STRETCH_PX = 190
const STIFFNESS_PX = 260
const CALM_PULL_PX = 80
const FOAM_PER_PIXEL = 0.75
const HARDEST_PULL_PX = 300
const HARDEST_SHARE_OF_SCREEN = 0.4

export const stretchOf = (pull: number): number =>
  FARTHEST_STRETCH_PX * (1 - Math.exp(-pull / STIFFNESS_PX))

export const foamHeightOf = (pull: number): number =>
  Math.max(0, pull - CALM_PULL_PX) * FOAM_PER_PIXEL

export const isTooHard = (pull: number, screenHeight: number): boolean =>
  pull > Math.min(HARDEST_PULL_PX, screenHeight * HARDEST_SHARE_OF_SCREEN)
