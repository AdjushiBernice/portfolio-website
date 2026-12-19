import { Canvas } from '@react-three/fiber'
import { KeyboardControls } from '@react-three/drei'
import { Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { setEngine, setSiren, syncRadio } from './audio'
import { controlMap } from './controls'
import { City } from './scene/City'
import { Studio } from './scene/Studio'
import { useGame } from './state'
import { Overlay } from './ui/Overlay'
import { Site } from './ui/Site'

function AudioSync() {
  useFrame(() => {
    const game = useGame.getState()
    syncRadio(game.muted || game.mode === 'boot' ? 0 : game.station)
    if (game.mode !== 'city') {
      setEngine(0)
      setSiren(false)
    }
  })
  return null
}

function World() {
  const mode = useGame((s) => s.mode)
  return (
    <>
      <AudioSync />
      {mode === 'city' ? <City /> : <Studio enabled={mode === 'studio'} />}
    </>
  )
}

export default function App() {
  const mode = useGame((s) => s.mode)
  if (mode === 'boot') return <Site />
  return (
    <>
      <KeyboardControls map={controlMap}>
        <Canvas
          shadows
          dpr={[1, 1.65]}
          camera={{ fov: 52, position: [14, 10, 16], near: 0.1, far: 300 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.15
            gl.setClearColor('#090a0e')
          }}
        >
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </Canvas>
      </KeyboardControls>
      <Overlay />
    </>
  )
}
