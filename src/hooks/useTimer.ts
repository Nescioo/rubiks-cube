import { useState, useRef, useCallback, useEffect } from 'react'

export type TimerPhase = 'idle' | 'inspection' | 'ready' | 'running' | 'stopped'

export function useTimer() {
  const [phase, setPhase] = useState<TimerPhase>('idle')
  const [displayTime, setDisplayTime] = useState(0) // ms
  const [inspectionTime, setInspectionTime] = useState(15000) // 15s countdown
  const startTimeRef = useRef(0)
  const rafRef = useRef<number>(0)
  const inspectionIntervalRef = useRef<ReturnType<typeof setInterval>>(0)

  const tick = useCallback(() => {
    const now = performance.now()
    setDisplayTime(now - startTimeRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const startInspection = useCallback(() => {
    setPhase('inspection')
    setInspectionTime(15000)
    setDisplayTime(0)

    let remaining = 15000
    const start = performance.now()

    inspectionIntervalRef.current = setInterval(() => {
      remaining = 15000 - (performance.now() - start)
      if (remaining <= 0) {
        remaining = 0
        clearInterval(inspectionIntervalRef.current)
        // Auto-start timer
        setPhase('running')
        startTimeRef.current = performance.now()
        rafRef.current = requestAnimationFrame(tick)
      }
      setInspectionTime(Math.max(0, remaining))
    }, 50)
  }, [tick])

  const startTimer = useCallback(() => {
    clearInterval(inspectionIntervalRef.current)
    setPhase('running')
    startTimeRef.current = performance.now()
    setDisplayTime(0)
    rafRef.current = requestAnimationFrame(tick)
  }, [tick])

  const stopTimer = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    clearInterval(inspectionIntervalRef.current)
    const finalTime = performance.now() - startTimeRef.current
    setDisplayTime(finalTime)
    setPhase('stopped')
    return finalTime
  }, [])

  const resetTimer = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    clearInterval(inspectionIntervalRef.current)
    setPhase('idle')
    setDisplayTime(0)
    setInspectionTime(15000)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current)
      clearInterval(inspectionIntervalRef.current)
    }
  }, [])

  return {
    phase,
    displayTime,
    inspectionTime,
    startInspection,
    startTimer,
    stopTimer,
    resetTimer,
    setPhase,
  }
}
