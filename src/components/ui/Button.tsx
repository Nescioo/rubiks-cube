import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

export default function Button({
  children,
  onClick,
  variant = 'secondary',
  size = 'md',
  disabled = false,
  className = '',
}: ButtonProps) {
  const baseStyles = `
    relative inline-flex items-center justify-center
    font-medium cursor-pointer select-none
    transition-colors
  `

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-[11px]',
    md: 'px-4 py-2.5 text-xs',
  }

  const variantStyles = {
    primary: {
      background: 'var(--accent)',
      color: '#0a0a0f',
      border: 'none',
    },
    secondary: {
      background: 'var(--bg-elevated)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-default)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-subtle)',
    },
  }

  const styles = variantStyles[variant]

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${className}`}
      style={{
        ...styles,
        fontFamily: 'var(--font-mono)',
        clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))',
        opacity: disabled ? 0.4 : 1,
      }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      {children}
    </motion.button>
  )
}
