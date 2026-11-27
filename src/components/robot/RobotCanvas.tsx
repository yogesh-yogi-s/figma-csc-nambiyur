import { ContactShadows } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import NambiModel from './NambiModel'
import type { RobotScene, RobotSection } from './robotScenes'

type Props = {
  section: RobotSection
  expression: RobotScene['expression']
  idle: boolean
  paused: boolean
  reducedMotion: boolean
  pointer: MutableRefObject<{ x: number; y: number }>
  reaction: number
  mobile: boolean
  visible: boolean
  introPhase: 'hidden' | 'peek' | 'charge' | 'leap' | 'settled'
  onContextLost: () => void
}

export default function RobotCanvas(props: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.6], fov: 32 }}
      dpr={props.mobile ? [1, 1.2] : [1, 1.5]}
      frameloop={props.paused || props.reducedMotion || !props.visible ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', props.onContextLost, { once: true })}
    >
      <ambientLight intensity={2.15} />
      <directionalLight position={[-3, 4, 5]} color="#f5c36f" intensity={3.1} />
      <directionalLight position={[4, 2, -2]} color="#fafaf9" intensity={1.8} />
      <NambiModel {...props} />
      {!props.mobile && <ContactShadows position={[0, -1.2, 0]} opacity={0.24} scale={3.2} blur={2.8} far={2.4} />}
    </Canvas>
  )
}
