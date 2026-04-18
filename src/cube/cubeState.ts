// Standard Rubik's cube face colors
export const FACE_COLORS: Record<string, string> = {
  U: '#ffffff', // white - top
  D: '#ffd500', // yellow - bottom
  F: '#009b48', // green - front
  B: '#0045ad', // blue - back
  R: '#b71234', // red - right
  L: '#ff5900', // orange - left
}

// Internal color for faces not visible (inside)
export const INTERNAL_COLOR = '#1a1a25'

// Face index order for Three.js BoxGeometry: +X, -X, +Y, -Y, +Z, -Z
// Maps to: R, L, U, D, F, B
export type FaceName = 'U' | 'D' | 'F' | 'B' | 'R' | 'L'

// A cubie's position in the cube grid (-1, 0, 1 for each axis)
export interface CubiePosition {
  x: number // -1=L, 0=center, 1=R
  y: number // -1=D, 0=center, 1=U
  z: number // -1=B, 0=center, 1=F
}

// Determine which face color a cubie shows on each side
export function getCubieFaceColors(pos: CubiePosition): string[] {
  // Three.js BoxGeometry face order: +X(R), -X(L), +Y(U), -Y(D), +Z(F), -Z(B)
  return [
    pos.x === 1 ? FACE_COLORS.R : INTERNAL_COLOR,  // +X = Right
    pos.x === -1 ? FACE_COLORS.L : INTERNAL_COLOR,  // -X = Left
    pos.y === 1 ? FACE_COLORS.U : INTERNAL_COLOR,  // +Y = Up
    pos.y === -1 ? FACE_COLORS.D : INTERNAL_COLOR,  // -Y = Down
    pos.z === 1 ? FACE_COLORS.F : INTERNAL_COLOR,  // +Z = Front
    pos.z === -1 ? FACE_COLORS.B : INTERNAL_COLOR,  // -Z = Back
  ]
}

// Generate all 26 cubie positions (excluding center piece at 0,0,0)
export function generateCubiePositions(): CubiePosition[] {
  const positions: CubiePosition[] = []
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue // skip internal center
        positions.push({ x, y, z })
      }
    }
  }
  return positions
}

// The 54-facelet string representation (for solver compatibility)
// Order: U1-U9, R1-R9, F1-F9, D1-D9, L1-L9, B1-B9
export type FaceletString = string

// Solved state facelet string
export const SOLVED_STATE = 'UUUUUUUUURRRRRRRRR FFFFFFFFFDDDDDDDDLLLLLLLLLBBBBBBBBB'

// Move notation
export type MoveNotation =
  | 'R' | "R'" | 'R2'
  | 'L' | "L'" | 'L2'
  | 'U' | "U'" | 'U2'
  | 'D' | "D'" | 'D2'
  | 'F' | "F'" | 'F2'
  | 'B' | "B'" | 'B2'
