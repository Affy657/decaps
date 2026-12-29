export function centerIn(row: Element, item: Element): void {
  const { left, width } = item.getBoundingClientRect()
  row.scrollLeft += left - row.getBoundingClientRect().left + (width - row.clientWidth) / 2
}
