"use client"

import { Float, MeshDistortMaterial } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import { useRef, type RefObject } from "react"
import type { Mesh } from "three"
import { MathUtils } from "three"

export function TwilightCanvas({
  pointer,
}: {
  pointer: RefObject<{ x: number; y: number }>
}) {
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 4.4], fov: 38 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[2.4, 1.6, 2.2]} intensity={18} color="#F5F5F7" />
        <pointLight position={[-2.2, -0.4, 1.4]} intensity={10} color="#0A84FF" />
        <pointLight position={[0.2, -1.4, 2]} intensity={6} color="#8E8E93" />
        <Orb pointer={pointer} />
      </Canvas>
    </div>
  )
}

function Orb({ pointer }: { pointer: RefObject<{ x: number; y: number }> }) {
  const glass = useRef<Mesh>(null)
  const core = useRef<Mesh>(null)
  useFrame((state) => {
    const targetX = (pointer.current?.x ?? 0) * 0.55
    const targetY = (pointer.current?.y ?? 0) * 0.35
    if (glass.current) {
      glass.current.rotation.y = state.clock.elapsedTime * 0.18
      glass.current.rotation.x = MathUtils.lerp(glass.current.rotation.x, targetY * 0.4, 0.06)
      glass.current.position.x = MathUtils.lerp(glass.current.position.x, 1.15 + targetX, 0.06)
      glass.current.position.y = MathUtils.lerp(glass.current.position.y, 0.15 + targetY, 0.06)
    }
    if (core.current) {
      core.current.rotation.y = -state.clock.elapsedTime * 0.28
      core.current.position.x = MathUtils.lerp(core.current.position.x, -1.35 + targetX * 0.4, 0.05)
    }
  })
  return (
    <>
      <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.55}>
        <mesh ref={glass} position={[1.15, 0.15, 0]}>
          <icosahedronGeometry args={[1.15, 48]} />
          <MeshDistortMaterial
            color="#F5F5F7"
            emissive="#1C1C1E"
            emissiveIntensity={0.35}
            roughness={0.12}
            metalness={0.82}
            distort={0.32}
            speed={1.5}
          />
        </mesh>
      </Float>
      <Float speed={1.1} floatIntensity={0.4}>
        <mesh ref={core} position={[-1.35, -0.35, -0.4]}>
          <sphereGeometry args={[0.55, 48, 48]} />
          <MeshDistortMaterial color="#0A84FF" emissive="#0A84FF" roughness={0.2} metalness={0.4} distort={0.18} speed={1.2} />
        </mesh>
      </Float>
    </>
  )
}
