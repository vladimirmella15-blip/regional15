'use client'

import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'

/* ------------------------------------------------------------------ */
/*  Nieve                                                              */
/* ------------------------------------------------------------------ */

interface Flake {
  x: number
  y: number
  radius: number
  speed: number
  drift: number
  phase: number
  alpha: number
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const canvasEl = canvas
    const context = ctx

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let flakes: Flake[] = []
    let width = 0
    let height = 0
    let frame = 0
    let lastTime = 0
    let running = true

    const makeFlake = (): Flake => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 2.4,
      speed: 12 + Math.random() * 30,
      drift: -8 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
    })

    function paint(time: number, animate: boolean) {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      const delta = animate ? Math.min(0.05, (time - lastTime) / 1000 || 0) : 0
      lastTime = time

      for (const flake of flakes) {
        if (animate) {
          flake.y += flake.speed * delta
          flake.x += (flake.drift + Math.sin(time / 1600 + flake.phase) * 10) * delta

          if (flake.y > height + 10) {
            flake.y = -10
            flake.x = Math.random() * width
          }
          if (flake.x < -12) flake.x = width + 12
          if (flake.x > width + 12) flake.x = -12
        }

        const twinkle = animate ? 0.65 + 0.35 * Math.sin(time / 650 + flake.phase) : 0.9
        ctx.beginPath()
        ctx.fillStyle = `rgba(255,255,255,${flake.alpha * twinkle})`
        ctx.shadowColor = 'rgba(255,255,255,0.8)'
        ctx.shadowBlur = flake.radius * 3
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.shadowBlur = 0
    }

    function loop(time: number) {
      paint(time, true)
      if (running) frame = requestAnimationFrame(loop)
    }

    function start() {
      cancelAnimationFrame(frame)
      if (motionQuery.matches) {
        paint(0, false)
        return
      }
      lastTime = performance.now()
      frame = requestAnimationFrame(loop)
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvasEl.width = Math.floor(width * dpr)
      canvasEl.height = Math.floor(height * dpr)
      canvasEl.style.width = `${width}px`
      canvasEl.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.round(Math.min(130, Math.max(30, (width * height) / 18000)))
      flakes = Array.from({ length: count }, makeFlake)
      start()
    }

    function handleVisibility() {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(frame)
      } else {
        running = true
        start()
      }
    }

    function handleMotionChange() {
      start()
    }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', handleMotionChange)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/*  Alambres de luces                                                  */
/* ------------------------------------------------------------------ */

const STRAND_WIDTH = 1000
const SEGMENTS = 7
const WIRE_TOP = 2
const WIRE_SAG = 14

const BULB_COLORS = ['#ff4d4d', '#ffd166', '#4ade80', '#60a5fa', '#f472b6', '#ff9f1c', '#a78bfa']

function buildWirePath() {
  const segment = STRAND_WIDTH / SEGMENTS
  let path = `M0 ${WIRE_TOP}`
  for (let i = 0; i < SEGMENTS; i++) {
    const start = i * segment
    const middle = start + segment / 2
    const end = start + segment
    path += ` Q ${middle} ${WIRE_TOP + WIRE_SAG} ${end} ${WIRE_TOP}`
  }
  return path
}

function buildBulbs() {
  const segment = STRAND_WIDTH / SEGMENTS
  const bulbs: { x: number; y: number }[] = []

  for (let i = 0; i < SEGMENTS; i++) {
    for (const t of [0.18, 0.5, 0.82]) {
      const x = i * segment + t * segment
      const y =
        (1 - t) * (1 - t) * WIRE_TOP +
        2 * (1 - t) * t * (WIRE_TOP + WIRE_SAG) +
        t * t * WIRE_TOP
      bulbs.push({ x, y })
    }
  }

  return bulbs
}

const WIRE_PATH = buildWirePath()
const BULBS = buildBulbs()

export function ChristmasLights() {
  return (
    <div className="christmas-lights" aria-hidden="true">
      <svg
        className="christmas-wire"
        viewBox={`0 0 ${STRAND_WIDTH} 30`}
        preserveAspectRatio="none"
      >
        <path d={WIRE_PATH} />
      </svg>

      {BULBS.map((bulb, index) => (
        <span
          key={index}
          className="christmas-bulb"
          style={
            {
              left: `${(bulb.x / STRAND_WIDTH) * 100}%`,
              top: `${bulb.y}px`,
              '--bulb-color': BULB_COLORS[index % BULB_COLORS.length],
              '--bulb-delay': `${(index * 0.17).toFixed(2)}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
