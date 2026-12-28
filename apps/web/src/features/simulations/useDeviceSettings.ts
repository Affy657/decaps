import { chooseFeedback, FEEDBACKS, isFeedbackOn } from '@/shared/feedback/feedbackChoice'
import { useLanguageChoice } from '@/shared/i18n/useLanguageChoice'
import { chooseTheme, shownThemeChoice } from '@/shared/theme'

export function useDeviceSettings() {
  const { choice, choose } = useLanguageChoice()

  const read = () => ({
    language: choice,
    theme: shownThemeChoice(),
    feedbacks: FEEDBACKS.map((feedback) => ({ feedback, isOn: isFeedbackOn(feedback) })),
  })
  const restore = ({ language, theme, feedbacks }: ReturnType<typeof read>) => {
    chooseTheme(theme)
    for (const { feedback, isOn } of feedbacks) chooseFeedback(feedback, isOn)
    return language === choice ? Promise.resolve() : choose(language)
  }
  return { read, restore }
}
