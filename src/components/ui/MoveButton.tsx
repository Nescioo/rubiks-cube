import { motion } from 'framer-motion'
import type { MoveNotation } from '../../cube/cubeState'

// Color accents for each face
const FACE_ACCENT: Record<string, string> = {
  R: '#b71234',
  L: '#ff5900',
  U: '#ffffff',
  D: '#ffd500',
  F: '#009b48',
  B: '#0045ad',
}

interface MoveButtonProps {
  move: MoveNotation
  onClick: () => void
}

export default function MoveButton({ move, onClick }: MoveButtonProps) {
  const base = move.replace(/['2]/g, '')
  const accentColor = FACE_ACCENT[base] || 'var(--text-primary)'
  const isPrime = move.includes("'")

  return (
    <motion.button
      onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer select-none"
      style={{
        width: '100%',
        height: 36,
        background: 'var(--bg-floating)',
        border: '1px solid var(--border-subtle)',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        fontWeight: isPrime ? 400 : 600,
        color: accentColor,
        clipPath: 'polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))',
      }}
      whileHover={{
        scale: 1.08,
        borderColor: accentColor,
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 600, damping: 25 }}
    >
      {/* Tiny accent dot */}
      <div
        className="absolute top-1 right-1.5 w-1 h-1 rounded-full"
        style={{ background: accentColor, opacity: 0.5 }}
      />
      {move}
    </motion.button>
  )
}
