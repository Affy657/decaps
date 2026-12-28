import { useState } from 'react'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { LightButton } from '@/shared/components/LightButton/LightButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import styles from './SceneSpecimens.module.css'
import { Specimen } from './Specimen'
import { useDesignTexts } from './useDesignTexts'

const LIGHTS = ['off', 'on'] as const

function Lamp({ startsWith }: { readonly startsWith: (typeof LIGHTS)[number] }) {
  const [light, setLight] = useState(startsWith)
  return (
    <div className={styles.camera}>
      <LightButton light={light} onToggle={() => setLight(light === 'on' ? 'off' : 'on')} />
    </div>
  )
}

export function SceneSpecimens() {
  const texts = useDesignTexts()
  return (
    <>
      <Specimen name="StickerTitle">
        <StickerTitle size="lg">{texts.newBeer.title}</StickerTitle>
        <StickerTitle>{texts.scan.aim}</StickerTitle>
        <StickerTitle>{texts.design.longBeer}</StickerTitle>
      </Specimen>
      <Specimen name="Rays">
        <div className={styles.stage}>
          <Rays moving />
        </div>
      </Specimen>
      <Specimen name="Bubbles">
        <div className={styles.stage}>
          <Bubbles moving />
        </div>
      </Specimen>
      <Specimen name="FoamCollar">
        <div className={styles.collar}>
          <FoamCollar />
        </div>
      </Specimen>
      <Specimen name="FoamBand">
        <div className={styles.band}>
          <FoamBand />
        </div>
      </Specimen>
      <Specimen name="FoamBank">
        <div className={styles.edge}>
          <FoamBank />
          <div className={styles.panel} />
        </div>
      </Specimen>
      <Specimen name="FoamEdge">
        <div className={styles.edge}>
          <FoamEdge />
          <div className={styles.panel} />
        </div>
      </Specimen>
      <Specimen name="FoamPanel">
        <div className={styles.edge}>
          <FoamPanel>{texts.design.longText}</FoamPanel>
        </div>
      </Specimen>
      <Specimen name="AimFrame">
        <div className={styles.camera}>
          <AimFrame shape="code" sweeping />
        </div>
        <div className={styles.camera}>
          <AimFrame shape="beer" />
        </div>
      </Specimen>
      <Specimen name="LightButton">
        {LIGHTS.map((light) => (
          <Lamp key={light} startsWith={light} />
        ))}
      </Specimen>
    </>
  )
}
