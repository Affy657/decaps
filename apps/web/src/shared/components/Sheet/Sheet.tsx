import type { Explanation } from '../WithInfo/explanation'
import { InfoButton } from '../WithInfo/InfoButton'
import { SheetWindow, type SheetWindowProps } from './SheetWindow'

type SheetProps = Omit<SheetWindowProps, 'beside'> & { readonly info?: Explanation | undefined }

export function Sheet({ info, ...sheet }: SheetProps) {
  return <SheetWindow {...sheet} beside={info !== undefined && <InfoButton {...info} />} />
}
