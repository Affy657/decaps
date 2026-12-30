import type { QueueColor } from './queue'

export const MARKS: Readonly<Record<QueueColor, string>> = {
  blonde: 'M39 60a21 21 0 1 0 42 0a21 21 0 1 0-42 0Z',
  white: 'M30 60a30 30 0 1 0 60 0a30 30 0 1 0-60 0ZM43 60a17 17 0 1 0 34 0a17 17 0 1 0-34 0Z',
  amber: 'M39 39h42v42h-42Z',
  black:
    'M60 29.5L68.7 49.9L90.5 51.3L73.8 65.8L78.9 87.6L60 76L41.1 87.6L46.2 65.8L29.5 51.3L51.3 49.9Z',
}
