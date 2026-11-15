import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Grid } from '@react-three/drei'
import { BuildingModel } from './BuildingModel'
import type { FloorPlanGeometry } from '../api/types'

export function DollhouseViewer({ geometry }: { geometry: FloorPlanGeometry }) {
  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [10, 10, 10], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[6, 10, 4]} intensity={60} distance={40} castShadow />
        <pointLight position={[-6, 8, -4]} intensity={40} distance={40} castShadow />
        <Environment preset="city" />
        <ContactShadows opacity={0.3} scale={10} blur={2} far={4} />
        <OrbitControls makeDefault={true} minDistance={4} maxDistance={60} target={[0, 0, 0]} />
        <Suspense fallback={null}>
          <BuildingModel geometry={geometry} />
        </Suspense>
        <Grid args={[40, 40]} cellColor={0xdcd9cf} sectionColor={0xdcd9cf} />
      </Canvas>
    </div>
  )
}
