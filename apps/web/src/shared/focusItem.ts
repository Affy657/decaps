export function focusItem(list: HTMLElement | null, place: number): void {
  const item = list?.querySelectorAll<HTMLElement>(':scope > li').item(place)
  const target = item?.querySelector<HTMLElement>('a, button') ?? item
  target?.focus()
}
