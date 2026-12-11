import { useMemo } from 'react'
import type { CSSProperties } from 'react'

export default function SnowfallOverlay(){
  const flakes=useMemo(()=>Array.from({length:24},(_,index)=>{
    const seed=(n:number)=>{const value=Math.sin((index+1)*n)*43758.5453;return value-Math.floor(value)}
    const duration=14+seed(17.23)*10
    return {
      left:`${seed(12.91)*100}%`,
      size:`${2.5+seed(33.7)*2.3}px`,
      duration:`${duration}s`,
      delay:`-${seed(49.2)*duration}s`,
      drift:`${(seed(66.1)-.5)*54}px`,
    }
  }),[])

  return <div className="snowfall-overlay" aria-hidden="true">
    {flakes.map((flake,index)=><span key={index} className="snowfall-flake" style={{
      left:flake.left,width:flake.size,height:flake.size,animationDuration:flake.duration,animationDelay:flake.delay,
      '--snow-drift':flake.drift,
    } as CSSProperties}/>) }
  </div>
}
