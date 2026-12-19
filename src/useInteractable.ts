import { useEffect, useRef } from 'react'
import { interactables } from './interact'

export function useInteractable(
  id: string,
  position: [number, number, number],
  label: string,
  radius: number,
  run: () => void,
) {
  const runRef = useRef(run)
  runRef.current = run
  const [x, y, z] = position

  useEffect(() => {
    const item = {
      id,
      x,
      y,
      z,
      radius,
      label,
      run: () => runRef.current(),
    }
    interactables.push(item)
    return () => {
      const index = interactables.indexOf(item)
      if (index >= 0) interactables.splice(index, 1)
    }
  }, [id, x, y, z, radius, label])
}
