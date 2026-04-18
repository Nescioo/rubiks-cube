import { useCubeStore } from '../store/cubeStore'
import { motion, AnimatePresence } from 'framer-motion'

// Face colors for notation highlighting
const FACE_COLOR: Record<string, string> = {
  R: '#b71234',
  L: '#ff5900',
  U: '#e8e6f0',
  D: '#ffd500',
  F: '#009b48',
  B: '#0045ad',
}

export default function MoveHistory() {
  const moveHistory = useCubeStore((s) => s.moveHistory)
  const lastMoves = moveHistory.slice(-20) // show last 20 moves

  if (lastMoves.length === 0) {
    return (
      <div
        className="text-center py-4 text-[11px]"
        style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
      >
        Henüz hamle yapılmadı
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <AnimatePresence mode="popLayout">
        {lastMoves.map((move, i) => {
          const base = move.replace(/['2]/g, '')
          const color = FACE_COLOR[base] || 'var(--text-primary)'
          return (
            <motion.span
              key={`${moveHistory.length - lastMoves.length + i}-${move}`}
              initial={{ opacity: 0, scale: 0.8, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-medium"
              style={{
                fontFamily: 'var(--font-mono)',
                color,
                background: 'var(--bg-floating)',
                border: '1px solid var(--border-subtle)',
                minWidth: 24,
                borderRadius: 2,
              }}
            >
              {move}
            </motion.span>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
