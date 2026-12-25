export {}

declare module 'react' {
  interface CSSProperties {
    [customProperty: `--${string}`]: string | number
  }
}
