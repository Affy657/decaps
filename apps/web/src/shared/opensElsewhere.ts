type Click = Pick<MouseEvent, 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>

export const opensElsewhere = ({ ctrlKey, metaKey, shiftKey, altKey }: Click): boolean =>
  ctrlKey || metaKey || shiftKey || altKey
