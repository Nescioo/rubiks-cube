import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import {
  getSolveRecords,
  clearSolveRecords,
  getPersonalBest,
  getAverageOfN,
  formatTime,
  type SolveRecord,
} from '../utils/storage'

export default function Stats() {
  const [records, setRecords] = useState<SolveRecord[]>([])

  // Load records
  useEffect(() => {
    setRecords(getSolveRecords())
  }, [])

  // Re-check periodically (every 2s) for new solves
  useEffect(() => {
    const interval = setInterval(() => {
      setRecords(getSolveRecords())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const handleClear = () => {
    clearSolveRecords()
    setRecords([])
  }

  const pb = getPersonalBest(records)
  const ao5 = getAverageOfN(records, 5)
  const ao12 = getAverageOfN(records, 12)

  const statItems = [
    { label: 'PB', value: pb ? formatTime(pb) : '—' },
    { label: 'Ao5', value: ao5 ? formatTime(ao5) : '—' },
    { label: 'Ao12', value: ao12 ? formatTime(ao12) : '—' },
    { label: 'Toplam', value: records.length.toString() },
  ]

  return (
    <div className="px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-[10px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          İstatistikler
        </p>
        {records.length > 0 && (
          <motion.button
            onClick={handleClear}
            className="cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
            whileHover={{ scale: 1.1, color: '#b71234' }}
            whileTap={{ scale: 0.9 }}
            title="Tüm kayıtları sil"
          >
            <Trash2 size={11} />
          </motion.button>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {statItems.map(({ label, value }) => (
          <div
            key={label}
            className="text-center py-2 px-1"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 2,
            }}
          >
            <p
              className="text-[9px] tracking-wider uppercase mb-1"
              style={{ color: 'var(--text-muted)' }}
            >
              {label}
            </p>
            <p
              className="text-[12px] font-semibold tabular-nums"
              style={{
                fontFamily: 'var(--font-mono)',
                color: label === 'PB' && pb ? '#009b48' : 'var(--text-primary)',
              }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent solves */}
      {records.length > 0 && (
        <>
          <p
            className="text-[9px] tracking-wider uppercase mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Son çözümler
          </p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {records
              .slice(-8)
              .reverse()
              .map((record, i) => (
                <div
                  key={`${record.date}-${i}`}
                  className="flex items-center justify-between px-2 py-1.5 text-[11px]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    background: i === 0 ? 'var(--bg-floating)' : 'transparent',
                    borderRadius: 2,
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    #{records.length - i}
                  </span>
                  <span
                    className="font-medium tabular-nums"
                    style={{
                      color: record.time === pb ? '#009b48' : 'var(--text-primary)',
                    }}
                  >
                    {formatTime(record.time)}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {record.moveCount}m
                  </span>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
