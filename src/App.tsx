import { Ban } from 'lucide-react'
import DetailView from './DetailView'
import OverlayUI from './OverlayUI'
import SnowfallOverlay from './SnowfallOverlay'
import PortfolioView from './PortfolioView'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const ChessBoard = lazy(() => import('./ChessBoard'))
const phoneScreen = window.matchMedia('(max-width: 599px), (pointer: coarse) and (orientation: landscape) and (max-height: 599px)')

export default function App(){
  const [phone, setPhone] = useState(phoneScreen.matches)
  useEffect(() => {
    const update = () => {
      setPhone(phoneScreen.matches)
      if (phoneScreen.matches) setView('portfolio')
    }
    phoneScreen.addEventListener('change', update)
    return () => phoneScreen.removeEventListener('change', update)
  }, [])
  const [view,setView]=useState<'3d'|'portfolio'>(phoneScreen.matches ? 'portfolio' : '3d')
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
        <button disabled={phone} title={phone ? '3D view is available on tablets and desktops' : undefined} className={view==='3d' ?'is-active':''} aria-pressed={view==='3d'} onClick={()=>switchView('3d')}>{phone && <Ban size={13} aria-hidden="true"/>} 3D View</button>
        <button className={view==='portfolio'?'is-active':''} aria-pressed={view==='portfolio'} onClick={()=>switchView('portfolio')}>Portfolio</button>
      </nav>
    </header>
    {!phone && (view==='3d'||transitioning)&&<section className={`stage view-layer ${view==='3d'?'is-active':entering==='3d'?'is-entering':'is-leaving'}`} id="home" aria-label="Interactive 3D portfolio">
      <Suspense fallback={null}><ChessBoard/></Suspense><SnowfallOverlay/><OverlayUI/>
    </section>}
    {(view==='portfolio'||transitioning)&&<div className={`portfolio-layer view-layer ${view==='portfolio'?'is-active':entering==='portfolio'?'is-entering':'is-leaving'}`}><PortfolioView/></div>}
    <DetailView backLabel={view==='3d'?'Back to board':'Back to portfolio'}/>
  </main>
}
