'use client'

import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PointMaterial, Points } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ParticleData {
  positions: Float32Array
  colors: Float32Array
}

function buildParticles(count: number): ParticleData {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const palette = [
    [0.655, 0.545, 0.98],
    [0.133, 0.827, 0.871],
    [1.0, 0.561, 0.639],
    [0.831, 0.471, 0.929],
  ]
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 50
    positions[i * 3 + 1] = (Math.random() - 0.5) * 50
    positions[i * 3 + 2] = (Math.random() - 0.5) * 50
    const c = palette[Math.floor(Math.random() * palette.length)]
    colors[i * 3] = c[0]
    colors[i * 3 + 1] = c[1]
    colors[i * 3 + 2] = c[2]
  }
  return { positions, colors }
}

function ParticleField() {
  const ref = useRef<THREE.Points>(null)
  const reduced = useReducedMotion()
  const [particles] = useState(() => ({
    full: buildParticles(2000),
    light: buildParticles(600),
  }))

  const data = reduced ? particles.light : particles.full

  useFrame((_, delta) => {
    if (ref.current && !reduced) {
      ref.current.rotation.x += delta * 0.015
      ref.current.rotation.y += delta * 0.01
    }
  })

  return (
    <Points ref={ref} positions={data.positions} colors={data.colors} stride={3}>
      <PointMaterial
        transparent
        vertexColors
        size={0.08}
        sizeAttenuation
        depthWrite={false}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  )
}

export function ParticleBackground() {
  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
        style={{ position: 'absolute', zIndex: -10, pointerEvents: 'none' }}
      >
        <ParticleField />
      </Canvas>
    </div>
  )
}