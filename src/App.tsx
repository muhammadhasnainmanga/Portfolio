import ChessBoard from './ChessBoard'
import DetailView from './DetailView'
import OverlayUI from './OverlayUI'
import SnowfallOverlay from './SnowfallOverlay'
import PortfolioView from './PortfolioView'
import { useEffect, useRef, useState } from 'react'

export default function App(){
  const [view,setView]=useState<'3d'|'portfolio'>('3d')
  const [transitioning,setTransitioning]=useState(false)
  const [entering,setEntering]=useState<'3d'|'portfolio'|null>(null)
  const transitionTimer=useRef<number|null>(null)
  const animationFrame=useRef<number|null>(null)
  const switchView=(next:'3d'|'portfolio')=>{
    if(next===view)return
    if(transitionTimer.current!==null)window.clearTimeout(transitionTimer.current)
    if(animationFrame.current!==null)window.cancelAnimationFrame(animationFrame.current)
    setTransitioning(true)
    setEntering(next)
    setView(next)
    animationFrame.current=window.requestAnimationFrame(()=>setEntering(null))
    transitionTimer.current=window.setTimeout(()=>setTransitioning(false),520)
  }
  useEffect(()=>()=>{
    if(transitionTimer.current!==null)window.clearTimeout(transitionTimer.current)
    if(animationFrame.current!==null)window.cancelAnimationFrame(animationFrame.current)
  },[])
  return <main className={`app-shell ${view==='portfolio'?'portfolio-shell':''}`}>
    <header className="topbar glass view-topbar">
      <nav className="view-switch" aria-label="Portfolio view">
        <button className={view==='3d'?'is-active':''} aria-pressed={view==='3d'} onClick={()=>switchView('3d')}>3D View</button>
        <button className={view==='portfolio'?'is-active':''} aria-pressed={view==='portfolio'} onClick={()=>switchView('portfolio')}>Portfolio</button>
      </nav>
    </header>
    {(view==='3d'||transitioning)&&<section className={`stage view-layer ${view==='3d'?'is-active':entering==='3d'?'is-entering':'is-leaving'}`} id="home" aria-label="Interactive 3D portfolio">
      <ChessBoard/><SnowfallOverlay/><OverlayUI/>
    </section>}
    {(view==='portfolio'||transitioning)&&<div className={`portfolio-layer view-layer ${view==='portfolio'?'is-active':entering==='portfolio'?'is-entering':'is-leaving'}`}><PortfolioView/></div>}
    <DetailView backLabel={view==='3d'?'Back to board':'Back to portfolio'}/>
  </main>
}
