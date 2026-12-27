import { useLayoutEffect, useRef, memo } from 'react'
import { sky, seeded } from './city'
export const Scenery = memo(function Scenery() {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    sky(ref.current!.getContext('2d')!)
  }, [])
  const r = seeded(28)
  return (
    <div className="scenery">
      <canvas width={1920} height={1080} ref={ref} />
      <div className="dust">
        {Array.from({ length: 46 }, (_, i) => (
          <i
            key={i}
            style={{
              left: r() * 100 + '%',
              top: r() * 105 + '%',
              animationDelay: -r() * 8 + 's',
              animationDuration: 3 + r() * 7 + 's',
              width: 2 + r() * 9,
            }}
          />
        ))}
      </div>
    </div>
  )
})
