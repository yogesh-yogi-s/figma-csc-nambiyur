import { RoundedBox } from '@react-three/drei'
import type { MutableRefObject } from 'react'
import type { Group } from 'three'
import type { RobotScene } from './robotScenes'

type Props = {
  expression: RobotScene['expression']
  eyeGroup: MutableRefObject<Group | null>
  darkMode: boolean
}

export default function NambiFace({ expression, eyeGroup, darkMode }: Props) {
  const eyeScaleY = expression === 'empathetic' ? 0.55 : expression === 'sleepy' ? 0.22 : expression === 'proud' ? 0.7 : 1
  const eyeRotation = expression === 'empathetic' ? 0.16 : expression === 'proud' ? -0.08 : 0
  const faceColor = darkMode ? '#151517' : '#fafaf9'
  const amber = '#f59e0b'

  return (
    <group position={[0, 0.17, 0.465]}>
      <RoundedBox args={[1.08, 0.64, 0.06]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color={faceColor} roughness={0.32} metalness={0.05} />
      </RoundedBox>
      <group ref={eyeGroup}>
        <RoundedBox position={[-0.25, 0.09, 0.055]} args={[0.22, 0.12 * eyeScaleY, 0.035]} radius={0.04} smoothness={3} rotation={[0, 0, eyeRotation]}>
          <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={1.2} />
        </RoundedBox>
        <RoundedBox position={[0.25, 0.09, 0.055]} args={[0.22, 0.12 * eyeScaleY, 0.035]} radius={0.04} smoothness={3} rotation={[0, 0, -eyeRotation]}>
          <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={1.2} />
        </RoundedBox>
      </group>
      <mesh position={[0, -0.15, 0.058]} rotation={[0, 0, expression === 'proud' ? 0.06 : expression === 'empathetic' ? -0.04 : 0]}>
        <boxGeometry args={[expression === 'inviting' ? 0.28 : 0.2, 0.025, 0.025]} />
        <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={0.9} />
      </mesh>
      {expression === 'listening' && (
        <group position={[0, -0.26, 0.06]}>
          {[-0.12, 0, 0.12].map((x, index) => (
            <mesh key={x} position={[x, 0, 0]}>
              <boxGeometry args={[0.035, 0.05 + index * 0.03, 0.02]} />
              <meshStandardMaterial color={amber} emissive={amber} emissiveIntensity={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}
