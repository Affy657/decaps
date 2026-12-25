import { Vibrate, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { chooseFeedback, isFeedbackOn, type Feedback } from '@/shared/feedback/feedbackChoice'
import { canVibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { SettingsToggle } from './SettingsRow'

const ICONS = { sounds: Volume2, vibrations: Vibrate }

function FeedbackSetting({ feedback }: { readonly feedback: Feedback }) {
  const texts = useTexts()
  const [isOn, setIsOn] = useState(() => isFeedbackOn(feedback))
  const change = (next: boolean) => {
    chooseFeedback(feedback, next)
    setIsOn(next)
  }
  const { title, hint } = texts.feedback[feedback]
  return (
    <SettingsToggle icon={ICONS[feedback]} label={title} hint={hint} on={isOn} onChange={change} />
  )
}

export function FeedbackSettings() {
  return (
    <>
      <FeedbackSetting feedback="sounds" />
      {canVibrate() && <FeedbackSetting feedback="vibrations" />}
    </>
  )
}
