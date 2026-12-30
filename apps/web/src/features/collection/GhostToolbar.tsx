import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import chips from './Chips.module.css'
import toolbar from './CollectionToolbar.module.css'
import row from './ToolRow.module.css'

const COLORS = ['all', 'blonde', 'amber', 'red'] as const

export function GhostToolbar({ isFilterable }: { readonly isFilterable: boolean }) {
  return (
    <div className={toolbar.toolbar} aria-hidden="true">
      <div className={row.row}>
        <div className={row.buttons}>
          <GhostButton shape="round" />
        </div>
        {isFilterable && (
          <div className={chips.chips}>
            {COLORS.map((color) => (
              <GhostButton key={color} shape="chip" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
