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
  const [introPhase, setIntroPhase] = useState<'hidden' | 'peek' | 'charge' | 'leap' | 'settled'>(reducedMotion ? 'settled' : 'hidden')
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
    const peek = window.setTimeout(() => setIntroPhase('peek'), 280)
    const charge = window.setTimeout(() => setIntroPhase('charge'), 1120)
    const leap = window.setTimeout(() => setIntroPhase('leap'), 1880)
    const settled = window.setTimeout(() => setIntroPhase('settled'), 3150)
    return () => {
      window.clearTimeout(peek)
      window.clearTimeout(charge)
      window.clearTimeout(leap)
      window.clearTimeout(settled)
    }
  }, [reducedMotion])

  useEffect(() => setHelperOpen(false), [activeSection])

  const position = useMemo(() => {
    if (activeSection === 'hero' && introPhase === 'hidden') return { x: .5, y: .47, scale: .18 }
    if (activeSection === 'hero' && introPhase === 'peek') return { x: mobile ? .52 : .57, y: mobile ? .43 : .4, scale: .62 }
    if (activeSection === 'hero' && introPhase === 'charge') return { x: mobile ? .57 : .61, y: mobile ? .44 : .41, scale: .74 }
    if (activeSection === 'hero' && introPhase === 'leap') return { x: mobile ? .64 : .68, y: mobile ? .56 : .52, scale: 1.12 }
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
    return { x, y, scale: scene.scale * (mobile ? .9 : 1) }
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
        className={`nambi-guide intro-${introPhase} ${activeSection === 'proof' ? 'on-gold' : ''} ${paused ? 'is-paused' : ''}`}
        initial={false}
        animate={{
          left: `${position.x * 100}%`,
          top: `${position.y * 100}%`,
          scale: position.scale,
          opacity: introPhase === 'hidden' ? 0 : 1,
          rotate: introPhase === 'peek' ? -8 : introPhase === 'charge' ? 5 : introPhase === 'leap' ? -4 : 0,
        }}
        transition={introPhase === 'settled'
          ? { type: 'spring', stiffness: 78, damping: 18, mass: .9 }
          : { duration: introPhase === 'leap' ? .72 : .58, ease: [0.22, 1, 0.36, 1] }}
        transformTemplate={(_, generatedTransform) => `translate(-50%, -50%) ${generatedTransform}`}
        style={{ zIndex: activeSection === 'hero' && ['hidden', 'peek', 'charge'].includes(introPhase) ? 1 : 45 }}
      >
        {activeSection === 'hero' && introPhase !== 'settled' && <span className="nambi-cinematic-flare" aria-hidden="true" />}
        {activeSection === 'hero' && introPhase === 'leap' && <span className="nambi-motion-trail" aria-hidden="true" />}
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
              introPhase={introPhase}
              onContextLost={() => setWebglLost(true)}
            />
          )}
        </div>
        <button className="nambi-hit-target" disabled={introPhase !== 'settled'} onClick={activateRobot} aria-label={`Ask Nambi. ${scene.helper}`} />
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
