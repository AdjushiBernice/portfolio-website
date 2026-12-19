import { useEffect, useRef } from 'react'

export function Scrub({ text, as: Tag = 'p' }: { text: string; as?: 'p' | 'h2' }) {
  const ref = useRef<HTMLParagraphElement | HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = [...el.querySelectorAll<HTMLElement>('.sw')]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      words.forEach((word) => word.classList.add('lit'))
      return
    }
    const root = document.querySelector('.site')
    const update = () => {
      const line = window.innerHeight * 0.46
      words.forEach((word) => {
        word.classList.toggle('lit', word.getBoundingClientRect().top < line)
      })
    }
    update()
    root?.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      root?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [text])

  const parts = text.split(/(\s+)/)
  return (
    <Tag className="scrub" ref={ref as never}>
      {parts.map((part, index) => (
        /\s/.test(part) ? part : <span className="sw" key={index}>{part}</span>
      ))}
    </Tag>
  )
}
