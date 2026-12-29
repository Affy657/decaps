import type { UseMutationResult } from '@tanstack/react-query'
import { Problem } from '@/features/account/Problem'
import { PhotoPicker } from '@/features/identify/PhotoPicker'
import type { BeerFormat } from '@/shared/domain/format'
import { useAdminTexts } from './useAdminTexts'
import { useFormatName } from './useFormatName'

type CatalogPhotoPickerProps = {
  readonly format: BeerFormat
  readonly isPhotographed: boolean
  readonly replacing: UseMutationResult<void, Error, File>
}

export function CatalogPhotoPicker({ format, isPhotographed, replacing }: CatalogPhotoPickerProps) {
  const admin = useAdminTexts()
  const formatName = useFormatName()
  const labelOf = isPhotographed ? admin.changePhoto : admin.addPhoto
  return (
    <>
      <PhotoPicker
        label={labelOf(formatName(format))}
        variant="secondary"
        from="files"
        loading={replacing.isPending}
        onPick={(photo) => replacing.mutate(photo)}
      />
      <Problem error={replacing.error} />
    </>
  )
}
