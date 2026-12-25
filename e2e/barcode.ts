import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

type Writer = {
  prepareZXingModule: (options: { overrides: { wasmBinary: Buffer } }) => void
  writeBarcode: (
    text: string,
    options: { format: string },
  ) => Promise<{ svg: string; error: string }>
}

export const requireFromWeb = createRequire(join(process.cwd(), 'apps/web/package.json'))

export type Format = 'EAN13' | 'QRCode'

export async function drawBarcodePicture(text: string, format: Format): Promise<string> {
  const { prepareZXingModule, writeBarcode }: Writer = requireFromWeb('zxing-wasm/writer')
  const wasmBinary = readFileSync(requireFromWeb.resolve('zxing-wasm/writer/zxing_writer.wasm'))
  prepareZXingModule({ overrides: { wasmBinary } })
  const { svg, error } = await writeBarcode(text, { format })
  if (error) throw new Error(error)
  return svg
}

export async function drawBarcode(text: string, format: Format): Promise<string> {
  return `data:image/svg+xml,${encodeURIComponent(await drawBarcodePicture(text, format))}`
}
