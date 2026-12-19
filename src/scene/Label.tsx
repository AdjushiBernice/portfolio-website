import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function makeLabel(text: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)
  ctx.clearRect(0, 0, 1024, 256)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const font = text.length > 24 ? 68 : text.length > 16 ? 88 : 112
  ctx.font = `600 ${font}px Outfit, Segoe UI, sans-serif`
  ctx.fillText(text, 512, 132)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export function Label({
  text,
  position,
  size = [1.8, 0.42],
  color = '#f4efe4',
  rotation = [0, 0, 0],
  billboard = false,
}: {
  text: string
  position: [number, number, number]
  size?: [number, number]
  color?: string
  rotation?: [number, number, number]
  billboard?: boolean
}) {
  const texture = useMemo(() => makeLabel(text, color), [text, color])
  const ref = useRef<THREE.Mesh>(null)
  useEffect(() => () => texture.dispose(), [texture])
  useFrame(({ camera }) => {
    if (billboard && ref.current) ref.current.lookAt(camera.position)
  })
  return (
    <mesh ref={ref} position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}
