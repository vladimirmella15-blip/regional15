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
  rotation: number
  spin: number
  design: 'dot' | 'star' | 'crystal'
}

interface Gift {
  x: number
  y: number
  size: number
  speed: number
  drift: number
  sway: number
  phase: number
  rotation: number
  color: string
  ribbon: string
  alpha: number
}

const GIFT_PALETTE = [
  { box: '#d62839', ribbon: '#ffe8b0' },
  { box: '#1d7a46', ribbon: '#ffd166' },
  { box: '#c1121f', ribbon: '#f1faee' },
  { box: '#2a6f97', ribbon: '#ffd166' },
  { box: '#7c3aed', ribbon: '#ffe8b0' },
  { box: '#e76f51', ribbon: '#ffffff' },
]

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
    let gifts: Gift[] = []
    let width = 0
    let height = 0
    let frame = 0
    let lastTime = 0
    let running = true

    const makeFlake = (): Flake => {
      const roll = Math.random()
      const design = roll < 0.32 ? 'dot' : roll < 0.68 ? 'star' : 'crystal'
      const radius = Math.random() > 0.82
        ? 7 + Math.random() * 3
        : 2.5 + Math.random() * 4

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        speed: 14 + Math.random() * 32,
        drift: -8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5,
        rotation: Math.random() * Math.PI,
        spin: 0.08 + Math.random() * 0.35,
        design,
      }
    }

    const makeGift = (): Gift => {
      const palette = GIFT_PALETTE[Math.floor(Math.random() * GIFT_PALETTE.length)]
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: 12 + Math.random() * 14,
        speed: 26 + Math.random() * 30,
        drift: -5 + Math.random() * 10,
        sway: 8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        rotation: -0.35 + Math.random() * 0.7,
        color: palette.box,
        ribbon: palette.ribbon,
        alpha: 0.78 + Math.random() * 0.22,
      }
    }

    function drawGift(gift: Gift, time: number) {
      const wobble = Math.sin(time / 850 + gift.phase) * 0.22
      const w = gift.size
      const h = gift.size * 0.82

      context.save()
      context.translate(gift.x, gift.y)
      context.rotate(gift.rotation + wobble)
      context.globalAlpha = gift.alpha

      // Caja
      context.fillStyle = gift.color
      context.shadowColor = 'rgba(0, 0, 0, 0.22)'
      context.shadowBlur = 6
      context.shadowOffsetY = 3
      context.fillRect(-w / 2, -h / 2, w, h)

      // Tapa
      context.shadowColor = 'transparent'
      context.shadowBlur = 0
      context.shadowOffsetY = 0
      context.fillStyle = 'rgba(0, 0, 0, 0.12)'
      context.fillRect(-w / 2, -h / 2, w, h * 0.22)

      // Cintas
      context.fillStyle = gift.ribbon
      context.fillRect(-w * 0.09, -h / 2, w * 0.18, h)
      context.fillRect(-w / 2, -h * 0.08, w, h * 0.16)

      // Lazo
      context.beginPath()
      context.ellipse(-w * 0.13, -h / 2, w * 0.15, h * 0.1, -0.55, 0, Math.PI * 2)
      context.fill()
      context.beginPath()
      context.ellipse(w * 0.13, -h / 2, w * 0.15, h * 0.1, 0.55, 0, Math.PI * 2)
      context.fill()
      context.beginPath()
      context.arc(0, -h / 2, w * 0.07, 0, Math.PI * 2)
      context.fill()

      // Brillo lateral
      context.fillStyle = 'rgba(255, 255, 255, 0.3)'
      context.fillRect(-w / 2 + 1, -h / 2 + 1, 1.5, h - 2)

      context.restore()
    }

    function drawFlake(flake: Flake, time: number, animate: boolean) {
      const twinkle = animate ? 0.65 + 0.35 * Math.sin(time / 650 + flake.phase) : 0.9
      const alpha = flake.alpha * twinkle
      const radius = flake.radius
      const color = `rgba(255,255,255,${alpha})`

      context.save()
      context.translate(flake.x, flake.y)
      context.rotate(flake.rotation + (animate ? (time / 1000) * flake.spin : 0))
      context.strokeStyle = color
      context.fillStyle = color
      context.lineCap = 'round'
      context.lineJoin = 'round'
      context.lineWidth = Math.max(0.7, radius * 0.16)
      context.shadowColor = 'rgba(255,255,255,0.8)'
      context.shadowBlur = radius > 3.8 ? radius * 2.2 : 0

      if (flake.design === 'dot' || radius < 2.8) {
        context.beginPath()
        context.arc(0, 0, radius, 0, Math.PI * 2)
        context.fill()
      } else if (flake.design === 'star') {
        for (let arm = 0; arm < 6; arm++) {
          const angle = (arm * Math.PI) / 3
          context.beginPath()
          context.moveTo(0, 0)
          context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
          context.stroke()

          const branchX = Math.cos(angle) * radius * 0.58
          const branchY = Math.sin(angle) * radius * 0.58
          for (const offset of [-0.55, 0.55]) {
            context.beginPath()
            context.moveTo(branchX, branchY)
            context.lineTo(
              branchX + Math.cos(angle + offset) * radius * 0.32,
              branchY + Math.sin(angle + offset) * radius * 0.32
            )
            context.stroke()
          }
        }
        context.beginPath()
        context.arc(0, 0, radius * 0.13, 0, Math.PI * 2)
        context.fill()
      } else {
        // Cristal: hexágono con radios internos.
        context.beginPath()
        for (let side = 0; side < 6; side++) {
          const angle = (side * Math.PI) / 3
          const x = Math.cos(angle) * radius * 0.62
          const y = Math.sin(angle) * radius * 0.62
          if (side === 0) context.moveTo(x, y)
          else context.lineTo(x, y)
        }
        context.closePath()
        context.stroke()

        for (let arm = 0; arm < 6; arm++) {
          const angle = (arm * Math.PI) / 3
          context.beginPath()
          context.moveTo(Math.cos(angle) * radius * 0.24, Math.sin(angle) * radius * 0.24)
          context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
          context.stroke()
        }
        context.beginPath()
        context.arc(0, 0, radius * 0.12, 0, Math.PI * 2)
        context.fill()
      }

      context.restore()
    }

    function paint(time: number, animate: boolean) {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      const delta = animate ? Math.min(0.05, (time - lastTime) / 1000 || 0) : 0
      lastTime = time

      if (animate) {
        for (const gift of gifts) {
          gift.y += gift.speed * delta
          gift.x += (gift.drift + Math.sin(time / 1200 + gift.phase) * gift.sway) * delta

          if (gift.y > height + gift.size) {
            gift.y = -gift.size - Math.random() * 90
            gift.x = Math.random() * width
          }
          if (gift.x < -gift.size * 2) gift.x = width + gift.size * 2
          if (gift.x > width + gift.size * 2) gift.x = -gift.size * 2

          drawGift(gift, time)
        }
      }

      for (const flake of flakes) {
        if (animate) {
          flake.y += flake.speed * delta
          flake.x += (flake.drift + Math.sin(time / 1600 + flake.phase) * 10) * delta

          if (flake.y > height + flake.radius * 2) {
            flake.y = -flake.radius * 2
            flake.x = Math.random() * width
          }
          if (flake.x < -flake.radius * 3) flake.x = width + flake.radius * 3
          if (flake.x > width + flake.radius * 3) flake.x = -flake.radius * 3
        }

        drawFlake(flake, time, animate)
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

      const count = Math.round(Math.min(220, Math.max(80, (width * height) / 9000)))
      flakes = Array.from({ length: count }, makeFlake)

      const giftCount = Math.round(Math.min(14, Math.max(4, width / 130)))
      gifts = Array.from({ length: giftCount }, makeGift)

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

export function ChristmasTopBar() {
  return (
    <div className="christmas-topbar" aria-hidden="true">
      <ChristmasLights />
    </div>
  )
}
