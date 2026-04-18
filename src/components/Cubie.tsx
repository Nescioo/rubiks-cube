import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'

const CUBIE_SIZE = 0.93
const STICKER_SIZE = 0.82
const STICKER_OFFSET = 0.471 // half of CUBIE_SIZE + tiny bit for z-fighting prevention

const INTERNAL_COLOR = '#1a1a25'
const BODY_COLOR = '#111118'

// Sticker face definitions: [axis, sign, rotation]
const STICKER_FACES: {
  normal: [number, number, number]
  rotation: [number, number, number]
}[] = [
  { normal: [STICKER_OFFSET, 0, 0], rotation: [0, Math.PI / 2, 0] },   // +X (Right)
  { normal: [-STICKER_OFFSET, 0, 0], rotation: [0, -Math.PI / 2, 0] }, // -X (Left)
  { normal: [0, STICKER_OFFSET, 0], rotation: [-Math.PI / 2, 0, 0] },  // +Y (Up)
  { normal: [0, -STICKER_OFFSET, 0], rotation: [Math.PI / 2, 0, 0] },  // -Y (Down)
  { normal: [0, 0, STICKER_OFFSET], rotation: [0, 0, 0] },             // +Z (Front)
  { normal: [0, 0, -STICKER_OFFSET], rotation: [0, Math.PI, 0] },      // -Z (Back)
]

interface CubieProps {
  position: [number, number, number]
  faceColors: string[] // +X, -X, +Y, -Y, +Z, -Z
}

export default function Cubie({ position, faceColors }: CubieProps) {
  // Body material (dark plastic)
  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: BODY_COLOR,
        roughness: 0.6,
        metalness: 0.05,
      }),
    []
  )

  // Sticker geometry (shared plane)
  const stickerGeometry = useMemo(
    () => new THREE.PlaneGeometry(STICKER_SIZE, STICKER_SIZE),
    []
  )

  // Sticker materials
  const stickerMaterials = useMemo(
    () =>
      faceColors.map(
        (color) =>
          new THREE.MeshStandardMaterial({
            color,
            roughness: 0.3,
            metalness: 0.05,
            side: THREE.FrontSide,
          })
      ),
    [faceColors]
  )

  return (
    <group position={position}>
      {/* Cubie body */}
      <RoundedBox
        args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]}
        radius={0.06}
        smoothness={3}
        material={bodyMaterial}
      />

      {/* Stickers - only render visible faces (non-internal) */}
      {faceColors.map((color, i) => {
        if (color === INTERNAL_COLOR) return null
        const face = STICKER_FACES[i]
        return (
          <mesh
            key={i}
            position={face.normal as [number, number, number]}
            rotation={face.rotation as [number, number, number]}
            geometry={stickerGeometry}
            material={stickerMaterials[i]}
          />
        )
      })}
    </group>
  )
}
