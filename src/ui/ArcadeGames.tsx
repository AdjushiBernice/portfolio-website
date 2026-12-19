import { useEffect, useRef, useState } from 'react'
import { SKILLS } from '../content'

export function OrbitGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [run, setRun] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    let alive = true
    const keys = { left: false, right: false }
    const ship = { x: 180 }
    const rocks: { x: number; y: number; r: number; v: number }[] = []
    let points = 0
    let hits = 0
    let last = performance.now()

    const onKey = (event: KeyboardEvent) => {
      const down = event.type === 'keydown'
      if (['ArrowLeft', 'a', 'A'].includes(event.key)) {
        keys.left = down
        event.preventDefault()
      }
      if (['ArrowRight', 'd', 'D'].includes(event.key)) {
        keys.right = down
        event.preventDefault()
      }
    }
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      ship.x = ((event.clientX - rect.left) / rect.width) * canvas.width
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    canvas.addEventListener('pointerdown', onPointer)
    canvas.addEventListener('pointermove', onPointer)

    const loop = (now: number) => {
      if (!alive) return
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      if (keys.left) ship.x -= 220 * dt
      if (keys.right) ship.x += 220 * dt
      ship.x = Math.max(18, Math.min(canvas.width - 18, ship.x))
      if (Math.random() < dt * 1.8) {
        rocks.push({ x: 20 + Math.random() * (canvas.width - 40), y: -16, r: 8 + Math.random() * 10, v: 70 + Math.random() * 90 })
      }
      rocks.forEach((rock) => {
        rock.y += rock.v * dt
      })
      for (let i = rocks.length - 1; i >= 0; i -= 1) {
        const rock = rocks[i]
        if (Math.hypot(rock.x - ship.x, rock.y - 250) < rock.r + 12) {
          hits += 1
          rocks.splice(i, 1)
        } else if (rock.y > canvas.height + 20) {
          points += 1
          rocks.splice(i, 1)
        }
      }
      ctx.fillStyle = '#120e0c'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'rgba(226,161,74,0.35)'
      for (let i = 0; i < 24; i += 1) {
        const y = (i * 37 + now * 0.05) % canvas.height
        ctx.fillRect((i * 53) % canvas.width, y, 2, 8)
      }
      ctx.beginPath()
      ctx.moveTo(ship.x, 236)
      ctx.lineTo(ship.x - 14, 262)
      ctx.lineTo(ship.x + 14, 262)
      ctx.closePath()
      ctx.fillStyle = '#f4efe4'
      ctx.fill()
      ctx.fillStyle = '#8ee0d4'
      rocks.forEach((rock) => {
        ctx.beginPath()
        ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.fillStyle = '#f4efe4'
      ctx.font = '16px Outfit, sans-serif'
      ctx.fillText(`${points}`, 16, 28)
      ctx.fillText(`${Math.max(0, 3 - hits)} hull`, canvas.width - 78, 28)
      if (hits >= 3) {
        alive = false
        setScore(points)
        return
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      canvas.removeEventListener('pointerdown', onPointer)
      canvas.removeEventListener('pointermove', onPointer)
    }
  }, [run])

  return (
    <div className="arcade">
      <canvas ref={canvasRef} width={360} height={280} />
      <div className="arcade-foot">
        <p>{score > 0 ? `Last run ${score}` : 'Dodge the debris. A / D, arrows, or drag.'}</p>
        <button type="button" onClick={() => { setScore(0); setRun((value) => value + 1) }}>Restart</button>
      </div>
    </div>
  )
}

function shuffle<T>(list: T[]) {
  const next = [...list]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

export function MemoryGame() {
  const [cards, setCards] = useState(() =>
    shuffle([...SKILLS.slice(0, 6), ...SKILLS.slice(0, 6)]).map((label, index) => ({
      id: index,
      label,
      open: false,
      done: false,
    })),
  )
  const [moves, setMoves] = useState(0)
  const lock = useRef(false)

  const flip = (id: number) => {
    if (lock.current) return
    const card = cards.find((item) => item.id === id)
    if (!card || card.open || card.done) return
    const opened = cards.map((item) => (item.id === id ? { ...item, open: true } : item))
    const face = opened.filter((item) => item.open && !item.done)
    if (face.length < 2) {
      setCards(opened)
      return
    }
    setMoves((value) => value + 1)
    const match = face[0].label === face[1].label
    setCards(opened)
    lock.current = true
    window.setTimeout(() => {
      setCards((current) =>
        current.map((item) => {
          if (!face.some((shown) => shown.id === item.id)) return item
          return match ? { ...item, open: true, done: true } : { ...item, open: false }
        }),
      )
      lock.current = false
    }, 650)
  }

  const matched = cards.filter((card) => card.done).length / 2

  return (
    <div className="arcade">
      <div className="memory">
        {cards.map((card) => (
          <button key={card.id} type="button" className={card.open || card.done ? 'up' : ''} onClick={() => flip(card.id)}>
            {card.open || card.done ? card.label : ''}
          </button>
        ))}
      </div>
      <div className="arcade-foot">
        <p>{matched === 6 ? `Cleared in ${moves} moves` : `${matched} / 6 pairs · ${moves} moves`}</p>
        <button
          type="button"
          onClick={() => {
            lock.current = false
            setMoves(0)
            setCards(
              shuffle([...SKILLS.slice(0, 6), ...SKILLS.slice(0, 6)]).map((label, index) => ({
                id: index,
                label,
                open: false,
                done: false,
              })),
            )
          }}
        >
          Shuffle
        </button>
      </div>
    </div>
  )
}
