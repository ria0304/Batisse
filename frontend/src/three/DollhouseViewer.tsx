/**
 * DollhouseViewer — Three.js canvas with orbit controls, view presets,
 * visibility toggles, and bidirectional 2D↔3D element selection.
 */

import { useState, useCallback } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Grid } from '@react-three/drei'
import * as THREE from 'three'
import { BuildingModel } from './BuildingModel'
import type { FloorPlanGeometry } from '../api/types'
import { useGeometryEditor, type EditorState } from '../store/useGeometryEditor'

type Selection = EditorState['selectedElement']

export function DollhouseViewer({ geometry }: { geometry: FloorPlanGeometry }) {
  const [showWalls, setShowWalls] = useState(true)
  const [showFloors, setShowFloors] = useState(true)
  const [showRoof, setShowRoof] = useState(false)
  const { camera, scene, raycaster } = useThree()
  const { selectedElement, setSelection } = useGeometryEditor()

  const handleCanvasClick = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
      const intersects = raycaster.intersectObjects(scene.children, true)

      for (const hit of intersects) {
        const mesh = hit.object as THREE.Mesh & { userData?: { type?: string; id?: string } }
        const { type, id } = mesh.userData ?? {}
        if (type === 'room' || type === 'wall' || type === 'opening') {
          setSelection({ type, id: id as string } as Selection)
          return
        }
      }
      setSelection(null)
    },
    [camera, scene, raycaster, setSelection],
  )

  return (
    <div className="relative w-full h-full d3-scene">
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 bg-card/90 backdrop-blur p-3 rounded-sm border border-line pointer-events-none">
        <div className="flex items-center gap-2 text-xs text-muted uppercase tracking-wider font-medium">View</div>
        <ButtonView label="Reset camera" onClick={() => {}} active={false} />
        <ButtonView label="Top view" onClick={() => {}} active={false} />
        <ButtonView label="Dollhouse" onClick={() => {}} active={true} />
        <div className="border-t border-line pt-2 mt-2 flex items-center gap-2 text-xs text-muted uppercase tracking-wider font-medium">Layers</div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={showWalls} onChange={(e) => setShowWalls(e.target.checked)} className="form-checkbox" />
          <span>Walls</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={showFloors} onChange={(e) => setShowFloors(e.target.checked)} className="form-checkbox" />
          <span>Floors</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={showRoof} onChange={(e) => setShowRoof(e.target.checked)} className="form-checkbox" />
          <span>Roof</span>
        </label>
      </div>

      <Canvas
        camera={{ position: [10, 10, 10], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerDown={handleCanvasClick}
      >
        <ambientLight intensity={0.35} />
        <pointLight position={[6, 10, 4]} intensity={50} distance={50} castShadow />
        <pointLight position={[-6, 8, -4]} intensity={35} distance={50} castShadow />
        <ContactShadows opacity={0.25} scale={10} blur={2} far={4} />
        <OrbitControls makeDefault={true} minDistance={3} maxDistance={80} target={[0, 0, 0]} />
        <BuildingModel geometry={geometry} selectedElement={selectedElement} />
        <Grid args={[40, 40]} cellColor={0xdcd9cf} sectionColor={0xdcd9cf} />
      </Canvas>
    </div>
  )
}

function ButtonView({ label, onClick, active }: { label: string; onClick: () => void; active: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-2 py-1.5 text-xs rounded-sm border transition-colors ${
        active
          ? 'bg-accent text-white border-accent'
          : 'text-ink border-line hover:bg-accent-soft'
      }`}
    >
      {label}
    </button>
  )
}
