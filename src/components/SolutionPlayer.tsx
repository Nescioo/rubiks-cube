import { useEffect } from 'react'
import { useCubeStore } from '../store/cubeStore'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
} from 'lucide-react'
import type { MoveNotation } from '../cube/cubeState'

// Face colors for notation highlighting
const FACE_COLOR: Record<string, string> = {
  R: '#b71234',
  L: '#ff5900',
  U: '#e8e6f0',
  D: '#ffd500',
  F: '#009b48',
  B: '#0045ad',
}

export default function SolutionPlayer() {
  const solutionMoves = useCubeStore((s) => s.solutionMoves)
  const solutionIndex = useCubeStore((s) => s.solutionIndex)
  const isPlaying = useCubeStore((s) => s.isPlaying)
  const isAnimating = useCubeStore((s) => s.isAnimating)
  const playSolution = useCubeStore((s) => s.playSolution)
  const pauseSolution = useCubeStore((s) => s.pauseSolution)
  const clearSolution = useCubeStore((s) => s.clearSolution)
  // Auto-play logic
  useEffect(() => {
    if (isPlaying && !isAnimating && solutionIndex < solutionMoves.length) {
      const move = solutionMoves[solutionIndex]
      const queueMove = (window as unknown as Record<string, unknown>).__cubeQueueMove as
        | ((m: MoveNotation) => void)
        | undefined

      // Advance index first, then queue animation (prevents double state update)
      useCubeStore.getState().stepForward()
      queueMove?.(move)
    }

    if (isPlaying && solutionIndex >= solutionMoves.length) {
      pauseSolution()
    }
  }, [isPlaying, isAnimating, solutionIndex, solutionMoves, pauseSolution])

  const handleStepForward = () => {
    if (solutionIndex >= solutionMoves.length || isAnimating) return
    const move = solutionMoves[solutionIndex]
    const queueMove = (window as unknown as Record<string, unknown>).__cubeQueueMove as
      | ((m: MoveNotation) => void)
      | undefined
    // Advance index first, then queue animation
    useCubeStore.getState().stepForward()
    queueMove?.(move)
  }

  const handleStepBackward = () => {
    if (solutionIndex <= 0 || isAnimating) return
    const move = solutionMoves[solutionIndex - 1]
    const invertMove = (m: MoveNotation): MoveNotation => {
      if (m.includes("'")) return m.replace("'", '') as MoveNotation
      if (m.includes('2')) return m
      return (m + "'") as MoveNotation
    }
    const inverse = invertMove(move)
    const queueMove = (window as unknown as Record<string, unknown>).__cubeQueueMove as
      | ((m: MoveNotation) => void)
      | undefined
    // Retreat index first, then queue animation
    useCubeStore.getState().stepBackward()
    queueMove?.(inverse)
  }

  if (solutionMoves.length === 0) return null

  const progress = solutionMoves.length > 0
    ? (solutionIndex / solutionMoves.length) * 100
    : 0

  return (
    <div
      className="px-6 py-4"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-[10px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Çözüm ({solutionMoves.length} hamle)
        </p>
        <button
          onClick={clearSolution}
          className="cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <X size={12} />
        </button>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-1 mb-3 rounded-full overflow-hidden"
        style={{ background: 'var(--bg-floating)' }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'var(--accent)' }}
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-[11px]"
          style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}
        >
          {solutionIndex} / {solutionMoves.length}
        </span>
        {solutionIndex >= solutionMoves.length && (
          <span className="text-[11px]" style={{ color: '#009b48' }}>
            Tamamlandı
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <motion.button
          onClick={handleStepBackward}
          className="p-2 cursor-pointer"
          style={{
            background: 'var(--bg-floating)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
            borderRadius: 4,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={solutionIndex <= 0}
        >
          <SkipBack size={14} />
        </motion.button>

        <motion.button
          onClick={isPlaying ? pauseSolution : playSolution}
          className="p-2.5 cursor-pointer"
          style={{
            background: isPlaying ? 'var(--bg-floating)' : 'var(--accent)',
            border: isPlaying ? '1px solid var(--border-default)' : 'none',
            color: isPlaying ? 'var(--text-primary)' : '#0a0a0f',
            borderRadius: 4,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </motion.button>

        <motion.button
          onClick={handleStepForward}
          className="p-2 cursor-pointer"
          style={{
            background: 'var(--bg-floating)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
            borderRadius: 4,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={solutionIndex >= solutionMoves.length}
        >
          <SkipForward size={14} />
        </motion.button>
      </div>

      {/* Solution notation with current highlight */}
      <div className="flex flex-wrap gap-1">
        {solutionMoves.map((move, i) => {
          const base = move.replace(/['2]/g, '')
          const color = FACE_COLOR[base] || 'var(--text-primary)'
          const isCurrent = i === solutionIndex
          const isDone = i < solutionIndex

          return (
            <span
              key={`sol-${i}`}
              className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-medium"
              style={{
                fontFamily: 'var(--font-mono)',
                color: isDone ? 'var(--text-muted)' : isCurrent ? '#0a0a0f' : color,
                background: isCurrent ? 'var(--accent)' : 'var(--bg-floating)',
                border: isCurrent
                  ? '1px solid var(--accent)'
                  : '1px solid var(--border-subtle)',
                minWidth: 22,
                borderRadius: 2,
                opacity: isDone ? 0.5 : 1,
                textDecoration: isDone ? 'line-through' : 'none',
              }}
            >
              {move}
            </span>
          )
        })}
      </div>
    </div>
  )
}
