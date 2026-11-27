import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  MathUtils,
  Points,
  ShaderMaterial,
  Sprite,
  Vector2,
  Vector3,
} from 'three'

const TOTAL_DOTS = 66_000

type CloudData = {
  geometry: BufferGeometry
  glintMin: number
  glintMax: number
}

function seededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function ellipsoidPoint(random: () => number, scale: [number, number, number], center: [number, number, number]) {
  const theta = random() * Math.PI * 2
  const z = random() * 2 - 1
  const radius = Math.sqrt(1 - z * z)
  return new Vector3(
    center[0] + scale[0] * radius * Math.cos(theta),
    center[1] + scale[1] * z,
    center[2] + scale[2] * radius * Math.sin(theta),
  )
}

export async function buildHumanoidCloud(onProgress: (progress: number) => void, signal?: AbortSignal): Promise<CloudData> {
  const positions = new Float32Array(TOTAL_DOTS * 3)
  const normals = new Float32Array(TOTAL_DOTS * 3)
  const randoms = new Float32Array(TOTAL_DOTS)
  const parts = new Float32Array(TOTAL_DOTS)
  const shades = new Float32Array(TOTAL_DOTS * 2)
  const random = seededRandom(2026)
  const normal = new Vector3()
  let glintMin = Infinity
  let glintMax = -Infinity

  const write = (index: number, point: Vector3, surfaceNormal: Vector3, part: number, ridge = 0, thin = 0) => {
    const offset = index * 3
    positions[offset] = point.x
    positions[offset + 1] = point.y
    positions[offset + 2] = point.z
    normals[offset] = surfaceNormal.x
    normals[offset + 1] = surfaceNormal.y
    normals[offset + 2] = surfaceNormal.z
    randoms[index] = random()
    parts[index] = part
    shades[index * 2] = ridge
    shades[index * 2 + 1] = thin
    if (part > 0.5) {
      glintMin = Math.min(glintMin, point.x)
      glintMax = Math.max(glintMax, point.x)
    }
  }

  const chunk = 1_100
  for (let start = 0; start < TOTAL_DOTS; start += chunk) {
    if (signal?.aborted) throw new DOMException('Point generation cancelled', 'AbortError')
    const end = Math.min(TOTAL_DOTS, start + chunk)
    for (let index = start; index < end; index++) {
      let point: Vector3
      let part = 0
      let ridge = (random() - 0.5) * 0.34
      let thin = 0

      if (index < 22_000) {
        point = ellipsoidPoint(random, [0.76, 0.93, 0.64], [0, 0.58, 0])
        point.z *= 0.92 + Math.max(point.y, 0) * 0.05
        normal.set(point.x / 0.76, (point.y - 0.58) / 0.93, point.z / 0.64).normalize()
      } else if (index < 28_000) {
        part = 1
        const x = MathUtils.lerp(-0.7, 0.7, random())
        const band = random()
        const yTop = 0.87 - 0.05 * Math.pow(x / 0.7, 2)
        const yBottom = 0.55 + 0.06 * Math.exp(-Math.pow(x / 0.12, 2)) + 0.04 * Math.pow(x / 0.7, 4)
        const y = MathUtils.lerp(yBottom, yTop, band)
        const faceZ = Math.sqrt(Math.max(0, 1 - Math.pow(x / 0.76, 2) - Math.pow((y - 0.58) / 0.93, 2))) * 0.64
        point = new Vector3(x, y, faceZ + 0.075 - x * x * 0.08)
        normal.set(x * 0.18, 0, 1).normalize()
        ridge = band > 0.9 || band < 0.08 ? 0.8 : 0.1
      } else if (index < 33_000) {
        const angle = random() * Math.PI * 2
        const radius = 0.29 + (random() - 0.5) * 0.035
        const y = MathUtils.lerp(-0.55, -0.13, random())
        point = new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
        normal.set(Math.cos(angle), 0, Math.sin(angle)).normalize()
      } else if (index < 58_000) {
        point = ellipsoidPoint(random, [1.62, 1.06, 0.66], [0, -1.24, -0.08])
        if (point.y > -0.2) point.y = -0.2 - random() * 0.18
        normal.set(point.x / 1.62, (point.y + 1.24) / 1.06, (point.z + 0.08) / 0.66).normalize()
        ridge += Math.max(0, Math.abs(point.x) - 1.15) * 0.35
      } else if (index < 63_000) {
        part = 2
        const side = random() > 0.5 ? 1 : -1
        const t = random()
        const width = (random() - 0.5) * 0.16
        point = new Vector3(side * (0.18 + t * 0.72) + width, -0.36 - t * 0.7, 0.58 + random() * 0.045)
        normal.set(0, 0.12, 1).normalize()
        ridge = 0.72
      } else {
        part = 2
        const module = index % 3
        if (module === 0) {
          const side = index % 2 ? 1 : -1
          const angle = random() * Math.PI * 2
          point = new Vector3(side * 0.79, 0.58 + Math.cos(angle) * 0.21, Math.sin(angle) * 0.24)
          normal.set(side, Math.cos(angle) * 0.2, Math.sin(angle)).normalize()
        } else {
          const side = index % 2 ? 1 : -1
          const t = random()
          point = new Vector3(side * (0.16 + t * 0.95), -0.76 - t * 0.55, 0.61 + Math.sin(t * Math.PI * 5) * 0.025)
          normal.set(0, 0, 1)
          thin = 0.85
        }
      }
      write(index, point, normal, part, ridge, thin)
    }
    onProgress(end / TOTAL_DOTS)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
  geometry.setAttribute('aRand', new BufferAttribute(randoms, 1))
  geometry.setAttribute('aPart', new BufferAttribute(parts, 1))
  geometry.setAttribute('aShade', new BufferAttribute(shades, 2))
  geometry.computeBoundingSphere()
  return { geometry, glintMin, glintMax }
}

const vertexShader = `
  attribute float aRand;
  attribute float aPart;
  attribute vec2 aShade;
  uniform float uTime;
  uniform float uAssemble;
  uniform float uSize;
  uniform float uGlint;
  uniform float uShine;
  uniform vec2 uHead;
  uniform vec3 uLight;
  uniform float uRingRadius;
  varying float vBrightness;
  varying float vAlpha;
  varying float vPart;
  varying float vGlint;
  varying float vShine;

  mat3 rotY(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c,0.,s, 0.,1.,0., -s,0.,c);
  }
  mat3 rotX(float a) {
    float c = cos(a), s = sin(a);
    return mat3(1.,0.,0., 0.,c,-s, 0.,s,c);
  }

  void main() {
    vec3 home = position;
    vec3 n = normal;
    float head = smoothstep(-0.6, -0.05, home.y);
    mat3 turn = rotY(uHead.x * (0.25 + 0.75 * head)) * rotX(uHead.y * head);
    vec3 pivot = vec3(0., -0.92, 0.);
    home = turn * (home - pivot) + pivot;
    n = normalize(turn * n);
    home += n * sin(uTime * 1.4 + aRand * 60.) * 0.006;

    float r2 = fract(sin(aRand * 91.7) * 43758.5453);
    float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0., 1.);
    float e = t < 0.5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
    float angle = aRand * 6.2831853;
    vec3 start = vec3(cos(angle), sin(angle), 0.) * uRingRadius * (1. + (r2 - 0.5) * 0.06);
    start.y -= 0.15;
    vec3 arc = vec3(sin(aRand * 40. + uTime * 0.3), cos(aRand * 31.), 0.9 + r2 * 1.4) * sin(e * 3.14159) * 0.45;
    vec3 world = mix(start, home, e) + arc;

    vec3 toLight = uLight - world;
    float lit = max(dot(n, normalize(toLight)), 0.) / (1. + dot(toLight, toLight) * 0.32);
    float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.);
    vec3 viewNormal = normalize(normalMatrix * n);
    float facing = viewNormal.z;
    float rim = pow(1. - abs(facing), 3.);
    float brightness = 0.3 + key * 0.22 + lit * 1.5 + rim * 0.14;
    brightness *= mix(0.55, 1., smoothstep(-0.3, 0.25, facing));
    brightness *= aShade.x > 0. ? 1. + aShade.x * 0.7 : 1. + aShade.x * 0.5;
    brightness += aShade.y * (0.26 + key * 0.3);
    if (aPart > 0.5) brightness *= 0.78;
    brightness *= 0.7 + r2 * 0.5;

    float glint = aPart > 0.5 ? smoothstep(0.12, 0., abs(position.x - uGlint)) : 0.;
    float band = home.y - home.x * 0.5 - uShine;
    float shine = exp(-band * band * 4.);
    brightness += glint * 1.2 + shine * 1.3;

    vec4 mvPosition = modelViewMatrix * vec4(world, 1.);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1. + shine * 0.6) / max(1., -mvPosition.z);
    vBrightness = brightness;
    vAlpha = mix(0.75, 1., e);
    vPart = aPart;
    vGlint = glint;
    vShine = shine;
  }
`

const fragmentShader = `
  uniform vec3 uInk;
  uniform vec3 uBlue;
  uniform vec3 uCream;
  varying float vBrightness;
  varying float vAlpha;
  varying float vPart;
  varying float vGlint;
  varying float vShine;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    float alpha = exp(-16. * r2) * vAlpha;
    vec3 ink = mix(uInk, uCream, vShine * 0.6);
    if (vPart > 0.5 && vPart < 1.5) ink = mix(ink, uBlue, 0.6);
    ink = mix(ink, uBlue, vGlint * 0.7);
    gl_FragColor = vec4(ink * vBrightness * alpha, alpha);
  }
`

function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,250,231,1)')
  gradient.addColorStop(0.12, 'rgba(240,229,200,.95)')
  gradient.addColorStop(0.35, 'rgba(127,168,163,.42)')
  gradient.addColorStop(1, 'rgba(127,168,163,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

export function HumanoidPointCloud({
  data,
  reducedMotion,
  onReady,
}: {
  data: CloudData
  reducedMotion: boolean
  onReady: () => void
}) {
  const points = useRef<Points>(null)
  const material = useRef<ShaderMaterial>(null)
  const glow = useRef<Sprite>(null)
  const { size, camera } = useThree()
  const start = useRef<number | null>(null)
  const announced = useRef(false)
  const pointerActive = useRef(false)
  const lastPointer = useRef(0)
  const pointerTarget = useRef(new Vector2())
  const head = useRef(new Vector2())
  const light = useRef(new Vector3(-1.4, 1.2, 1.6))
  const glowTexture = useMemo(createGlowTexture, [])

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uAssemble: { value: reducedMotion ? 1 : 0 },
    uSize: { value: 26 * Math.min(window.devicePixelRatio, 2) },
    uGlint: { value: -9 },
    uShine: { value: 99 },
    uHead: { value: new Vector2() },
    uLight: { value: light.current },
    uRingRadius: { value: 1.04 },
    uInk: { value: new Color('#c9d4b8') },
    uBlue: { value: new Color('#7fa8a3') },
    uCream: { value: new Color('#f0e5c8') },
  }), [reducedMotion])

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointerTarget.current.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1))
      pointerActive.current = true
      lastPointer.current = performance.now()
    }
    const leave = () => { pointerActive.current = false }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    window.addEventListener('blur', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('blur', leave)
      glowTexture.dispose()
    }
  }, [glowTexture])

  useEffect(() => {
    const distance = camera.position.z
    const worldPerPixel = (2 * distance * Math.tan(Math.PI / 12)) / size.height
    uniforms.uRingRadius.value = worldPerPixel * 92
  }, [camera, size.height, uniforms])

  useFrame(({ clock }, rawDelta) => {
    if (!material.current) return
    if (start.current === null) start.current = clock.elapsedTime
    const dt = Math.min(rawDelta, 0.05)
    const elapsed = reducedMotion ? 10 : clock.elapsedTime - start.current
    const assemble = reducedMotion ? 1 : Math.min(1, elapsed / 2.6)
    material.current.uniforms.uAssemble.value = assemble
    material.current.uniforms.uTime.value = reducedMotion ? 0 : elapsed

    if (!announced.current && assemble > 0.55) {
      announced.current = true
      onReady()
    }

    if (!reducedMotion && elapsed >= 2.34 && elapsed <= 4.54) {
      const s = (elapsed - 2.34) / 2.2
      material.current.uniforms.uShine.value = 2.8 - (1 - Math.pow(1 - s, 2)) * 7.4
    } else {
      material.current.uniforms.uShine.value = 99
    }

    if (!reducedMotion && elapsed > 4.6) {
      const cycle = (elapsed - 4.6) % 4.2
      material.current.uniforms.uGlint.value = cycle < 0.9
        ? MathUtils.lerp(data.glintMin - 0.15, data.glintMax + 0.15, cycle / 0.9)
        : -9
    }

    if (performance.now() - lastPointer.current > 1500) pointerActive.current = false
    const t = elapsed
    const targetX = pointerActive.current ? pointerTarget.current.x * 0.5 : Math.sin(t * 0.45) * 0.35
    const targetY = pointerActive.current ? pointerTarget.current.y * 0.18 : Math.cos(t * 0.33) * 0.12
    const headRate = pointerActive.current ? 3 : 1.5
    const factor = reducedMotion ? 1 : 1 - Math.exp(-dt * headRate)
    head.current.lerp(new Vector2(targetX, -targetY), factor)
    if (reducedMotion) head.current.set(0, 0)
    material.current.uniforms.uHead.value.copy(head.current)

    const targetLight = pointerActive.current
      ? new Vector3(pointerTarget.current.x * 2.7, pointerTarget.current.y * 1.75 - 0.05, 2.6)
      : new Vector3(1.9 * Math.sin(0.45 * t), 0.5 + 0.8 * Math.cos(0.33 * t), 2.6)
    light.current.lerp(targetLight, reducedMotion ? 1 : 1 - Math.exp(-dt * 5))
    material.current.uniforms.uLight.value.copy(light.current)
    if (glow.current) {
      glow.current.position.copy(light.current)
      glow.current.material.opacity = Math.min(1, assemble * 1.6) * 0.72
    }
  })

  return (
    <>
      <points ref={points} geometry={data.geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
      <sprite ref={glow} scale={[0.52, 0.52, 1]}>
        <spriteMaterial map={glowTexture} transparent depthWrite={false} blending={AdditiveBlending} opacity={0} />
      </sprite>
    </>
  )
}

