import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { RobotSection } from './robotScenes'

export default function RobotDoodleLayer({ section, reducedMotion, paused }: { section: RobotSection; reducedMotion: boolean; paused: boolean }) {
  const [path, setPath] = useState('')

  useEffect(() => {
    if (section !== 'tension' || reducedMotion || paused) {
      setPath('')
      return
    }
    const measure = () => {
      const target = document.querySelector('[data-robot-target="tension-heading"]')
      if (!target) return setPath('')
      const rect = target.getBoundingClientRect()
      const y = Math.min(window.innerHeight - 12, rect.bottom + 8)
      setPath(`M ${rect.left + rect.width * 0.18} ${y} Q ${rect.left + rect.width * 0.52} ${y + 7} ${rect.right - rect.width * 0.08} ${y - 2}`)
    }
    const timer = window.setTimeout(measure, 520)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [section, reducedMotion, paused])

  if (!path) return null
  return (
    <svg className="nambi-doodle" aria-hidden="true">
      <motion.path d={path} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: .85, ease: [0.22, 1, 0.36, 1] }} />
    </svg>
  )
}
