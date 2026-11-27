import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Group, MathUtils } from 'three'
import NambiFace from './NambiFace'
import type { RobotScene, RobotSection } from './robotScenes'

type Props = {
  section: RobotSection
  expression: RobotScene['expression']
  idle: boolean
  paused: boolean
  reducedMotion: boolean
  pointer: React.MutableRefObject<{ x: number; y: number }>
  reaction: number
  mobile: boolean
  introPhase: 'hidden' | 'peek' | 'charge' | 'leap' | 'settled'
}

const graphite = '#29292f'
const dark = '#050506'
const metal = '#d6d1c7'
const amber = '#f59e0b'

export default function NambiModel({ section, expression, idle, paused, reducedMotion, pointer, reaction, mobile, introPhase }: Props) {
  const root = useRef<Group>(null)
  const head = useRef<Group>(null)
  const eyes = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftFoot = useRef<Group>(null)
  const rightFoot = useRef<Group>(null)
  const antenna = useRef<Group>(null)
  const lastReaction = useRef(reaction)
  const reactionStarted = useRef(0)

  useFrame(({ clock }, delta) => {
    if (!root.current || !head.current || !eyes.current || !leftArm.current || !rightArm.current || !leftFoot.current || !rightFoot.current || !antenna.current) return
    const t = clock.elapsedTime
    const motion = paused || reducedMotion ? 0 : 1
    if (lastReaction.current !== reaction) {
      lastReaction.current = reaction
      reactionStarted.current = t
    }
    const reactionWave = Math.max(0, 1 - (t - reactionStarted.current) / 1.1)
    const bob = motion * (idle ? Math.sin(t * 1.7) * 0.05 : Math.sin(t * 2.2) * 0.025)
    root.current.position.y = MathUtils.damp(root.current.position.y, bob, 5, delta)
    root.current.rotation.z = MathUtils.damp(root.current.rotation.z, idle ? Math.sin(t * 0.8) * 0.025 : 0, 4, delta)

    const follow = mobile || reducedMotion || paused ? 0 : 1
    head.current.rotation.y = MathUtils.damp(head.current.rotation.y, pointer.current.x * 0.2 * follow, 5, delta)
    head.current.rotation.x = MathUtils.damp(head.current.rotation.x, -pointer.current.y * 0.11 * follow, 5, delta)
    eyes.current.position.x = MathUtils.damp(eyes.current.position.x, pointer.current.x * 0.035 * follow, 7, delta)
    eyes.current.position.y = MathUtils.damp(eyes.current.position.y, pointer.current.y * 0.022 * follow, 7, delta)
    antenna.current.rotation.z = MathUtils.damp(antenna.current.rotation.z, motion * Math.sin(t * 1.25) * 0.11, 4, delta)

    let leftTarget = 0.15
    let rightTarget = -0.15
    let headTilt = 0
    if (section === 'hero' && introPhase !== 'settled') {
      const cinematic = introPhase === 'peek' ? .35 : introPhase === 'charge' ? .8 : introPhase === 'leap' ? 1 : 0
      leftTarget = 1.15 * cinematic
      rightTarget = -1.15 * cinematic
      headTilt = introPhase === 'peek' ? -.16 : introPhase === 'leap' ? .12 : 0
    }
    if (section === 'tension') {
      leftTarget = 0.4
      rightTarget = -0.4
      headTilt = -0.1
    } else if (section === 'solution') {
      rightTarget = -1.35 + Math.sin(t * 1.7) * 0.12 * motion
    } else if (section === 'programs') {
      leftTarget = 1.05 + Math.sin(t * 2) * 0.1 * motion
    } else if (section === 'journey') {
      leftTarget = Math.sin(t * 4) * 0.45 * motion
      rightTarget = -Math.sin(t * 4) * 0.45 * motion
      leftFoot.current.rotation.x = Math.sin(t * 4) * 0.3 * motion
      rightFoot.current.rotation.x = -Math.sin(t * 4) * 0.3 * motion
    } else if (section === 'proof') {
      rightTarget = -0.85 + Math.sin(t * 4) * 0.3 * motion
      leftTarget = 0.8 - Math.sin(t * 4) * 0.3 * motion
    } else if (section === 'stories') {
      rightTarget = -0.65
      headTilt = 0.12
    } else if (section === 'contact') {
      rightTarget = -1.25
      headTilt = -0.06
    } else if (section === 'footer') {
      headTilt = 0.18
      rightTarget = -0.6
    }

    if (reactionWave > 0) rightTarget = -1.6 + Math.sin((1 - reactionWave) * Math.PI * 5) * 0.45
    leftArm.current.rotation.z = MathUtils.damp(leftArm.current.rotation.z, leftTarget, 6, delta)
    rightArm.current.rotation.z = MathUtils.damp(rightArm.current.rotation.z, rightTarget, 6, delta)
    head.current.rotation.z = MathUtils.damp(head.current.rotation.z, headTilt, 5, delta)
  })

  return (
    <group ref={root} scale={1.12}>
      <group ref={head} position={[0, 0.45, 0]}>
        <RoundedBox args={[1.38, 1.02, 0.86]} radius={0.17} smoothness={5}>
          <meshStandardMaterial color={graphite} roughness={0.52} metalness={0.45} />
        </RoundedBox>
        <RoundedBox position={[0, 0.15, 0.43]} args={[1.18, 0.75, 0.08]} radius={0.13} smoothness={4}>
          <meshStandardMaterial color={dark} roughness={0.25} metalness={0.2} />
        </RoundedBox>
        <mesh position={[-0.68, 0.1, 0]}>
          <boxGeometry args={[0.045, 0.62, 0.7]} />
          <meshStandardMaterial color={metal} metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.68, 0.1, 0]}>
          <boxGeometry args={[0.045, 0.62, 0.7]} />
          <meshStandardMaterial color={metal} metalness={0.8} roughness={0.25} />
        </mesh>
        <NambiFace expression={expression} eyeGroup={eyes} darkMode={section === 'proof'} />
        <group ref={antenna} position={[0.28, 0.57, 0]}>
          <mesh position={[0, 0.18, 0]} rotation={[0, 0, -0.14]}>
            <cylinderGeometry args={[0.025, 0.025, 0.38, 10]} />
            <meshStandardMaterial color={metal} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.045, 0.38, 0]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={1.3} />
          </mesh>
        </group>
      </group>

      <RoundedBox position={[0, -0.55, 0]} args={[0.9, 0.58, 0.62]} radius={0.14} smoothness={4}>
        <meshStandardMaterial color={graphite} roughness={0.55} metalness={0.5} />
      </RoundedBox>
      <mesh position={[0, -0.52, 0.318]}>
        <boxGeometry args={[0.3, 0.05, 0.02]} />
        <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={0.65} />
      </mesh>
      <group position={[0, -0.69, 0.32]}>
        {[-0.18, 0, 0.18].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.07, 0.025, 0.025]} />
            <meshStandardMaterial color={metal} roughness={0.4} />
          </mesh>
        ))}
      </group>

      <group ref={leftArm} position={[-0.56, -0.45, 0]} rotation={[0, 0, 0.15]}>
        <mesh position={[-0.28, -0.1, 0]} rotation={[0, 0, -0.35]}>
          <capsuleGeometry args={[0.075, 0.42, 5, 10]} />
          <meshStandardMaterial color={metal} metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[-0.49, -0.25, 0]}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color={graphite} /></mesh>
      </group>
      <group ref={rightArm} position={[0.56, -0.45, 0]} rotation={[0, 0, -0.15]}>
        <mesh position={[0.28, -0.1, 0]} rotation={[0, 0, 0.35]}>
          <capsuleGeometry args={[0.075, 0.42, 5, 10]} />
          <meshStandardMaterial color={metal} metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[0.49, -0.25, 0]}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color={graphite} /></mesh>
        {(section === 'tension' || section === 'contact') && (
          <mesh position={[0.61, -0.42, 0]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.018, 0.018, 0.42, 8]} />
            <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={1.2} />
          </mesh>
        )}
      </group>

      <group ref={leftFoot} position={[-0.28, -1.05, 0.06]}>
        <RoundedBox args={[0.38, 0.18, 0.52]} radius={0.08} smoothness={3}><meshStandardMaterial color={graphite} metalness={0.5} roughness={0.5} /></RoundedBox>
      </group>
      <group ref={rightFoot} position={[0.28, -1.05, 0.06]}>
        <RoundedBox args={[0.38, 0.18, 0.52]} radius={0.08} smoothness={3}><meshStandardMaterial color={graphite} metalness={0.5} roughness={0.5} /></RoundedBox>
      </group>
    </group>
  )
}
