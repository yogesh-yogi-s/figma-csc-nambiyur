import { Pause, Play, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import RobotCanvas from './RobotCanvas'
import RobotDoodleLayer from './RobotDoodleLayer'
import RobotFallback from './RobotFallback'
import { robotScenes } from './robotScenes'
import { useRobotDirector } from './useRobotDirector'
import './robot.css'

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export default function RobotGuide() {
  const reducedMotion = Boolean(useReducedMotion())
  const { activeSection, sectionProgress, idle, formActive, pointer } = useRobotDirector()
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const [paused, setPaused] = useState(() => localStorage.getItem('csc-nambi-paused') === 'true')
  const [helperOpen, setHelperOpen] = useState(false)
  const [reaction, setReaction] = useState(0)
  const [webglLost, setWebglLost] = useState(() => !canUseWebGL())
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')
  const [introPhase, setIntroPhase] = useState<'behind' | 'front' | 'settled'>(reducedMotion ? 'settled' : 'behind')
  const scene = robotScenes[activeSection]

  useEffect(() => {
    const media = window.matchMedia('(max-width: 700px)')
    const update = () => setMobile(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (reducedMotion) return setIntroPhase('settled')
    const front = window.setTimeout(() => setIntroPhase('front'), 1100)
    const settled = window.setTimeout(() => setIntroPhase('settled'), 2050)
    return () => { window.clearTimeout(front); window.clearTimeout(settled) }
  }, [reducedMotion])

  useEffect(() => setHelperOpen(false), [activeSection])

  const position = useMemo(() => {
    if (activeSection === 'hero' && introPhase === 'behind') return { x: mobile ? .62 : .59, y: mobile ? .45 : .43, scale: .58 }
    if (activeSection === 'hero' && introPhase === 'front') return { x: mobile ? .69 : .66, y: mobile ? .54 : .52, scale: .86 }
    let x = mobile ? scene.mobileX : scene.x
    let y = mobile ? scene.mobileY : scene.y
    if (activeSection === 'journey' && !mobile) x = .18 + sectionProgress * .62
    if (formActive && activeSection === 'contact') {
      x = mobile ? .85 : .94
      y = mobile ? .3 : .2
    }
    if (idle && !paused && !reducedMotion && !formActive && activeSection !== 'footer') {
      x += x > .5 ? -.028 : .028
      y -= .02
    }
    return { x, y, scale: scene.scale * (mobile ? .76 : 1) }
  }, [activeSection, formActive, idle, introPhase, mobile, paused, reducedMotion, scene, sectionProgress])

  const togglePaused = () => {
    const next = !paused
    setPaused(next)
    localStorage.setItem('csc-nambi-paused', String(next))
  }

  const activateRobot = () => {
    setReaction((value) => value + 1)
    setHelperOpen(true)
  }

  const focusContact = () => {
    setHelperOpen(false)
    document.querySelector<HTMLInputElement>('#counseling-name')?.focus()
  }

  const linkContent = <>{scene.helper}<span aria-hidden="true">→</span></>

  return (
    <>
      <motion.div
        className={`nambi-guide ${activeSection === 'proof' ? 'on-gold' : ''} ${paused ? 'is-paused' : ''}`}
        initial={false}
        animate={{ left: `${position.x * 100}%`, top: `${position.y * 100}%`, scale: position.scale }}
        transition={{ type: 'spring', stiffness: 95, damping: 20, mass: .8 }}
        transformTemplate={(_, generatedTransform) => `translate(-50%, -50%) ${generatedTransform}`}
        style={{ zIndex: activeSection === 'hero' && introPhase === 'behind' ? 1 : 18 }}
      >
        <div className="nambi-canvas-wrap">
          {webglLost ? (
            <RobotFallback />
          ) : (
            <RobotCanvas
              section={activeSection}
              expression={scene.expression}
              idle={idle}
              paused={paused}
              reducedMotion={reducedMotion}
              pointer={pointer}
              reaction={reaction}
              mobile={mobile}
              visible={visible}
              onContextLost={() => setWebglLost(true)}
            />
          )}
        </div>
        <button className="nambi-hit-target" onClick={activateRobot} aria-label={`Ask Nambi. ${scene.helper}`} />
        <AnimatePresence>
          {helperOpen && (
            <motion.div
              className={`nambi-helper ${position.x > .62 ? 'opens-left' : 'opens-right'}`}
              initial={{ opacity: 0, scale: .92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: .94, y: 5 }}
              role="dialog"
              aria-label="Nambi section helper"
            >
              <button className="nambi-helper-close" onClick={() => setHelperOpen(false)} aria-label="Close Nambi helper"><X size={14} /></button>
              <span className="nambi-helper-label">Nambi suggests</span>
              {activeSection === 'contact' ? (
                <button className="nambi-helper-action" onClick={focusContact}>{linkContent}</button>
              ) : scene.href.startsWith('/') ? (
                <Link className="nambi-helper-action" to={scene.href}>{linkContent}</Link>
              ) : (
                <a className="nambi-helper-action" href={scene.href} onClick={() => setHelperOpen(false)}>{linkContent}</a>
              )}
              <button className="nambi-motion-toggle" onClick={togglePaused}>
                {paused ? <Play size={12} /> : <Pause size={12} />}
                {paused ? 'Resume character motion' : 'Pause character motion'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <RobotDoodleLayer section={activeSection} reducedMotion={reducedMotion} paused={paused} />
    </>
  )
}
