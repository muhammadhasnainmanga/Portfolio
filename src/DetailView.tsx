import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { siNodedotjs, siReact, siExpress, siPython, siPostgresql, siMysql } from 'simple-icons'
import { showcases } from './data'
import { usePortfolioStore } from './usePortfolioStore'

const toolkitMarks = [
  { name: 'Node.js', mark: siNodedotjs },
  { name: 'React', mark: siReact },
  { name: 'Express.js', mark: siExpress },
  { name: 'Python', mark: siPython },
  { name: 'PostgreSQL', mark: siPostgresql },
  { name: 'MySQL', mark: siMysql },
]

function DetailVisual({ item }: { item: (typeof showcases)[number] }) {
  if (item.image) return <img className="detail-media-image is-certificate" src={item.image} alt={`${item.title} certificate awarded to Muhammad Hasnain Manga`}/>

  if (item.media?.length === 3 && item.media.every(media => media.kind === 'education')) {
    return <div className="detail-school-logos">{item.media.map(media=><div key={media.alt}><img src={media.src} alt={media.alt}/></div>)}</div>
  }

  if (item.id === 'skills') return <div className="detail-toolkit-grid">{toolkitMarks.map(({name,mark})=><div className="detail-toolkit-mark" key={name}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill={`#${mark.hex}`} d={mark.path}/></svg><span>{name}</span></div>)}</div>

  if (item.id === 'video-editing') return <div className="detail-proof-points"><div><strong>30+</strong><span>videos edited</span></div><div><strong>1M+</strong><span>views reached</span></div></div>

  const media = item.media?.[0]
  if (!media) return <div className="detail-mark-fallback" aria-hidden="true">{item.icon}</div>
  return <img className={`detail-media-image is-${media.kind}`} src={media.src} alt={media.alt}/>
}

export default function DetailView({backLabel='Back to board'}:{backLabel?:string}){
  const id=usePortfolioStore(s=>s.activeId), open=usePortfolioStore(s=>s.detailOpen), setDetail=usePortfolioStore(s=>s.setDetail)
  const item=showcases.find(s=>s.id===id)
  if(!open||!item)return null
  const index=showcases.indexOf(item)
  const mediaKind=item.image?'certificate':item.media?.[0]?.kind??'mark'

  return <main className="detail-view" aria-modal="true" role="dialog">
    <header className="detail-header"><button className="back-button" onClick={()=>setDetail(false)}><ArrowLeft size={17}/>{backLabel}</button><span className="detail-wordmark">Portfolio <span>/ {item.category}</span></span><span className="detail-index">{String(index+1).padStart(2,'0')} / {String(showcases.length).padStart(2,'0')}</span></header>
    <div className="detail-scroll">
      <section className="detail-hero">
        <div className="detail-hero-copy"><div className="detail-kicker">{item.category}</div><h1>{item.title}</h1><p>{item.description}</p><div className="tag-list detail-tags">{item.tags.map((tag,index)=><span className={`tag-tone-${index%5}`} key={tag}>{tag}</span>)}</div>{item.link&&<a className="detail-project-link" href={item.link.url} target="_blank" rel="noreferrer">{item.link.label}<ArrowUpRight size={15}/></a>}</div>
        <figure className={`detail-art detail-art-${mediaKind}`}><DetailVisual item={item}/></figure>
      </section>
      <section className="detail-columns"><article><span className="eyebrow">Overview</span><h2>{item.title}</h2><p>{item.detail}</p></article><article className="highlights"><span className="eyebrow">Key highlights</span>{item.highlights.map((highlight,i)=><div className="highlight-row" key={highlight}><span>{String(i+1).padStart(2,'0')}</span><p>{highlight}</p></div>)}</article></section>
    </div>
  </main>
}
