import { useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTimer, type TimerPhase } from '../hooks/useTimer'
import { useCubeStore } from '../store/cubeStore'
import {
  addSolveRecord,
  formatTime,
} from '../utils/storage'

// Phase colors
const PHASE_COLORS: Record<TimerPhase, string> = {
  idle: 'var(--text-muted)',
  inspection: '#ffd500',
  ready: '#009b48',
  running: 'var(--text-primary)',
  stopped: 'var(--accent)',
}

export default function Timer() {
  const {
    phase,
    displayTime,
    inspectionTime,
    startInspection,
    startTimer,
    stopTimer,
    resetTimer,
    setPhase,
  } = useTimer()

  const scrambleNotation = useCubeStore((s) => s.scrambleNotation)
  const moveCount = useCubeStore((s) => s.moveCount)
  const isSolved = useCubeStore((s) => s.isSolved)

  // Auto-stop when solved during running phase
  useEffect(() => {
    if (phase === 'running' && isSolved) {
      const finalTime = stopTimer()
      addSolveRecord({
        time: finalTime,
        date: new Date().toISOString(),
        scramble: scrambleNotation,
        moveCount,
      })
    }
  }, [isSolved, phase, stopTimer, scrambleNotation, moveCount])

  // Spacebar handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      e.preventDefault()

      switch (phase) {
        case 'idle':
          startInspection()
          break
        case 'inspection':
          setPhase('ready')
          break
        case 'ready':
          // Will start on key up
          break
        case 'running':
          stopTimer()
          break
        case 'stopped':
          resetTimer()
          break
      }
    },
    [phase, startInspection, stopTimer, resetTimer, setPhase]
  )

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      if (phase === 'ready') {
        startTimer()
      }
    },
    [phase, startTimer]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  const timeColor = PHASE_COLORS[phase]

  // Display text
  let displayText: string
  if (phase === 'inspection') {
    displayText = Math.ceil(inspectionTime / 1000).toString()
  } else if (phase === 'ready') {
    displayText = '0.00'
  } else {
    displayText = formatTime(displayTime)
  }

  // Phase label
  const phaseLabels: Record<TimerPhase, string> = {
    idle: 'Space ile başlat',
    inspection: 'İnceleme',
    ready: 'Bırak',
    running: 'Çözülüyor...',
    stopped: 'Space ile sıfırla',
  }

  return (
    <div
      className="px-6 py-5"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <p
          className="text-[10px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Timer
        </p>
        <span
          className="text-[9px] tracking-wider uppercase"
          style={{ color: timeColor }}
        >
          {phaseLabels[phase]}
        </span>
      </div>

      {/* Timer display */}
      <motion.div
        className="text-center py-3"
        animate={{ color: timeColor }}
        transition={{ duration: 0.2 }}
      >
        <span
          className="text-4xl font-bold tracking-tight tabular-nums"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {displayText}
        </span>
      </motion.div>

      {/* Phase indicator dots */}
      <div className="flex items-center justify-center gap-1.5 mt-1">
        {(['idle', 'inspection', 'ready', 'running', 'stopped'] as TimerPhase[]).map((p) => (
          <div
            key={p}
            className="w-1 h-1 rounded-full transition-colors"
            style={{
              background: p === phase ? timeColor : 'var(--border-default)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
