import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'

export function SeeLevel({ onSee }: { readonly onSee: () => void }) {
  const { newBeer } = useTexts()
  return (
    <Button fullWidth onClick={onSee}>
      {newBeer.seeLevel}
    </Button>
  )
}
