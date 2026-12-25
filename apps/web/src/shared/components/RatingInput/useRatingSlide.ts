import { useState, type MouseEvent, type PointerEvent } from 'react'
import { ratingAfterTap, ratingAlongStars, type Rating } from '../../domain/rating'
import { vibrate } from '../../feedback/vibrations'

const SLIDE_START = 8

type Press = {
  readonly startX: number
  readonly isSliding: boolean
  readonly draft: Rating | null
}

type RatingSlide = {
  readonly value: Rating | null
  readonly onChange: (rating: Rating | null) => void
}

function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

function starUnder({ target }: PointerEvent): number | null {
  const star = target instanceof Element ? target.closest<HTMLElement>('[data-star]') : null
  return star === null ? null : Number(star.dataset.star)
}

function follow(press: Press, { clientX, currentTarget }: PointerEvent): Press {
  const isSliding = press.isSliding || Math.abs(clientX - press.startX) >= SLIDE_START
  if (!isSliding) return press
  const { left, width } = currentTarget.getBoundingClientRect()
  return { ...press, isSliding, draft: ratingAlongStars((clientX - left) / width) }
}

const fingerOf = ({ clientX, currentTarget }: PointerEvent) =>
  clientX - currentTarget.getBoundingClientRect().left

export function useRatingSlide({ value, onChange }: RatingSlide) {
  const [press, setPress] = useState<Press | null>(null)
  const [fingerX, setFingerX] = useState(0)
  const shown = press === null ? value : press.draft

  const show = (next: Press, event: PointerEvent) => {
    if (next.draft !== shown) vibrate('tap')
    setPress(next)
    setFingerX(fingerOf(event))
  }

  return {
    shown,
    fingerX,
    isPressed: press !== null,
    isSliding: press?.isSliding === true,
    handlers: {
      onMouseDown: keepFocus,
      onPointerDown: (event: PointerEvent) => {
        const position = starUnder(event)
        if (position === null || !event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const draft = ratingAfterTap(value, position)
        show({ startX: event.clientX, isSliding: false, draft }, event)
      },
      onPointerMove: (event: PointerEvent) => {
        if (press !== null && event.isPrimary) show(follow(press, event), event)
      },
      onPointerUp: (event: PointerEvent) => {
        if (press === null || !event.isPrimary) return
        const { draft } = follow(press, event)
        setPress(null)
        if (draft !== value) onChange(draft)
      },
      onPointerCancel: (event: PointerEvent) => {
        if (event.isPrimary) setPress(null)
      },
    },
  }
}