export function Dust({ reducedMotion }: { reducedMotion: boolean }) {
  const points = useRef<Points>(null)
  const geometry = useMemo(() => {
    const random = seededRandom(900)
    const values = new Float32Array(900 * 3)
    for (let index = 0; index < 900; index++) {
      values[index * 3] = MathUtils.lerp(-9, 9, random())
      values[index * 3 + 1] = MathUtils.lerp(-6, 6, random())
      values[index * 3 + 2] = MathUtils.lerp(-6, 2, random())
    }
    const buffer = new BufferGeometry()
    buffer.setAttribute('position', new BufferAttribute(values, 3))
    return buffer
  }, [])

  useFrame(({ clock }, delta) => {
    if (!points.current || reducedMotion) return
    const attribute = points.current.geometry.getAttribute('position') as BufferAttribute
    for (let index = 0; index < 900; index++) {
      let y = attribute.getY(index) + delta * (0.03 + (index % 11) * 0.004)
      if (y > 6) y = -6
      attribute.setY(index, y)
      attribute.setX(index, attribute.getX(index) + Math.sin(clock.elapsedTime * 0.2 + index * 0.31) * 0.0004)
    }
    attribute.needsUpdate = true
  })

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial color="#c9d4b8" size={0.018} transparent opacity={0.22} depthWrite={false} blending={AdditiveBlending} />
    </points>
  )
}
