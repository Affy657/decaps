import {
  SelectField as SharedSelectField,
  type SelectFieldProps,
} from '@/shared/components/SelectField/SelectField'
import { useAdminTexts } from './useAdminTexts'

type AdminSelectFieldProps<Choice extends string> = Omit<SelectFieldProps<Choice>, 'noneLabel'> & {
  readonly noneLabel?: string
}

export function SelectField<Choice extends string>(props: AdminSelectFieldProps<Choice>) {
  const { unknown } = useAdminTexts()
  return <SharedSelectField noneLabel={unknown} {...props} />
}
