import { useMemo, useRef, useCallback, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Cubie from './Cubie'
import { useCubeStore } from '../store/cubeStore'
import { COLOR_MAP, U, R, F, D, L, B } from '../cube/moves'
import type { MoveNotation } from '../cube/cubeState'

const INTERNAL_COLOR = '#1a1a25'
const ANIMATION_SPEED = 10 // radians per second

interface MoveInfo {
  axis: 'x' | 'y' | 'z'
  axisIndex: 0 | 1 | 2
  layer: number
  angle: number
}

function getMoveInfo(move: MoveNotation): MoveInfo {
  const base = move.replace(/['2]/g, '')
  const isPrime = move.includes("'")
  const isDouble = move.includes('2')
  const baseAngle = isDouble ? Math.PI : Math.PI / 2
  let dir = isPrime ? 1 : -1
  if (isDouble) dir = 1

  switch (base) {
    case 'R': return { axis: 'x', axisIndex: 0, layer: 1, angle: dir * baseAngle }
    case 'L': return { axis: 'x', axisIndex: 0, layer: -1, angle: -dir * baseAngle }
    case 'U': return { axis: 'y', axisIndex: 1, layer: 1, angle: dir * baseAngle }
    case 'D': return { axis: 'y', axisIndex: 1, layer: -1, angle: -dir * baseAngle }
    case 'F': return { axis: 'z', axisIndex: 2, layer: 1, angle: dir * baseAngle }
    case 'B': return { axis: 'z', axisIndex: 2, layer: -1, angle: -dir * baseAngle }
    default: return { axis: 'y', axisIndex: 1, layer: 1, angle: Math.PI / 2 }
  }
}

function getCubieFaceColors(
  state: number[][], gx: number, gy: number, gz: number
): string[] {
  const rc = gx === 1 ? COLOR_MAP[state[R][(1 - gy) * 3 + (1 - gz)]] : INTERNAL_COLOR
  const lc = gx === -1 ? COLOR_MAP[state[L][(1 - gy) * 3 + (gz + 1)]] : INTERNAL_COLOR
  const uc = gy === 1 ? COLOR_MAP[state[U][(1 - gz) * 3 + (gx + 1)]] : INTERNAL_COLOR
  const dc = gy === -1 ? COLOR_MAP[state[D][(gz + 1) * 3 + (gx + 1)]] : INTERNAL_COLOR
  const fc = gz === 1 ? COLOR_MAP[state[F][(1 - gy) * 3 + (gx + 1)]] : INTERNAL_COLOR
  const bc = gz === -1 ? COLOR_MAP[state[B][(1 - gy) * 3 + (1 - gx)]] : INTERNAL_COLOR
  return [rc, lc, uc, dc, fc, bc]
}

export default function Cube3D() {
  const cubeState = useCubeStore((s) => s.cubeState)
  const doMove = useCubeStore((s) => s.doMove)
  const setAnimating = useCubeStore((s) => s.setAnimating)

  // All animation state lives in refs to avoid React/useFrame sync issues
  const animMoveRef = useRef<MoveNotation | null>(null)
  const animInfoRef = useRef<MoveInfo | null>(null)
  const animProgressRef = useRef(0)
  const moveQueueRef = useRef<MoveNotation[]>([])
  const animGroupRef = useRef<THREE.Group>(null)

  // React state only used to trigger re-renders for cubie splitting
  const [renderMove, setRenderMove] = useState<MoveNotation | null>(null)

  const startNextMove = useCallback(() => {
    if (moveQueueRef.current.length === 0) {
      animMoveRef.current = null
      animInfoRef.current = null
      setAnimating(false)
      setRenderMove(null)
      return
    }

    const move = moveQueueRef.current.shift()!
    const info = getMoveInfo(move)

    // Set refs immediately (useFrame sees these instantly)
    animMoveRef.current = move
    animInfoRef.current = info
    animProgressRef.current = 0
    setAnimating(true)

    // Trigger React re-render for cubie splitting
    setRenderMove(move)
  }, [setAnimating])

  // Stable ref for startNextMove so useFrame always has the latest
  const startNextMoveRef = useRef(startNextMove)
  startNextMoveRef.current = startNextMove

  // Stable ref for doMove
  const doMoveRef = useRef(doMove)
  doMoveRef.current = doMove

  // Queue a move
  const queueMove = useCallback((move: MoveNotation) => {
    moveQueueRef.current.push(move)
    // Start processing if not already animating
    if (!animMoveRef.current) {
      startNextMoveRef.current()
    }
  }, [])

  // Expose queueMove globally
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__cubeQueueMove = queueMove
    return () => {
      delete (window as unknown as Record<string, unknown>).__cubeQueueMove
    }
  }, [queueMove])

  // Animation loop - reads from refs only (no stale closure issues)
  useFrame((_, delta) => {
    const info = animInfoRef.current
    const group = animGroupRef.current
    if (!info || !group) return

    const target = info.angle
    animProgressRef.current += Math.sign(target) * ANIMATION_SPEED * delta

    // Check if done
    const done = Math.sign(target) > 0
      ? animProgressRef.current >= target
      : animProgressRef.current <= target

    if (done) {
      animProgressRef.current = target
    }

    // Apply rotation
    group.rotation.set(0, 0, 0)
    switch (info.axis) {
      case 'x': group.rotation.x = animProgressRef.current; break
      case 'y': group.rotation.y = animProgressRef.current; break
      case 'z': group.rotation.z = animProgressRef.current; break
    }

    if (done) {
      // Reset rotation
      group.rotation.set(0, 0, 0)

      // Clear isAnimating flag BEFORE calling doMove so the guard inside doMove passes
      useCubeStore.getState().setAnimating(false)

      // Apply move to state
      const currentMove = animMoveRef.current
      if (currentMove) {
        doMoveRef.current(currentMove)
      }

      // Clear current animation BEFORE starting next
      animMoveRef.current = null
      animInfoRef.current = null

      // Start next move on next microtask (allows React to process state update)
      Promise.resolve().then(() => {
        startNextMoveRef.current()
      })
    }
  })

  // Determine animated layer from React state (for rendering)
  const animInfo = renderMove ? getMoveInfo(renderMove) : null

  // Build cubie data
  const allCubies = useMemo(() => {
    const result: {
      pos: [number, number, number]
      colors: string[]
      key: string
    }[] = []
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue
          result.push({
            pos: [x, y, z],
            colors: getCubieFaceColors(cubeState, x, y, z),
            key: `${x},${y},${z}`,
          })
        }
      }
    }
    return result
  }, [cubeState])

  // Split cubies
  const animatedCubies = animInfo
    ? allCubies.filter((c) => c.pos[animInfo.axisIndex] === animInfo.layer)
    : []
  const staticCubies = animInfo
    ? allCubies.filter((c) => c.pos[animInfo.axisIndex] !== animInfo.layer)
    : allCubies

  return (
    <>
      <group ref={animGroupRef}>
        {animatedCubies.map(({ pos, colors, key }) => (
          <Cubie key={key} position={pos} faceColors={colors} />
        ))}
      </group>
      <group>
        {staticCubies.map(({ pos, colors, key }) => (
          <Cubie key={key} position={pos} faceColors={colors} />
        ))}
      </group>
    </>
  )
}
