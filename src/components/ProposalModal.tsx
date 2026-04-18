import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'

interface Particle {
  id: number
  x: number
  color: string
  size: number
  rotation: number
  dx: number
  dur: number
}

function Confetti({ show }: { show: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (!show) return
    setParticles(
      Array.from({ length: 65 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: ['#ffd500', '#ff6b6b', '#4ecdc4', '#ff69b4', '#009b48', '#0045ad', '#ff5900'][
          Math.floor(Math.random() * 7)
        ],
        size: Math.random() * 10 + 5,
        rotation: Math.random() * 360,
        dx: (Math.random() - 0.5) * 140,
        dur: 2 + Math.random() * 1.5,
      }))
    )
  }, [show])

  if (!show) return null

  return (
    <div
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 9999 }}
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ left: `${p.x}%`, top: '-4%', rotate: p.rotation, opacity: 1 }}
          animate={{
            top: '108%',
            left: `calc(${p.x}% + ${p.dx}px)`,
            rotate: p.rotation + 800,
            opacity: 0.8,
          }}
          transition={{ duration: p.dur, ease: 'linear' }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.id % 3 === 0 ? '50%' : p.id % 3 === 1 ? 2 : 0,
          }}
        />
      ))}
    </div>
  )
}

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function ProposalModal({ isOpen, onClose }: Props) {
  const [declinePos, setDeclinePos] = useState({ x: 0, y: 0 })
  const [attempts, setAttempts] = useState(0)
  const [confetti, setConfetti] = useState(false)
  const [accepted, setAccepted] = useState(false)

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setDeclinePos({ x: 0, y: 0 })
      setAttempts(0)
      setAccepted(false)
      setConfetti(false)
    }
  }, [isOpen])

  const handleDeclineHover = () => {
    setDeclinePos({
      x: (Math.random() - 0.5) * 180,
      y: (Math.random() - 0.5) * 180,
    })
    setAttempts((n) => n + 1)
  }

  const handleAccept = () => {
    setAccepted(true)
    setConfetti(true)
    setTimeout(onClose, 4000)
  }

  const declineLabel =
    attempts > 6 ? 'Lütfen? 🥺' : attempts > 4 ? 'Emin misin? 😢' : attempts > 2 ? 'Dur bi...' : 'Hayır'

  const hintText =
    attempts > 6
      ? '❤️ Biliyorum aslında evet demek istiyorsun...'
      : attempts > 4
      ? '💛 Hayır butonu biraz kaçamacı galiba...'
      : '✨ Hmm, buton utangaç...'

  return (
    <>
      <Confetti show={confetti} />
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              background: 'rgba(10, 10, 15, 0.88)',
              backdropFilter: 'blur(14px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.35, opacity: 0, rotateY: -120 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              exit={{ scale: 0.35, opacity: 0, rotateY: 120 }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: 560,
                background: 'var(--bg-elevated)',
                border: '2px solid #ffd500',
                borderRadius: 4,
                padding: 'clamp(2rem, 5vw, 3.5rem)',
                boxShadow:
                  '0 0 0 1px rgba(255,213,0,0.08), 0 0 40px rgba(255,213,0,0.2), 0 0 100px rgba(255,213,0,0.06)',
                overflow: 'hidden',
              }}
            >
              {/* Background sparkles */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                {Array.from({ length: 10 }).map((_, i) => (
                  <motion.div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${(i * 11 + 5) % 100}%`,
                      top: `${(i * 17 + 8) % 100}%`,
                    }}
                    animate={{ y: [-10, 10, -10], opacity: [0.08, 0.22, 0.08] }}
                    transition={{
                      duration: 3.5 + i * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Sparkles size={13} style={{ color: '#ffd500' }} />
                  </motion.div>
                ))}
              </div>

              {/* Corner brackets */}
              {([
                { top: 0, left: 0, borderTop: '3px solid #ffd500', borderLeft: '3px solid #ffd500' },
                { top: 0, right: 0, borderTop: '3px solid #ffd500', borderRight: '3px solid #ffd500' },
                { bottom: 0, left: 0, borderBottom: '3px solid #ffd500', borderLeft: '3px solid #ffd500' },
                {
                  bottom: 0,
                  right: 0,
                  borderBottom: '3px solid #ffd500',
                  borderRight: '3px solid #ffd500',
                },
              ] as React.CSSProperties[]).map((s, i) => (
                <div
                  key={i}
                  style={{ position: 'absolute', width: 22, height: 22, ...s }}
                />
              ))}

              {/* Content */}
              <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                {/* Beating heart */}
                <motion.div
                  style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}
                  animate={{ scale: [1, 1.18, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Heart size={52} fill="#ffd500" color="#ffd500" />
                </motion.div>

                {/* Küp çözüldü badge */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)',
                    fontSize: '0.6rem',
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    marginBottom: '1.25rem',
                  }}
                >
                  ✓ &nbsp; Küp çözüldü — 3×3×3
                </motion.p>

                {/* Main text */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  style={{ marginBottom: '2.25rem' }}
                >
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: '#ffd500',
                      fontSize: 'clamp(1rem, 2.8vw, 1.4rem)',
                      fontWeight: 700,
                      lineHeight: 1.65,
                      letterSpacing: '-0.015em',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Bu rubik küpü çözdüğün gibi zamanla birbirimizi çözmeli bir hikayeye var mısın
                  </h2>
                  <motion.p
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: '#ffd500',
                      fontSize: 'clamp(1.15rem, 3.2vw, 1.6rem)',
                      fontWeight: 800,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    benimle çıkar mısın :)))
                  </motion.p>
                </motion.div>

                {/* Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.48 }}
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    minHeight: 72,
                  }}
                >
                  {/* Evet */}
                  <motion.button
                    onClick={handleAccept}
                    disabled={accepted}
                    whileHover={{ scale: accepted ? 1 : 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '0.7rem 1.8rem',
                      background: '#ffd500',
                      color: '#0a0a0f',
                      border: 'none',
                      borderRadius: 2,
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      cursor: accepted ? 'default' : 'pointer',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    <Heart size={16} fill="#0a0a0f" color="#0a0a0f" />
                    {accepted ? 'Teşekkürler! 💕' : 'Evet! 💕'}
                  </motion.button>

                  {/* Hayır — kaçar */}
                  <motion.button
                    onMouseEnter={handleDeclineHover}
                    onTouchStart={handleDeclineHover}
                    onClick={handleDeclineHover}
                    animate={{ x: declinePos.x, y: declinePos.y }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    style={{
                      padding: '0.7rem 1.8rem',
                      background: 'transparent',
                      color: 'rgba(255,213,0,0.7)',
                      border: '1.5px solid rgba(255,213,0,0.3)',
                      borderRadius: 2,
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {declineLabel}
                  </motion.button>
                </motion.div>

                {/* Hint */}
                <AnimatePresence>
                  {attempts > 0 && !accepted && (
                    <motion.p
                      key={Math.min(attempts, 3)}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{
                        marginTop: '1.25rem',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.65rem',
                        color: 'rgba(255,213,0,0.55)',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {hintText}
                    </motion.p>
                  )}
                  {accepted && (
                    <motion.p
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{
                        marginTop: '1.25rem',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1rem',
                        color: '#009b48',
                        fontWeight: 600,
                      }}
                    >
                      Yeni bir hikaye başlıyor... 🌟
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
