import { Moon, Smartphone, Sun, SunMoon, type LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { chooseTheme, shownThemeChoice, THEME_CHOICES, type ThemeChoice } from '@/shared/theme'
import { SettingsRow } from './SettingsRow'
import styles from './ThemeSetting.module.css'

const ICONS: Record<ThemeChoice, LucideIcon> = { phone: Smartphone, light: Sun, dark: Moon }

export function ThemeSetting() {
  const { common, theme } = useTexts()
  const [choice, setChoice] = useState(shownThemeChoice)
  const [open, setOpen] = useState(false)
  const group = useId()

  const choose = (next: ThemeChoice) => {
    chooseTheme(next)
    setChoice(next)
  }

  return (
    <>
      <SettingsRow
        icon={SunMoon}
        label={theme.title}
        value={theme.choices[choice]}
        onClick={() => setOpen(true)}
      />
      <Sheet
        open={open}
        title={theme.title}
        info={{ ariaLabel: common.about(theme.title), text: theme.scope }}
        closeLabel={common.close}
        onClose={() => setOpen(false)}
      >
        <fieldset className={styles.options} aria-label={theme.title}>
          {THEME_CHOICES.map((option) => (
            <ChoiceCard
              key={option}
              icon={ICONS[option]}
              group={group}
              chosen={option === choice}
              onChoose={() => choose(option)}
            >
              {theme.choices[option]}
            </ChoiceCard>
          ))}
        </fieldset>
      </Sheet>
    </>
  )
}
