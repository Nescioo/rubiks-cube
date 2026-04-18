import { useState, useEffect } from 'react'
import { useCubeStore } from '../store/cubeStore'
import type { MoveNotation } from '../cube/cubeState'
import { stateToFaceletString } from '../cube/moves'
import { initSolver, solveCube } from '../solver/solver'
import Button from './ui/Button'
import MoveButton from './ui/MoveButton'
import MoveHistory from './MoveHistory'
import SolutionPlayer from './SolutionPlayer'
import Timer from './Timer'
import Stats from './Stats'
import { Shuffle, RotateCcw, Undo2, Redo2, Cpu, Loader2, Zap } from 'lucide-react'

const MOVES_CW: MoveNotation[] = ['R', 'L', 'U', 'D', 'F', 'B']
const MOVES_CCW: MoveNotation[] = ["R'", "L'", "U'", "D'", "F'", "B'"]
const MOVES_DOUBLE: MoveNotation[] = ['R2', 'L2', 'U2', 'D2', 'F2', 'B2']

export default function ControlPanel() {
  const scramble = useCubeStore((s) => s.scramble)
  const reset = useCubeStore((s) => s.reset)
  const undo = useCubeStore((s) => s.undo)
  const redo = useCubeStore((s) => s.redo)
  const moveCount = useCubeStore((s) => s.moveCount)
  const isSolved = useCubeStore((s) => s.isSolved)
  const moveHistory = useCubeStore((s) => s.moveHistory)
  const undoneHistory = useCubeStore((s) => s.undoneHistory)
  const scrambleNotation = useCubeStore((s) => s.scrambleNotation)
  const cubeState = useCubeStore((s) => s.cubeState)
  const setSolution = useCubeStore((s) => s.setSolution)

  const [solverReady, setSolverReady] = useState(false)
  const [solving, setSolving] = useState(false)
  const [solverError, setSolverError] = useState<string | null>(null)

  // Init solver on mount
  useEffect(() => {
    initSolver()
      .then(() => setSolverReady(true))
      .catch(() => setSolverError('Çözücü yüklenemedi'))
  }, [])

  const queueMove = (move: MoveNotation) => {
    const fn = (window as unknown as Record<string, unknown>).__cubeQueueMove as
      | ((m: MoveNotation) => void)
      | undefined
    fn?.(move)
  }

  const handleSolve = async () => {
    if (isSolved || solving) return
    setSolving(true)
    setSolverError(null)
    try {
      const facelets = stateToFaceletString(cubeState)
      const solution = await solveCube(facelets)
      setSolution(solution)
    } catch (e) {
      setSolverError(e instanceof Error ? e.message : 'Çözüm bulunamadı')
    } finally {
      setSolving(false)
    }
  }

  const handleAutoSolve = async () => {
    if (isSolved || solving) return
    setSolving(true)
    setSolverError(null)
    try {
      const facelets = stateToFaceletString(cubeState)
      const solution = await solveCube(facelets)
      setSolution(solution)
      // Queue all moves directly — bypasses SolutionPlayer timing issues
      const queueFn = (window as unknown as Record<string, unknown>).__cubeQueueMove as
        | ((m: MoveNotation) => void)
        | undefined
      solution.forEach((move) => queueFn?.(move))
    } catch (e) {
      setSolverError(e instanceof Error ? e.message : 'Çözüm bulunamadı')
    } finally {
      setSolving(false)
    }
  }

  return (
    <div
      className="w-80 flex flex-col h-full"
      style={{
        background: 'var(--bg-secondary)',
        borderLeft: '1px solid var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div
        className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span
          className="text-xs font-bold tracking-[0.15em] uppercase"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-secondary)' }}
        >
          Kontrol
        </span>
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: isSolved ? '#009b48' : 'var(--accent)' }}
          />
          <span
            className="text-[10px] tracking-wider"
            style={{ color: isSolved ? '#009b48' : 'var(--text-muted)' }}
          >
            {isSolved ? 'SOLVED' : 'UNSOLVED'}
          </span>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Timer */}
        <Timer />

        {/* Move counter */}
        <div
          className="px-6 py-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-baseline gap-2">
            <span
              className="text-3xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}
            >
              {moveCount}
            </span>
            <span
              className="text-[10px] tracking-[0.2em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              hamle
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 space-y-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" onClick={scramble}>
              <Shuffle size={12} className="mr-1.5" />
              Karıştır
            </Button>
            <Button variant="secondary" onClick={reset}>
              <RotateCcw size={12} className="mr-1.5" />
              Sıfırla
            </Button>
          </div>

          {/* Solve buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={handleSolve}
              disabled={isSolved || solving || !solverReady}
            >
              {solving ? (
                <Loader2 size={12} className="mr-1.5 animate-spin" />
              ) : !solverReady ? (
                <Loader2 size={12} className="mr-1.5 animate-spin" />
              ) : (
                <Cpu size={12} className="mr-1.5" />
              )}
              {!solverReady ? 'Yükleniyor' : solving ? 'Çözülüyor' : 'Çöz'}
            </Button>
            <Button
              variant="secondary"
              onClick={handleAutoSolve}
              disabled={isSolved || solving || !solverReady}
            >
              <Zap size={12} className="mr-1.5" />
              Oto-Çöz
            </Button>
          </div>

          {solverError && (
            <p className="text-[10px]" style={{ color: '#b71234' }}>
              {solverError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={undo}
              disabled={moveHistory.length === 0}
            >
              <Undo2 size={11} className="mr-1" />
              Geri Al
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={redo}
              disabled={undoneHistory.length === 0}
            >
              İleri Al
              <Redo2 size={11} className="ml-1" />
            </Button>
          </div>
        </div>

        {/* Solution player */}
        <SolutionPlayer />

        {/* Moves grid */}
        <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <p
            className="text-[10px] tracking-[0.2em] uppercase mb-3"
            style={{ color: 'var(--text-muted)' }}
          >
            Hamleler
          </p>

          <div className="grid grid-cols-6 gap-1.5 mb-1.5">
            {MOVES_CW.map((move) => (
              <MoveButton key={move} move={move} onClick={() => queueMove(move)} />
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1.5 mb-1.5">
            {MOVES_CCW.map((move) => (
              <MoveButton key={move} move={move} onClick={() => queueMove(move)} />
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {MOVES_DOUBLE.map((move) => (
              <MoveButton key={move} move={move} onClick={() => queueMove(move)} />
            ))}
          </div>

          <p
            className="text-[9px] mt-3 leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            Klavye: R/L/U/D/F/B tuşları, Shift = ters yön
          </p>
        </div>

        {/* Scramble notation */}
        {scrambleNotation && (
          <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <p
              className="text-[10px] tracking-[0.2em] uppercase mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              Scramble
            </p>
            <p
              className="text-[11px] leading-relaxed break-all"
              style={{
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-secondary)',
                background: 'var(--bg-elevated)',
                padding: '8px 10px',
                border: '1px solid var(--border-subtle)',
                borderRadius: 2,
              }}
            >
              {scrambleNotation}
            </p>
          </div>
        )}

        {/* Move history */}
        <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <p
            className="text-[10px] tracking-[0.2em] uppercase mb-3"
            style={{ color: 'var(--text-muted)' }}
          >
            Geçmiş
          </p>
          <MoveHistory />
        </div>

        {/* Stats */}
        <Stats />
      </div>
    </div>
  )
}
