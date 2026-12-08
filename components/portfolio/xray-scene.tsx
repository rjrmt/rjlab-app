"use client"

import { Edges } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import { useRef, type RefObject } from "react"
import { MathUtils, type Group, type Mesh } from "three"

const SLABS = [
  { color: "#0071e3", width: 2.4 },
  { color: "#1d1d1f", width: 2.1 },
  { color: "#5ac8fa", width: 1.8 },
  { color: "#0071e3", width: 1.5 },
] as const

export function XrayScene({
  progress,
  pointer,
  pose = "scroll",
  focus = 0,
}: {
  progress?: RefObject<number>
  pointer?: RefObject<{ x: number; y: number }>
  pose?: "scroll" | "gate" | "toy"
  focus?: number
}) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 4.6], fov: 34 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <Rig progress={progress} pointer={pointer} pose={pose} focus={focus} />
      </Canvas>
    </div>
  )
}

function Rig({
  progress,
  pointer,
  pose,
  focus,
}: {
  progress?: RefObject<number>
  pointer?: RefObject<{ x: number; y: number }>
  pose: "scroll" | "gate" | "toy"
  focus: number
}) {
  const group = useRef<Group>(null)
  useFrame((state) => {
    const px = pointer?.current?.x ?? 0
    const py = pointer?.current?.y ?? 0
    if (!group.current) return
    if (pose === "toy") {
      group.current.rotation.y = state.clock.elapsedTime * 0.15 + px * 1.1
      group.current.rotation.x = py * 0.7
      group.current.position.set(0, 0, 0)
      return
    }
    const p = pose === "gate" ? 1 : (progress?.current ?? 0)
    const gate = pose === "gate" ? 1 : MathUtils.smoothstep(p, 0.82, 0.98)
    group.current.rotation.y = state.clock.elapsedTime * 0.08 + px * 0.35
    group.current.rotation.x = -0.15 + py * 0.2
    group.current.position.x = MathUtils.lerp(0, 0.2, gate)
    group.current.position.y = MathUtils.lerp(0, -0.15, gate)
  })

  return (
    <group ref={group}>
      {SLABS.map((slab, index) => (
        <Slab key={index} index={index} color={slab.color} width={slab.width} progress={progress} pointer={pointer} pose={pose} focus={focus} />
      ))}
      <Core progress={progress} pose={pose} />
    </group>
  )
}

function Slab({
  index,
  color,
  width,
  progress,
  pointer,
  pose,
  focus,
}: {
  index: number
  color: string
  width: number
  progress?: RefObject<number>
  pointer?: RefObject<{ x: number; y: number }>
  pose: "scroll" | "gate" | "toy"
  focus: number
}) {
  const ref = useRef<Mesh>(null)
  useFrame(() => {
    const pull = Math.min(1, Math.hypot(pointer?.current?.x ?? 0, pointer?.current?.y ?? 0) * 2.6)
    const p = pose === "gate" ? 1 : (progress?.current ?? 0)
    const spread = pose === "toy" ? 0.55 + pull * 0.7 : pose === "gate" ? 0.15 : MathUtils.smoothstep(p, 0.05, 0.38)
    const gate = pose === "toy" ? 0 : pose === "gate" ? 1 : MathUtils.smoothstep(p, 0.8, 0.97)
    const dir = index - 1.5
    const y = MathUtils.lerp(dir * 0.12, dir * 0.42, spread)
    const picked = pose === "toy" && focus === index ? 0.34 : 0
    const mesh = ref.current
    if (!mesh) return
    mesh.position.y = MathUtils.lerp(y + picked, 0, gate)
    mesh.position.z = dir * -0.08 * spread + picked
    mesh.rotation.z = dir * 0.045 * spread * (1 - gate)
    mesh.scale.setScalar(MathUtils.lerp(1, 0.15, gate))
  })

  return (
    <mesh ref={ref} rotation={[-0.55, 0.2, 0]}>
      <boxGeometry args={[width, 0.14, 1.35]} />
      <meshBasicMaterial color={color} />
      <Edges color="#ffffff" />
    </mesh>
  )
}

function Core({ progress, pose }: { progress?: RefObject<number>; pose: "scroll" | "gate" | "toy" }) {
  const solid = useRef<Mesh>(null)
  const ring = useRef<Mesh>(null)
  useFrame((state) => {
    const p = pose === "gate" ? 1 : (progress?.current ?? 0)
    const gate = pose === "toy" ? 0 : pose === "gate" ? 1 : MathUtils.smoothstep(p, 0.78, 0.98)
    const spin = state.clock.elapsedTime * 0.35
    if (solid.current) {
      solid.current.rotation.y = spin
      solid.current.rotation.x = spin * 0.4
      solid.current.scale.setScalar(MathUtils.lerp(1, 0.2, gate))
    }
    if (ring.current) {
      ring.current.rotation.x = MathUtils.lerp(Math.PI / 2.4, Math.PI / 2.15, gate)
      ring.current.rotation.z = spin * 0.25
      ring.current.scale.setScalar(MathUtils.lerp(0.15, 1.35, gate))
    }
  })

  return (
    <group>
      <mesh ref={solid}>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshBasicMaterial color="#0071e3" wireframe />
      </mesh>
      <mesh ref={ring}>
        <torusGeometry args={[1.05, 0.012, 16, 80]} />
        <meshBasicMaterial color="#0A84FF" />
      </mesh>
    </group>
  )
}
