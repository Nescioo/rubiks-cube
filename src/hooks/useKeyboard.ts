import { useEffect } from 'react'
import type { MoveNotation } from '../cube/cubeState'

// Key mappings for cube moves
// Letter = clockwise, Shift+Letter = counter-clockwise (prime)
const KEY_MAP: Record<string, MoveNotation> = {
  r: 'R',
  l: 'L',
  u: 'U',
  d: 'D',
  f: 'F',
  b: 'B',
}

const SHIFT_KEY_MAP: Record<string, MoveNotation> = {
  R: "R'",
  L: "L'",
  U: "U'",
  D: "D'",
  F: "F'",
  B: "B'",
}

export function useKeyboard() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      const key = e.key
      let move: MoveNotation | null = null

      if (e.shiftKey && SHIFT_KEY_MAP[key]) {
        move = SHIFT_KEY_MAP[key]
      } else if (KEY_MAP[key]) {
        move = KEY_MAP[key]
      }

      if (move) {
        e.preventDefault()
        const queueMove = (window as unknown as Record<string, unknown>).__cubeQueueMove as
          | ((m: MoveNotation) => void)
          | undefined
        queueMove?.(move)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
