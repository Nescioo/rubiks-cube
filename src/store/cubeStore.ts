import { create } from 'zustand'
import type { MoveNotation } from '../cube/cubeState'
import {
  createSolvedState,
  applyMove,
  isSolved,
  type CubeStateArray,
  invertMove,
} from '../cube/moves'
import { generateScramble, formatMoves } from '../cube/scramble'

interface CubeStore {
  // Cube state
  cubeState: CubeStateArray
  moveHistory: MoveNotation[]
  undoneHistory: MoveNotation[]
  moveCount: number
  isSolved: boolean
  isAnimating: boolean
  currentMove: MoveNotation | null
  scrambleNotation: string

  // Actions
  doMove: (move: MoveNotation) => void
  undo: () => void
  redo: () => void
  scramble: () => void
  reset: () => void
  setAnimating: (animating: boolean) => void
  setCurrentMove: (move: MoveNotation | null) => void

  // Solution playback
  solutionMoves: MoveNotation[]
  solutionIndex: number
  isPlaying: boolean
  setSolution: (moves: MoveNotation[]) => void
  playSolution: () => void
  pauseSolution: () => void
  stepForward: () => void
  stepBackward: () => void
  clearSolution: () => void
}

// Build initial scrambled state
function createInitialState() {
  const moves = generateScramble()
  let state = createSolvedState()
  for (const m of moves) state = applyMove(state, m)
  return { cubeState: state, moveHistory: moves, scrambleNotation: formatMoves(moves) }
}

const initial = createInitialState()

export const useCubeStore = create<CubeStore>((set, get) => ({
  cubeState: initial.cubeState,
  moveHistory: [],
  undoneHistory: [],
  moveCount: 0,
  isSolved: false,
  isAnimating: false,
  currentMove: null,
  scrambleNotation: initial.scrambleNotation,

  solutionMoves: [],
  solutionIndex: 0,
  isPlaying: false,

  doMove: (move: MoveNotation) => {
    const state = get()
    if (state.isAnimating) return
    const newState = applyMove(state.cubeState, move)
    set({
      cubeState: newState,
      moveHistory: [...state.moveHistory, move],
      undoneHistory: [],
      moveCount: state.moveCount + 1,
      isSolved: isSolved(newState),
    })
  },

  undo: () => {
    const state = get()
    if (state.moveHistory.length === 0 || state.isAnimating) return
    const lastMove = state.moveHistory[state.moveHistory.length - 1]
    const inverse = invertMove(lastMove)
    const newState = applyMove(state.cubeState, inverse)
    set({
      cubeState: newState,
      moveHistory: state.moveHistory.slice(0, -1),
      undoneHistory: [...state.undoneHistory, lastMove],
      moveCount: state.moveCount + 1,
      isSolved: isSolved(newState),
      currentMove: inverse,
    })
  },

  redo: () => {
    const state = get()
    if (state.undoneHistory.length === 0 || state.isAnimating) return
    const move = state.undoneHistory[state.undoneHistory.length - 1]
    const newState = applyMove(state.cubeState, move)
    set({
      cubeState: newState,
      moveHistory: [...state.moveHistory, move],
      undoneHistory: state.undoneHistory.slice(0, -1),
      moveCount: state.moveCount + 1,
      isSolved: isSolved(newState),
      currentMove: move,
    })
  },

  scramble: () => {
    const state = get()
    if (state.isAnimating) return
    const moves = generateScramble()
    let newState = createSolvedState()
    for (const m of moves) {
      newState = applyMove(newState, m)
    }
    set({
      cubeState: newState,
      moveHistory: [],
      undoneHistory: [],
      moveCount: 0,
      isSolved: false,
      scrambleNotation: formatMoves(moves),
      solutionMoves: [],
      solutionIndex: 0,
      isPlaying: false,
    })
  },

  reset: () => {
    get().scramble()
  },

  setAnimating: (animating: boolean) => set({ isAnimating: animating }),
  setCurrentMove: (move: MoveNotation | null) => set({ currentMove: move }),

  setSolution: (moves: MoveNotation[]) => set({
    solutionMoves: moves,
    solutionIndex: 0,
    isPlaying: false,
  }),

  playSolution: () => set({ isPlaying: true }),
  pauseSolution: () => set({ isPlaying: false }),

  stepForward: () => {
    const state = get()
    if (state.solutionIndex >= state.solutionMoves.length) return
    // Only advance the index — cubeState is updated by the animation system via doMove
    set({ solutionIndex: state.solutionIndex + 1 })
  },

  stepBackward: () => {
    const state = get()
    if (state.solutionIndex <= 0) return
    // Only retreat the index — cubeState is updated by the animation system via doMove
    set({ solutionIndex: state.solutionIndex - 1 })
  },

  clearSolution: () => set({
    solutionMoves: [],
    solutionIndex: 0,
    isPlaying: false,
  }),
}))
