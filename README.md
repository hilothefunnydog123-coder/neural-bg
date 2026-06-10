# neural-bg

**Zero-dependency animated neural-network backgrounds for the AI era.** A 60fps, synapse-firing canvas — pulsing nodes, connection lines, and signals that fire along them, with a glowing core. Vanilla JS or React, in 3 lines.

![neural-bg preview](./demo/preview.svg)

> Built for the era where everything is "AI." Drop it behind a hero, a landing page, or a dashboard and it just looks _intelligent_.

- 🧠 Animated neural network with firing "synapse" signals
- ⚡ Pure `<canvas>` — **no dependencies**, no WebGL, ~3KB
- ♿ Respects `devicePixelRatio`, auto-resizes via `ResizeObserver`
- 🎨 Fully themeable (colors, density, speed, glow, center bias)
- ⚛️ First-class React component + framework-agnostic core

## Install

```bash
npm i neural-bg
```

## Vanilla

```js
import { createNeuralBackground } from 'neural-bg'

const canvas = document.querySelector('#bg')
const bg = createNeuralBackground(canvas, { color: '#00d4aa' })

// later: bg.destroy()
```

Give the canvas a size with CSS (it fills its box):

```css
#bg { position: fixed; inset: 0; width: 100%; height: 100%; }
```

## React

```tsx
import { NeuralBackground } from 'neural-bg/react'

export default function Hero() {
  return (
    <div style={{ position: 'relative', height: '100vh', background: '#040a12' }}>
      <NeuralBackground
        style={{ position: 'absolute', inset: 0 }}
        color="#00d4aa"
        signalColor="#00ffc8"
      />
      <h1 style={{ position: 'relative' }}>Your AI product</h1>
    </div>
  )
}
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | `'#00d4aa'` | Base color for the center glow |
| `lineColor` | `string` | `'#78b4ff'` | Connection line color |
| `signalColor` | `string` | `'#00ffc8'` | Firing-signal color |
| `nodeColor` | `string` | `'#bfe6ff'` | Node color |
| `density` | `number` | `1` | Node-count multiplier |
| `speed` | `number` | `0.15` | Node drift speed |
| `connectionDistance` | `number` | `120` | Max px distance to draw a connection |
| `glow` | `boolean` | `true` | Soft glow on the firing signals |
| `centerBias` | `number` | `0.6` | `0..1` — how tightly nodes cluster center |
| `background` | `string` | — | Optional solid fill behind the network |

## How it works

A center-weighted field of nodes drifts and pulses. Any two nodes closer than `connectionDistance` are linked with an opacity that fades with distance. Periodically a node "fires" — a bright signal travels along a connection to a neighbor and decays, like a synapse. Everything is drawn on a single 2D canvas with `requestAnimationFrame` and cleaned up on `destroy()`.

## Demo

Open [`demo/index.html`](./demo/index.html) in a browser — it's self-contained, no build needed.

## License

MIT © 2026 Neil Gilani
