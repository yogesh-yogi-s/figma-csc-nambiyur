import { Canvas, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { buildHumanoidCloud, Dust, HumanoidPointCloud } from './HumanoidPointCloud'
import './pointHero.css'

const RING_COUNT = 96

function CameraFit() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / size.height
    const distance = Math.max(2.35 / Math.tan(Math.PI / 12), 1.7 / (Math.tan(Math.PI / 12) * aspect))
    camera.position.set(0, -0.15, distance)
    camera.lookAt(0, -0.15, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.height, size.width])
  return null
}

export default function PointCloudHero() {
  const reducedMotion = Boolean(useReducedMotion())
  const [progress, setProgress] = useState(0)
  const [data, setData] = useState<Awaited<ReturnType<typeof buildHumanoidCloud>> | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    let built: Awaited<ReturnType<typeof buildHumanoidCloud>> | null = null
    const controller = new AbortController()
    buildHumanoidCloud((value) => {
      if (!cancelled) setProgress(value)
    }, controller.signal).then((result) => {
      built = result
      if (cancelled) {
        result.geometry.dispose()
        return
      }
      setProgress(1)
      const hold = reducedMotion ? 0 : 380
      window.setTimeout(() => {
        if (!cancelled) setData(result)
      }, hold)
    }).catch((error) => {
      if (!cancelled && error?.name !== 'AbortError') setFailed(true)
    })
    return () => {
      cancelled = true
      controller.abort()
      built?.geometry.dispose()
    }
  }, [reducedMotion])

  const ring = useMemo(() => Array.from({ length: RING_COUNT }, (_, index) => {
    const angle = (index / RING_COUNT) * Math.PI * 2 - Math.PI / 2
    return { x: Number((92 * Math.cos(angle)).toFixed(2)), y: Number((92 * Math.sin(angle)).toFixed(2)) }
  }), [])

  return (
    <section className={`point-hero ${ready ? 'is-ready' : ''}`} id="top" data-robot-section="hero" data-phase={ready ? 'ready' : 'loading'}>
      <div className="point-stage" aria-hidden="true">
        {data && (
          <Canvas
            camera={{ fov: 30, near: 0.1, far: 100, position: [0, -0.15, 8.77] }}
            dpr={[1, Math.min(window.devicePixelRatio, 2)]}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.setClearColor('#0f110d', 1)
            }}
          >
            <CameraFit />
            <HumanoidPointCloud data={data} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
            <Dust reducedMotion={reducedMotion} />
          </Canvas>
        )}
      </div>

      <div
        className="dot-loader"
        role="progressbar"
        aria-label="Building the 66,000 dots"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          {ring.map((dot, index) => <circle key={index} cx={dot.x} cy={dot.y} r={index / RING_COUNT < progress ? 2.2 : 1.6} data-on={index / RING_COUNT < progress ? '' : undefined} />)}
        </svg>
        <span className="loader-counter">{failed ? '—' : String(Math.round(progress * 100)).padStart(3, '0')}</span>
        <span className="loader-label">{failed ? 'Could not build · Refresh to try again' : '66,000 futures'}</span>
      </div>

      <a className="point-logo" href="./">CSC.</a>
      <h1 className="point-name">CSC Nambiyur</h1>
      <p className="point-tagline">Builds confident digital futures</p>
      <p className="point-hint">Move the light</p>
      <Link className="point-pill" to="/courses">Explore 19 programs →</Link>
    </section>
  )
}
