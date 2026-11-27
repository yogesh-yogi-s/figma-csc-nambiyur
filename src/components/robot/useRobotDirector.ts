import { useEffect, useRef, useState } from 'react'
import { isRobotSection, type RobotSection } from './robotScenes'

export function useRobotDirector() {
  const [activeSection, setActiveSection] = useState<RobotSection>('hero')
  const [sectionProgress, setSectionProgress] = useState(0)
  const [idle, setIdle] = useState(false)
  const [formActive, setFormActive] = useState(false)
  const pointer = useRef({ x: 0, y: 0 })
  const lastActivity = useRef(performance.now())

  useEffect(() => {
    const ratios = new Map<Element, number>()
    let sectionTimer = 0
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => ratios.set(entry.target, entry.intersectionRatio))
        const winner = [...ratios.entries()]
          .filter(([element]) => element.getBoundingClientRect().top < window.innerHeight * 0.72)
          .sort((a, b) => b[1] - a[1])[0]
        const value = winner?.[0].getAttribute('data-robot-section')
        if (value && isRobotSection(value)) {
          window.clearTimeout(sectionTimer)
          sectionTimer = window.setTimeout(() => setActiveSection(value), 120)
        }
      },
      { threshold: [0.12, 0.28, 0.45, 0.62, 0.8] },
    )

    document.querySelectorAll('[data-robot-section]').forEach((section) => observer.observe(section))
    return () => {
      window.clearTimeout(sectionTimer)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const section = document.querySelector(`[data-robot-section="${activeSection}"]`)
        if (!section) return
        const rect = section.getBoundingClientRect()
        const travel = Math.max(rect.height - window.innerHeight * 0.45, 1)
        setSectionProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.55 - rect.top) / travel)))
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [activeSection])

  useEffect(() => {
    let idleTimer = 0
    const markActive = () => {
      lastActivity.current = performance.now()
      setIdle(false)
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => setIdle(true), 3800)
    }
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1)
      markActive()
    }
    const onFocus = (event: FocusEvent) => setFormActive(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)
    const onBlur = () => setFormActive(false)

    markActive()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', markActive, { passive: true })
    window.addEventListener('keydown', markActive)
    window.addEventListener('touchstart', markActive, { passive: true })
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    return () => {
      window.clearTimeout(idleTimer)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', markActive)
      window.removeEventListener('keydown', markActive)
      window.removeEventListener('touchstart', markActive)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
    }
  }, [])

  return { activeSection, sectionProgress, idle, formActive, pointer }
}
