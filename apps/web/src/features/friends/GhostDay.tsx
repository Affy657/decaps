import { pourOf } from '@/features/beers/pour'
import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import event from './EventBeer.module.css'
import day from './FeedDay.module.css'
import { GhostBadge } from './GhostBadge'
import { GhostRow } from './GhostRow'

export function GhostDay({ beers }: { readonly beers: number }) {
  return (
    <Card className={day.card}>
      <GhostRow>
        <GhostBadge />
      </GhostRow>
      <div className={day.beers}>
        {Array.from({ length: beers }, (_, place) => (
          <div key={place} className={day.place}>
            <span className={day.beer}>
              <span className={event.line} style={pourOf(place)}>
                <span className={event.picture}>
                  <CrimpedFrame shape="portrait" look="filling" />
                </span>
                <span className={event.words}>
                  <GhostLine />
                </span>
              </span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
