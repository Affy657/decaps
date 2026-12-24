import { useMutation } from '@tanstack/react-query'
import { Copy, Share } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { profileLinkPath } from '@/shared/paths'
import styles from './ShareProfile.module.css'

const canShare = () => typeof navigator.share === 'function'

export function ShareProfile({ username }: { readonly username: string }) {
  const { common, profileLink } = useTexts()
  const [open, setOpen] = useState(false)
  const address = new URL(profileLinkPath(username), window.location.origin).href
  const copying = useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.clipboard.writeText(address),
  })
  const sharing = useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.share({ title: common.appName, url: address }),
  })

  const start = () => {
    copying.reset()
    setOpen(true)
  }
  const close = () => setOpen(false)

  return (
    <>
      <IconButton
        icon={Share}
        ariaLabel={profileLink.share}
        variant="highlighted"
        onClick={start}
      />
      <Sheet open={open} title={profileLink.sheetTitle} closeLabel={common.close} onClose={close}>
        <div className={styles.choices}>
          <p>{profileLink.sheetText}</p>
          <Card>
            <div className={styles.link}>
              <span className={styles.address}>{`${window.location.host}/${username}`}</span>
              <IconButton
                icon={Copy}
                ariaLabel={profileLink.copy}
                variant="highlighted"
                onClick={() => copying.mutate()}
              />
            </div>
          </Card>
          <output className={styles.answer}>
            {copying.isSuccess && profileLink.copied}
            {copying.isError && profileLink.notCopied}
          </output>
          {canShare() && (
            <Button fullWidth onClick={() => sharing.mutate()}>
              <Share aria-hidden="true" />
              {profileLink.send}
            </Button>
          )}
          <Button variant="secondary" fullWidth onClick={close}>
            {profileLink.back}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
