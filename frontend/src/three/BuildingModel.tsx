import * as THREE from 'three'
import type { FloorPlanGeometry, Floor, Room, Wall, Opening } from '../api/types'
import { wallMaterial, floorMaterial, openingMaterial, slabMaterial, gridMaterial } from './materials'

const EPS = 1e-4

function shapeFromPolygon(poly: [number, number][]) {
  const shape = new THREE.Shape()
  if (poly.length === 0) return shape
  shape.moveTo(poly[0][0], poly[0][1])
  for (let i = 1; i < poly.length; i++) shape.lineTo(poly[i][0], poly[i][1])
  shape.closePath()
  return shape
}

function extrudedWall(wall: Wall, height: number) {
  const pts = [new THREE.Vector2(wall.start[0], wall.start[1]), new THREE.Vector2(wall.end[0], wall.end[1])]
  const line = new THREE.CatmullRomCurve3([new THREE.Vector3(wall.start[0], 0, wall.start[1]), new THREE.Vector3(wall.end[0], 0, wall.end[1])])
  const vec = new THREE.Vector3(wall.end[0] - wall.start[0], 0, wall.end[1] - wall.start[1])
  const len = vec.length()
  if (len < EPS) return null
  const dir = vec.clone().normalize()
  const normal = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(wall.thickness / 2)
  const a = new THREE.Vector3(wall.start[0], 0, wall.start[1]).clone().sub(normal)
  const b = new THREE.Vector3(wall.start[0], 0, wall.start[1]).clone().add(normal)
  const c = new THREE.Vector3(wall.end[0], 0, wall.end[1]).clone().add(normal)
  const d = new THREE.Vector3(wall.end[0], 0, wall.end[1]).clone().sub(normal)
  const shape = new THREE.Shape()
  shape.moveTo(a.x, a.z)
  shape.lineTo(b.x, b.z)
  shape.lineTo(c.x, c.z)
  shape.lineTo(d.x, d.z)
  shape.closePath()
  const extrude = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
  return extrude
}

export function BuildingModel({ geometry }: { geometry: FloorPlanGeometry }) {
  const meshes: THREE.Mesh[] = []
  const lines: THREE.Line[] = []

  const floor = geometry.floors[0]
  const wallHeight = floor.wall_height
  const slabThickness = floor.slab_thickness

  // Floor slabs (footprint)
  for (const ring of floor.footprint) {
    if (ring.length < 3) continue
    const shape = shapeFromPolygon(ring)
    const geo = new THREE.ExtrudeGeometry(shape, { depth: slabThickness, bevelEnabled: false })
    geo.translate(0, -slabThickness, 0)
    const mesh = new THREE.Mesh(geo, slabMaterial())
    mesh.receiveShadow = true
    meshes.push(mesh)
  }

  // Rooms floor fill
  for (const room of floor.rooms) {
    if (room.polygon.length < 3) continue
    const shape = shapeFromPolygon(room.polygon)
    const geo = new THREE.ShapeGeometry(shape)
    geo.translate(0, 0.001, 0)
    const mesh = new THREE.Mesh(geo, floorMaterial())
    mesh.receiveShadow = true
    meshes.push(mesh)
  }

  // Walls
  for (const wall of floor.walls) {
    const geo = extrudedWall(wall, wallHeight)
    if (!geo) continue
    geo.translate(0, wallHeight / 2, 0)
    const mesh = new THREE.Mesh(geo, wallMaterial())
    mesh.castShadow = true
    mesh.receiveShadow = true
    meshes.push(mesh)

    // Wall edges
    const edgeGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(wall.start[0], wallHeight / 2, wall.start[1]),
      new THREE.Vector3(wall.end[0], wallHeight / 2, wall.end[1]),
    ])
    const edge = new THREE.Line(edgeGeo, new THREE.LineBasicMaterial({ color: 0x1c1c1a, linewidth: 1 }))
    lines.push(edge)
  }

  // Openings (cutouts drawn as quads on walls)
  for (const op of floor.openings) {
    if (!op.wall_id) continue
    const wall = floor.walls.find((w) => w.id === op.wall_id)
    if (!wall) continue
    const dir = new THREE.Vector3(wall.end[0] - wall.start[0], 0, wall.end[1] - wall.start[1]).normalize()
    const normal = new THREE.Vector3(-dir.z, 0, dir.x)
    const center = new THREE.Vector3(op.position[0], 0, op.position[1])
    const halfW = op.width / 2
    const halfH = op.height / 2
    const bottom = op.sill_height
    const top = op.sill_height + op.height
    const a = center.clone().add(dir.clone().multiplyScalar(-halfW)).add(normal.clone().multiplyScalar(wall.thickness / 2 + 0.005))
    const b = center.clone().add(dir.clone().multiplyScalar(halfW)).add(normal.clone().multiplyScalar(wall.thickness / 2 + 0.005))
    const c = b.clone().add(new THREE.Vector3(0, top - bottom, 0))
    const d = a.clone().add(new THREE.Vector3(0, top - bottom, 0))
    const shape = new THREE.Shape()
    shape.moveTo(a.x, a.z)
    shape.lineTo(b.x, b.z)
    shape.lineTo(c.x, c.z)
    shape.lineTo(d.x, d.z)
    shape.closePath()
    const geo = new THREE.ShapeGeometry(shape)
    geo.translate(0, bottom, 0)
    const mesh = new THREE.Mesh(geo, openingMaterial())
    meshes.push(mesh)
  }

  // Grid helper
  const gridSize = 40
  const grid = new THREE.GridHelper(gridSize, 40, 0xdcd9cf, 0xdcd9cf)
  grid.material.transparent = true
  grid.material.opacity = 0.3
  grid.position.y = -0.01

  return (
    <group>
      {meshes.map((m, i) => (
        <mesh key={`m-${i}`} geometry={m.geometry} material={m.material} position={m.position} castShadow={m.castShadow} receiveShadow={m.receiveShadow} />
      ))}
      {lines.map((l, i) => (
        <line key={`l-${i}`} geometry={l.geometry} material={l.material} position={l.position} />
      ))}
      <primitive object={grid} />
    </group>
  )
}
