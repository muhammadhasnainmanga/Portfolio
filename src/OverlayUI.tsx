import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, FileText, Github, Globe, AudioLines, ChevronLeft, ChevronRight, VolumeX, X } from 'lucide-react'
import { showcases, previewCardIds, portfolioSections } from './data'
import { usePortfolioStore } from './usePortfolioStore'

type CardSlide = { id: string; detailId: string; title: string; description: string }

export default function OverlayUI({ openPortfolio }: { openPortfolio: (section: string) => void }) {
  const activeId = usePortfolioStore(s => s.activeId)
  const selected = usePortfolioStore(s => s.selectedPiece)
  const muted = usePortfolioStore(s => s.muted)
  const toggle = usePortfolioStore(s => s.toggleMute)
  const selectPiece = usePortfolioStore(s => s.selectPiece)
  const clearSelection = usePortfolioStore(s => s.clearSelection)
  const [slideIndex, setSlideIndex] = useState(0)

  const activeItem = showcases.find(item => item.id === activeId)
  const currentSection = portfolioSections.find(section => section.id === selected)
  const sectionItems = selected ? previewCardIds[selected]
    .map(id => showcases.find(item => item.id === id))
    .filter((item): item is (typeof showcases)[number] => Boolean(item)) : []

  const slides: CardSlide[] = selected === 'skills' && activeItem?.previewItems?.length
    ? activeItem.previewItems.map((item, index) => ({ id: `skills-${index}`, detailId: activeItem.id, ...item }))
    : sectionItems.map(item => ({ id: item.id, detailId: item.id, title: item.title, description: item.description }))


  useEffect(() => {
    const selectedIndex = slides.findIndex(slide => slide.detailId === activeId)
    setSlideIndex(Math.max(0, selectedIndex))
  }, [activeId, selected])

  const slide = slides[Math.min(slideIndex, Math.max(0, slides.length - 1))]
  const slideItem = showcases.find(item => item.id === slide?.detailId)
  const moveSlide = (direction: -1 | 1) => {
    setSlideIndex(index => (index + direction + slides.length) % slides.length)
  }
  const openDetails = () => {
    const item = showcases.find(entry => entry.id === slide?.detailId)
    if (!item) return
    const section = item.sectionId === 'about'
      ? item.id === 'education' ? 'education' : item.id === 'about' ? 'about' : 'interests'
      : item.sectionId
    openPortfolio(section)
  }

  return <>
    {!selected && <div className="board-discovery-hint">Select a piece to explore <span>Drag to look around</span></div>}
    {portfolioSections.map((section, index) => (
      <div key={section.id} id={`board-label-${section.id}`} className="board-label-anchor">
        <div className="board-label-arrival" style={{ animationDelay: `${1100 + index * 105}ms` }}>
          <button className={`piece-label ${selected === section.id ? 'is-selected' : selected ? 'is-dimmed' : ''}`}
            data-tracker-action="section_open" data-tracker-project={section.id}
            onClick={() => selectPiece(section.id)} aria-label={`Open ${section.label}`} aria-pressed={selected === section.id}>
            <span aria-hidden="true">{section.icon}</span>{section.label}
          </button>
        </div>
      </div>
    ))}
    <a className="board-resume-link" href="/resume.pdf" target="_blank" rel="noreferrer"><FileText size={16}/> Résumé <ArrowUpRight size={13}/></a>
    <button className="sound-button sound-control" onClick={toggle} aria-label={muted ? 'Turn nature sounds on' : 'Mute nature sounds'} title={muted ? 'Turn nature sounds on' : 'Mute nature sounds'}>
      {muted ? <VolumeX size={16}/> : <AudioLines size={16}/>}
    </button>
    {activeItem && slide && <aside className="preview-card glass has-item" aria-live="polite">
      <button className="card-close" onClick={clearSelection} aria-label="Close project card" title="Close card"><X size={14}/></button>
      <div className="card-topline">
        <span className="eyebrow">{currentSection?.label ?? 'Welcome'}</span>
        {slides.length > 1 && <span className="card-count">{String(slideIndex + 1).padStart(2, '0')} <i/> {String(slides.length).padStart(2, '0')}</span>}
      </div>
      <h2 key={slide.id} className="preview-slide-title">{slide.title}</h2>
      <p key={`${slide.id}-description`} className="card-description">{slide.description}</p>
      {slides.length > 1 && <div className="preview-card-pagination" aria-label="Browse portfolio items">
        <button onClick={() => moveSlide(-1)} aria-label="Previous item"><ChevronLeft size={15}/></button>
        <div className="preview-card-progress">{slides.map((entry, index) => <button key={entry.id} className={`card-page-dot ${index === slideIndex ? 'is-active' : ''}`} data-tracker-action={selected === 'projects' ? 'project_select' : undefined} data-tracker-project={selected === 'projects' ? entry.detailId : undefined} onClick={() => setSlideIndex(index)} aria-label={`Show ${entry.title}`} aria-pressed={index === slideIndex}/>)}</div>
        <button onClick={() => moveSlide(1)} aria-label="Next item"><ChevronRight size={15}/></button>
      </div>}
      {selected === 'projects' && <div className="board-project-links">
        {slideItem?.link && <a href={slideItem.link.url} data-tracker-action="project_live_click" data-tracker-project={slideItem.id} target="_blank" rel="noreferrer"><Globe size={14}/>Live website<ArrowUpRight size={13}/></a>}
        {slideItem?.repo && <a href={slideItem.repo.url} data-tracker-action="project_repo_click" data-tracker-project={slideItem.id} target="_blank" rel="noreferrer"><Github size={14}/>Source code</a>}
      </div>}
      <button className="explore-button" data-tracker-action={selected === 'projects' ? 'project_explore_click' : undefined} data-tracker-project={selected === 'projects' ? slideItem?.id : undefined} onClick={openDetails}>View in portfolio <ArrowDownRight size={15}/></button>
    </aside>}
  </>
}
