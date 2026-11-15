import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Shadows, Environment, ContactShadows, RectAreaLight, Grid } from '@react-three/drei'
import { BuildingModel } from './BuildingModel'
import { CameraControls } from './CameraControls'
import type { FloorPlanGeometry } from '../api/types'

export function DollhouseViewer({ geometry, planImageUrl, planRevision }: { geometry: FloorPlanGeometry; planImageUrl: (id: number, rev: number) => string; planRevision: number }) {
  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [10, 10, 10], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Environment preset="city" intensity={0.25} />
        <Shadows />
        <ContactShadows opacity={0.3} scale={10} blur={2} far={4} />
        <RectAreaLight position={[6, 10, 4]} width={8} height={8} intensity={350} />
        <RectAreaLight position={[-6, 8, -4]} width={8} height={8} intensity={180} />
        <CameraControls />
        <Suspense fallback={null}>
          <BuildingModel geometry={geometry} />
        </Suspense>
        <Grid args={[40, 40]} cellColor={0xdcd9cf} sectionColor={0xdcd9cf} />
      </Canvas>
    </div>
  )
}
