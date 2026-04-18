import { useState, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import Cube3D from './components/Cube3D'
import ControlPanel from './components/ControlPanel'
import ProposalModal from './components/ProposalModal'
import { useCubeStore } from './store/cubeStore'
import { useKeyboard } from './hooks/useKeyboard'
import { Menu, X } from 'lucide-react'
import './App.css'

function App() {
  const moveCount = useCubeStore((s) => s.moveCount)
  const isSolved = useCubeStore((s) => s.isSolved)
  const [mobilePanel, setMobilePanel] = useState(false)
  const [showProposal, setShowProposal] = useState(false)
  const prevSolvedRef = useRef(false) // initial state is scrambled

  useKeyboard()

  // Show proposal when cube transitions from unsolved → solved
  useEffect(() => {
    if (isSolved && !prevSolvedRef.current && moveCount > 0) {
      const t = setTimeout(() => setShowProposal(true), 700)
      return () => clearTimeout(t)
    }
    prevSolvedRef.current = isSolved
  }, [isSolved])

  return (
    <div className="flex w-full h-screen relative" style={{ background: 'var(--bg-primary)' }}>
      {/* Background atmospheric elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle gradient mesh */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-[0.03]"
          style={{
            background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
            top: '10%',
            left: '20%',
            filter: 'blur(100px)',
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full opacity-[0.02]"
          style={{
            background: 'radial-gradient(circle, #0045ad 0%, transparent 70%)',
            bottom: '10%',
            right: '40%',
            filter: 'blur(80px)',
          }}
        />
        {/* Noise texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          }}
        />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(var(--text-primary) 1px, transparent 1px),
              linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* 3D Canvas Area */}
      <div className="flex-1 relative z-10">
        <Canvas
          camera={{ position: [4.5, 4.5, 4.5], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            gl.setClearColor('#0a0a0f', 0)
          }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[8, 12, 6]} intensity={0.9} />
          <directionalLight position={[-4, -3, -6]} intensity={0.25} />
          <pointLight position={[0, 8, 0]} intensity={0.3} />
          <OrbitControls
            enablePan={false}
            minDistance={5}
            maxDistance={14}
            enableDamping
            dampingFactor={0.08}
            rotateSpeed={0.8}
          />
          <Cube3D />
        </Canvas>

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 md:px-8 py-4 md:py-5 pointer-events-none">
          <div className="flex items-center gap-3">
            <h1
              className="text-xl md:text-2xl font-extrabold tracking-[-0.04em] uppercase"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
            >
              Rubik
            </h1>
            <div className="h-px w-8 md:w-12" style={{ background: 'var(--accent)', opacity: 0.4 }} />
          </div>
          <div className="flex items-center gap-3">
            <span
              className="text-[10px] tracking-[0.2em] uppercase hidden md:block"
              style={{ color: 'var(--text-muted)' }}
            >
              3×3×3
            </span>
            <div
              className="w-2 h-2"
              style={{
                background: isSolved ? '#009b48' : 'var(--accent)',
                clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
              }}
            />
            {/* Mobile menu toggle */}
            <button
              className="md:hidden pointer-events-auto cursor-pointer p-1"
              onClick={() => setMobilePanel(!mobilePanel)}
              style={{ color: 'var(--text-secondary)' }}
            >
              {mobilePanel ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Bottom bar - move counter */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center pb-4 md:pb-6 pointer-events-none">
          <motion.div
            className="px-5 py-2 text-xs tracking-[0.15em] uppercase flex items-center gap-3"
            style={{
              fontFamily: 'var(--font-mono)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-subtle)',
              clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
            }}
            key={moveCount}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{moveCount}</span>
            hamle
          </motion.div>
        </div>

        {/* Corner decorative elements */}
        <div className="absolute top-5 right-5 pointer-events-none hidden md:block">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.12 }}>
            <path d="M0 0h24v1H1v23H0z" fill="var(--text-primary)" />
          </svg>
        </div>
        <div className="absolute bottom-5 left-5 pointer-events-none hidden md:block">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.12 }}>
            <path d="M0 23h24v1H0zM23 0h1v24h-1z" fill="var(--text-primary)" />
          </svg>
        </div>
      </div>

      {/* Desktop Right Panel */}
      <div className="hidden md:block z-20">
        <ControlPanel />
      </div>

      {/* Mobile Panel Overlay */}
      <AnimatePresence>
        {mobilePanel && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0"
              style={{ background: 'rgba(0,0,0,0.6)' }}
              onClick={() => setMobilePanel(false)}
            />
            {/* Panel */}
            <motion.div
              className="absolute right-0 top-0 bottom-0"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <ControlPanel />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProposalModal isOpen={showProposal} onClose={() => setShowProposal(false)} />
    </div>
  )
}

export default App
