import { useEffect, useRef, type CSSProperties } from 'react'
import { createNeuralBackground, type NeuralBackgroundOptions } from './core'

export interface NeuralBackgroundProps extends NeuralBackgroundOptions {
  className?: string
  style?: CSSProperties
}

/**
 * React wrapper around createNeuralBackground.
 * Fills its parent by default — wrap it in a positioned container.
 */
export function NeuralBackground({ className, style, ...options }: NeuralBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const key = JSON.stringify(options)

  useEffect(() => {
    if (!ref.current) return
    const instance = createNeuralBackground(ref.current, options)
    return () => instance.destroy()
    // re-init only when options actually change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    />
  )
}
