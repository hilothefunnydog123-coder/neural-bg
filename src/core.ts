export interface NeuralBackgroundOptions {
  /** Base color used for the connection lines + center glow. Hex recommended. Default '#00d4aa'. */
  color?: string
  /** Color of the connection lines. Default '#78b4ff'. */
  lineColor?: string
  /** Color of the firing "synapse" signals. Default '#00ffc8'. */
  signalColor?: string
  /** Color of the nodes. Default '#bfe6ff'. */
  nodeColor?: string
  /** Relative node count multiplier. Default 1. */
  density?: number
  /** Node drift speed. Default 0.15. */
  speed?: number
  /** Max distance (px) at which two nodes are connected. Default 120. */
  connectionDistance?: number
  /** Add a soft glow to the firing signals. Default true. */
  glow?: boolean
  /** 0..1 — how strongly nodes cluster toward the center ("brain core"). Default 0.6. */
  centerBias?: number
  /** Optional solid fill behind the network (else transparent). */
  background?: string
}

export interface NeuralBackgroundHandle {
  /** Stop the animation and remove listeners. */
  destroy(): void
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '')
  const v = m.length === 3 ? m.split('').map((c) => c + c).join('') : m
  const n = parseInt(v, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/**
 * Mount an animated neural-network background onto a <canvas>.
 * The canvas is sized to its CSS box (give it width/height via CSS).
 */
export function createNeuralBackground(
  canvas: HTMLCanvasElement,
  options: NeuralBackgroundOptions = {}
): NeuralBackgroundHandle {
  const {
    color = '#00d4aa',
    lineColor = '#78b4ff',
    signalColor = '#00ffc8',
    nodeColor = '#bfe6ff',
    density = 1,
    speed = 0.15,
    connectionDistance = 120,
    glow = true,
    centerBias = 0.6,
    background,
  } = options

  const ctx = canvas.getContext('2d')
  if (!ctx) return { destroy() {} }

  let gr = 0, gg = 212, gb = 170
  try {
    ;[gr, gg, gb] = hexToRgb(color)
  } catch {
    /* keep default teal */
  }

  let w = 0
  let h = 0
  let raf = 0
  type Pt = { x: number; y: number; vx: number; vy: number; r: number; ph: number }
  type Sig = { a: number; b: number; t: number; speed: number }
  let nodes: Pt[] = []
  let signals: Sig[] = []

  function build() {
    const base = Math.min(160, Math.max(40, (w * h) / 14000))
    const count = Math.round(base * density)
    const cx = w / 2
    const cy = h * 0.45
    nodes = []
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2
      const rad = Math.pow(Math.random(), 1 - centerBias * 0.6) * Math.min(w, h) * 0.5
      nodes.push({
        x: cx + Math.cos(ang) * rad * 1.4 + (Math.random() - 0.5) * w * 0.1,
        y: cy + Math.sin(ang) * rad + (Math.random() - 0.5) * h * 0.1,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        r: Math.random() * 1.6 + 0.6,
        ph: Math.random() * Math.PI * 2,
      })
    }
    signals = []
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    w = rect.width
    h = rect.height
    canvas.width = Math.max(1, Math.floor(w * dpr))
    canvas.height = Math.max(1, Math.floor(h * dpr))
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    build()
  }

  function frame() {
    ctx!.clearRect(0, 0, w, h)
    if (background) {
      ctx!.fillStyle = background
      ctx!.fillRect(0, 0, w, h)
    }

    const cx = w / 2
    const cy = h * 0.45
    const g = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.55)
    g.addColorStop(0, `rgba(${gr},${gg},${gb},0.10)`)
    g.addColorStop(1, `rgba(${gr},${gg},${gb},0)`)
    ctx!.fillStyle = g
    ctx!.fillRect(0, 0, w, h)

    for (const n of nodes) {
      n.x += n.vx
      n.y += n.vy
      n.ph += 0.02
      if (n.x < 0 || n.x > w) n.vx *= -1
      if (n.y < 0 || n.y > h) n.vy *= -1
    }

    // connections
    ctx!.strokeStyle = lineColor
    ctx!.lineWidth = 0.6
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]
        const b = nodes[j]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < connectionDistance) {
          ctx!.globalAlpha = (1 - d / connectionDistance) * 0.22
          ctx!.beginPath()
          ctx!.moveTo(a.x, a.y)
          ctx!.lineTo(b.x, b.y)
          ctx!.stroke()
        }
      }
    }
    ctx!.globalAlpha = 1

    // nodes
    ctx!.fillStyle = nodeColor
    for (const n of nodes) {
      const pulse = (Math.sin(n.ph) + 1) / 2
      ctx!.globalAlpha = 0.5 + pulse * 0.4
      ctx!.beginPath()
      ctx!.arc(n.x, n.y, n.r + pulse * 0.6, 0, Math.PI * 2)
      ctx!.fill()
    }
    ctx!.globalAlpha = 1

    // spawn signals
    if (signals.length < 22 && Math.random() < 0.35 && nodes.length) {
      const a = (Math.random() * nodes.length) | 0
      const near: number[] = []
      for (let j = 0; j < nodes.length; j++) {
        if (j === a) continue
        if (Math.hypot(nodes[a].x - nodes[j].x, nodes[a].y - nodes[j].y) < connectionDistance) near.push(j)
      }
      if (near.length) {
        signals.push({ a, b: near[(Math.random() * near.length) | 0], t: 0, speed: 0.015 + Math.random() * 0.02 })
      }
    }

    // draw signals
    signals = signals.filter((s) => s.t < 1)
    ctx!.fillStyle = signalColor
    for (const s of signals) {
      s.t += s.speed
      const a = nodes[s.a]
      const b = nodes[s.b]
      if (!a || !b) {
        s.t = 1
        continue
      }
      const x = a.x + (b.x - a.x) * s.t
      const y = a.y + (b.y - a.y) * s.t
      if (glow) {
        ctx!.shadowColor = signalColor
        ctx!.shadowBlur = 8
      }
      ctx!.globalAlpha = 1 - s.t
      ctx!.beginPath()
      ctx!.arc(x, y, 1.8, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.shadowBlur = 0
    }
    ctx!.globalAlpha = 1

    raf = requestAnimationFrame(frame)
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null
  if (ro) ro.observe(canvas)
  else window.addEventListener('resize', resize)
  resize()
  raf = requestAnimationFrame(frame)

  return {
    destroy() {
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      else window.removeEventListener('resize', resize)
    },
  }
}
