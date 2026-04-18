import type { MoveNotation } from './cubeState'

const FACES = ['R', 'L', 'U', 'D', 'F', 'B'] as const
const MODIFIERS = ['', "'", '2'] as const

// Opposite faces
const OPPOSITE: Record<string, string> = {
  R: 'L', L: 'R', U: 'D', D: 'U', F: 'B', B: 'F',
}

/**
 * Generate a WCA-standard scramble
 * Rules:
 * - No same face consecutively (e.g., R R')
 * - No three consecutive moves on the same axis (e.g., R L R)
 * - 20-25 random moves
 */
export function generateScramble(length: number = 22): MoveNotation[] {
  const moves: MoveNotation[] = []
  let lastFace = ''
  let secondLastFace = ''

  for (let i = 0; i < length; i++) {
    let face: string
    do {
      face = FACES[Math.floor(Math.random() * FACES.length)]
    } while (
      face === lastFace || // same face consecutively
      (face === secondLastFace && OPPOSITE[face] === lastFace) // three on same axis
    )

    const modifier = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)]
    moves.push((face + modifier) as MoveNotation)

    secondLastFace = lastFace
    lastFace = face
  }

  return moves
}

/**
 * Format moves array to notation string
 */
export function formatMoves(moves: MoveNotation[]): string {
  return moves.join(' ')
}
