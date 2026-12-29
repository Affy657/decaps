export type Guard<Value> = (value: unknown) => value is Value

export const isText = (value: unknown): value is string => typeof value === 'string'

export const isNumber = (value: unknown): value is number => typeof value === 'number'

export const isFlag = (value: unknown): value is boolean => typeof value === 'boolean'

export const orNull =
  <Value>(isValue: Guard<Value>) =>
  (value: unknown): value is Value | null =>
    value === null || isValue(value)

export const listOf =
  <Value>(isValue: Guard<Value>) =>
  (value: unknown): value is Value[] =>
    Array.isArray(value) && value.every((item) => isValue(item))

export function oneOf<Value>(values: readonly Value[]): Guard<Value> {
  const known: readonly unknown[] = values
  return (value): value is Value => known.includes(value)
}

export const codeOf =
  <Code extends string>(codes: Readonly<Record<Code, unknown>>) =>
  (value: unknown): value is Code =>
    isText(value) && Object.hasOwn(codes, value)

export const objectOf =
  <Value extends object>(fields: { readonly [Name in keyof Value]-?: Guard<Value[Name]> }) =>
  (value: unknown): value is Value =>
    typeof value === 'object' &&
    value !== null &&
    Object.entries<Guard<unknown>>(fields).every(([name, isField]) =>
      isField(Reflect.get(value, name)),
    )
