export const CRIMPED_EDGE =
  'M51.0 6.1Q60.0 -5.4 69.0 6.1Q81.2 -1.9 86.0 12.0Q100.2 8.4 100.2 23.0Q114.8 24.2 110.0 38.1Q123.4 43.9 114.4 55.5Q125.2 65.4 112.9 73.4Q119.9 86.3 105.7 89.9Q108.1 104.3 93.5 103.1Q91.1 117.5 77.7 111.6Q70.8 124.5 60.0 114.6Q49.2 124.5 42.3 111.6Q28.9 117.5 26.5 103.1Q11.9 104.3 14.3 89.9Q0.1 86.3 7.1 73.4Q-5.2 65.4 5.6 55.5Q-3.4 43.9 10.0 38.1Q5.2 24.2 19.8 23.0Q19.8 8.4 34.0 12.0Q38.8 -1.9 51.0 6.1Z'
export const CRIMPED_FACE =
  'M52.0 12.1Q60.0 0.6 68.0 12.1Q79.3 3.8 83.1 17.3Q96.5 13.1 95.8 27.1Q109.7 27.5 104.5 40.5Q117.6 45.4 108.4 56.0Q119.2 64.9 107.1 71.9Q114.4 83.9 100.7 86.6Q103.7 100.2 89.9 98.4Q88.3 112.2 75.8 106.0Q69.8 118.6 60.0 108.6Q50.2 118.6 44.2 106.0Q31.7 112.2 30.1 98.4Q16.3 100.2 19.3 86.6Q5.6 83.9 12.9 71.9Q0.8 64.9 11.6 56.0Q2.4 45.4 15.5 40.5Q10.3 27.5 24.2 27.1Q23.5 13.1 36.9 17.3Q40.7 3.8 52.0 12.1Z'
export const CAP_SHAPE_SIZE = 120

export const SIDE_CAP =
  'M9 0h48q4 0 4.5 4l1.2 8q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0l1.2 -8q.5 -4 4.5 -4z'
export const SIDE_CAP_WIDTH = 66
export const SIDE_CAP_STEP = 13.4

const CENTER = { cx: CAP_SHAPE_SIZE / 2, cy: CAP_SHAPE_SIZE / 2 }
export const FACE_IN_RING = { ...CENTER, r: 40.5 }
export const FACE_OUTLINE = { ...CENTER, r: 43.5 }
export const STUDS = { ...CENTER, r: 48.4, pathLength: 20, strokeDasharray: '0 1' }
export const TIER_STAR =
  'M60.0 -6.0L64.2 3.2L74.3 4.4L66.8 11.2L68.8 21.1L60.0 16.2L51.2 21.1L53.2 11.2L45.7 4.4L55.8 3.2Z'
export const HOP_LEAF = 'M0 6C-11 0 -11 -15 0 -24C11 -15 11 0 0 6Z'
export const HOP_LEAF_PLACES = [
  'translate(50.3 26.8) rotate(90)',
  'translate(56.7 6.0) rotate(68) scale(0.86)',
] as const
export const BARLEY_GRAIN = 'M0 5C-7 1 -7 -11 0 -18C7 -11 7 1 0 5Z'
export const BARLEY_GRAIN_PLACES = [
  'translate(30.0 52.0) rotate(95)',
  'translate(44.6 40.1) rotate(77)',
  'translate(54.8 24.4) rotate(59)',
  'translate(59.7 6.3) rotate(41)',
  'translate(58.7 -12.5) rotate(23)',
] as const
