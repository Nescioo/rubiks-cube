import type { MoveNotation } from '../cube/cubeState'
import { parseMoves } from '../cube/moves'

let worker: Worker | null = null

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./solver.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.onerror = () => {
      // Worker crashed — mark as unusable
      worker = null
    }
  }
  return worker
}

// Kick off worker init in background — resolve immediately so UI is unblocked
export function initSolver(): Promise<void> {
  const w = getWorker()
  w.postMessage({ type: 'init' })
  return Promise.resolve()
}

export function solveCube(facelets: string): Promise<MoveNotation[]> {
  return new Promise<MoveNotation[]>((resolve, reject) => {
    try {
      const w = getWorker()

      const timeout = setTimeout(() => {
        w.removeEventListener('message', handler)
        reject(new Error('Çözücü zaman aşımına uğradı'))
      }, 30000)

      const handler = (e: MessageEvent) => {
        if (e.data?.type === 'solve') {
          clearTimeout(timeout)
          w.removeEventListener('message', handler)
          const { solution, success, error } = e.data.payload ?? {}
          if (success && solution) {
            resolve(parseMoves(solution))
          } else {
            reject(new Error(error ?? 'Çözüm bulunamadı'))
          }
        }
      }

      w.addEventListener('message', handler)
      w.postMessage({ type: 'solve', payload: { facelets } })
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)))
    }
  })
}
