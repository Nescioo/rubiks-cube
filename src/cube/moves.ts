import type { MoveNotation } from './cubeState'

// A cube state is represented as a 6-face array, each face having 9 stickers
// Face order: U, R, F, D, L, B
// Sticker indices per face (looking at the face):
//   0 1 2
//   3 4 5
//   6 7 8

export type FaceIndex = 0 | 1 | 2 | 3 | 4 | 5
export const U = 0, R = 1, F = 2, D = 3, L = 4, B = 5

export type CubeStateArray = number[][] // 6 faces × 9 stickers each (color indices 0-5)

// Color indices: 0=W(U), 1=R(R), 2=G(F), 3=Y(D), 4=O(L), 5=B(B)
export function createSolvedState(): CubeStateArray {
  return [
    [0, 0, 0, 0, 0, 0, 0, 0, 0], // U - white
    [1, 1, 1, 1, 1, 1, 1, 1, 1], // R - red
    [2, 2, 2, 2, 2, 2, 2, 2, 2], // F - green
    [3, 3, 3, 3, 3, 3, 3, 3, 3], // D - yellow
    [4, 4, 4, 4, 4, 4, 4, 4, 4], // L - orange
    [5, 5, 5, 5, 5, 5, 5, 5, 5], // B - blue
  ]
}

// Rotate a face 90° clockwise (sticker indices rotate)
function rotateFaceCW(face: number[]): number[] {
  return [face[6], face[3], face[0], face[7], face[4], face[1], face[8], face[5], face[2]]
}


// Deep clone state
function cloneState(state: CubeStateArray): CubeStateArray {
  return state.map((face) => [...face])
}

// Apply a single move to the state
export function applyMove(state: CubeStateArray, move: MoveNotation): CubeStateArray {
  const base = move.replace(/['2]/g, '') as 'R' | 'L' | 'U' | 'D' | 'F' | 'B'
  const isPrime = move.includes("'")
  const isDouble = move.includes('2')

  let result = cloneState(state)

  const doMove = () => {
    const s = cloneState(result)
    switch (base) {
      case 'R':
        result[R] = rotateFaceCW(s[R])
        // Cycle: U→B→D→F (affected stickers)
        result[U][2] = s[F][2]; result[U][5] = s[F][5]; result[U][8] = s[F][8]
        result[B][0] = s[U][8]; result[B][3] = s[U][5]; result[B][6] = s[U][2]
        result[D][2] = s[B][6]; result[D][5] = s[B][3]; result[D][8] = s[B][0]
        result[F][2] = s[D][2]; result[F][5] = s[D][5]; result[F][8] = s[D][8]
        break

      case 'L':
        result[L] = rotateFaceCW(s[L])
        // Cycle: U→F→D→B
        result[F][0] = s[U][0]; result[F][3] = s[U][3]; result[F][6] = s[U][6]
        result[D][0] = s[F][0]; result[D][3] = s[F][3]; result[D][6] = s[F][6]
        result[B][2] = s[D][6]; result[B][5] = s[D][3]; result[B][8] = s[D][0]
        result[U][0] = s[B][8]; result[U][3] = s[B][5]; result[U][6] = s[B][2]
        break

      case 'U':
        result[U] = rotateFaceCW(s[U])
        // Cycle: F→L→B→R (top rows)
        result[R][0] = s[F][0]; result[R][1] = s[F][1]; result[R][2] = s[F][2]
        result[B][0] = s[R][0]; result[B][1] = s[R][1]; result[B][2] = s[R][2]
        result[L][0] = s[B][0]; result[L][1] = s[B][1]; result[L][2] = s[B][2]
        result[F][0] = s[L][0]; result[F][1] = s[L][1]; result[F][2] = s[L][2]
        break

      case 'D':
        result[D] = rotateFaceCW(s[D])
        // Cycle: F→R→B→L (bottom rows)
        result[L][6] = s[F][6]; result[L][7] = s[F][7]; result[L][8] = s[F][8]
        result[B][6] = s[L][6]; result[B][7] = s[L][7]; result[B][8] = s[L][8]
        result[R][6] = s[B][6]; result[R][7] = s[B][7]; result[R][8] = s[B][8]
        result[F][6] = s[R][6]; result[F][7] = s[R][7]; result[F][8] = s[R][8]
        break

      case 'F':
        result[F] = rotateFaceCW(s[F])
        // Cycle: U→R→D→L
        result[R][0] = s[U][6]; result[R][3] = s[U][7]; result[R][6] = s[U][8]
        result[D][0] = s[R][6]; result[D][1] = s[R][3]; result[D][2] = s[R][0]
        result[L][2] = s[D][0]; result[L][5] = s[D][1]; result[L][8] = s[D][2]
        result[U][6] = s[L][8]; result[U][7] = s[L][5]; result[U][8] = s[L][2]
        break

      case 'B':
        result[B] = rotateFaceCW(s[B])
        // Cycle: U→L→D→R
        result[L][0] = s[U][2]; result[L][3] = s[U][1]; result[L][6] = s[U][0]
        result[D][6] = s[L][0]; result[D][7] = s[L][3]; result[D][8] = s[L][6]
        result[R][2] = s[D][8]; result[R][5] = s[D][7]; result[R][8] = s[D][6]
        result[U][0] = s[R][2]; result[U][1] = s[R][5]; result[U][2] = s[R][8]
        break
    }
  }

  if (isPrime) {
    // Counter-clockwise = 3 clockwise
    doMove(); doMove(); doMove()
  } else if (isDouble) {
    doMove(); doMove()
  } else {
    doMove()
  }

  return result
}

// Apply a sequence of moves
export function applyMoves(state: CubeStateArray, moves: MoveNotation[]): CubeStateArray {
  return moves.reduce((s, m) => applyMove(s, m), state)
}

// Check if cube is solved
export function isSolved(state: CubeStateArray): boolean {
  return state.every((face) => face.every((sticker) => sticker === face[0]))
}

// Color index to hex color
export const COLOR_MAP: Record<number, string> = {
  0: '#ffffff', // U - white
  1: '#b71234', // R - red
  2: '#009b48', // F - green
  3: '#ffd500', // D - yellow
  4: '#ff5900', // L - orange
  5: '#0045ad', // B - blue
}

// Color index to face name
export const COLOR_TO_FACE: Record<number, string> = {
  0: 'U', 1: 'R', 2: 'F', 3: 'D', 4: 'L', 5: 'B',
}

// Convert cube state array to facelet string for solver
export function stateToFaceletString(state: CubeStateArray): string {
  const faceLetters = ['U', 'R', 'F', 'D', 'L', 'B']
  return state.map((face) => face.map((c) => faceLetters[c]).join('')).join('')
}

// All possible single moves
export const ALL_MOVES: MoveNotation[] = [
  'R', "R'", 'R2',
  'L', "L'", 'L2',
  'U', "U'", 'U2',
  'D', "D'", 'D2',
  'F', "F'", 'F2',
  'B', "B'", 'B2',
]


// Get the inverse of a move
export function invertMove(move: MoveNotation): MoveNotation {
  if (move.includes("'")) return move.replace("'", '') as MoveNotation
  if (move.includes('2')) return move // double move is its own inverse
  return (move + "'") as MoveNotation
}

// Parse a move string like "R U' F2" into move array
export function parseMoves(moveString: string): MoveNotation[] {
  return moveString.trim().split(/\s+/).filter(Boolean) as MoveNotation[]
}
