import CubeModule from 'cubejs'

// cubejs is a CJS module that exports the Cube constructor
// Vite may wrap it differently, handle both cases
const Cube = (CubeModule as unknown as { default?: unknown }).default || CubeModule

let initialized = false

self.onmessage = (e: MessageEvent) => {
  const { type, payload } = e.data

  if (type === 'init') {
    try {
      if (!initialized) {
        ;(Cube as { initSolver: () => void }).initSolver()
        initialized = true
      }
      self.postMessage({ type: 'init', payload: { success: true } })
    } catch (error) {
      self.postMessage({
        type: 'init',
        payload: { success: false, error: String(error) },
      })
    }
  }

  if (type === 'solve') {
    try {
      if (!initialized) {
        ;(Cube as { initSolver: () => void }).initSolver()
        initialized = true
      }

      const faceletString = payload.facelets as string
      const cube = (Cube as { fromString: (s: string) => { solve: () => string } }).fromString(faceletString)
      const solution = cube.solve()
      self.postMessage({
        type: 'solve',
        payload: { solution, success: true },
      })
    } catch (error) {
      self.postMessage({
        type: 'solve',
        payload: {
          solution: '',
          success: false,
          error: error instanceof Error ? error.message : String(error),
        },
      })
    }
  }
}
