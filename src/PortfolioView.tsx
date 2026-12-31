import { ArrowUpRight, FileText, Mail, Network, ChevronDown, Github, Globe, Cloud, ZoomIn, ZoomOut, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { showcases, socialLinks } from './data'
import { trackPortfolioEvent } from './analytics'
import portrait from './assets/developer.jpeg'
import pastPaperLogo from './assets/pastpaper-board-logo.png'
import barberLogo from './assets/szcutz-logo.png'
import safeKitchenLogo from './assets/safekitchen-logo.png'
import habibCrest from './assets/habib-crest.png'
import adamjeeCrest from './assets/adamjee-crest.png'
import guardsCrest from './assets/guards-public-school-crest.png'
import pastPaperShot from './assets/pastpaper-card-preview.png'
import barberShot from './assets/barber-card-preview.png'
import safeKitchenShot from './assets/safekitchen-dashboard.png'
import chessPawn from './assets/chess-pawn.png'
import { siCloudinary, siRaspberrypi, siJavascript, siNodedotjs, siExpress, siPython, siPostgresql, siJsonwebtokens, siGit, siGithub, siSelenium, siReact, siCplusplus, siLeetcode, siCodeforces, siHackerrank, siCloudflare } from 'simple-icons'

type SimpleMark = { hex: string; path: string }
type Skill = { name: string; icon?: SimpleMark; fallback?: LucideIcon; color?: string }
const skillPills: Skill[] = [
  { name: 'JavaScript', icon: siJavascript }, { name: 'Python', icon: siPython }, { name: 'C++', icon: siCplusplus },
  { name: 'Node.js', icon: siNodedotjs }, { name: 'Express.js', icon: siExpress },
  { name: 'FastAPI', icon: siPython }, { name: 'REST APIs', fallback: Network, color: '#4e7e86' },
  { name: 'React', icon: siReact },
  { name: 'PostgreSQL', icon: siPostgresql }, { name: 'MySQL', icon: siPostgresql },
  { name: 'Azure', fallback: Cloud, color: '#1687cf' }, { name: 'Cloudflare', icon: siCloudflare }, { name: 'R2 Storage', icon: siCloudflare },
  { name: 'Git', icon: siGit }, { name: 'Selenium', icon: siSelenium },
  { name: 'Cloudinary', icon: siCloudinary }, { name: 'JWT & Authentication', icon: siJsonwebtokens },
]
const email = 'muhammadhasnainmanga@gmail.com'
const emailUrl = `mailto:${email}`
const projectMedia = [
  { logo: pastPaperLogo, screenshot: pastPaperShot },
  { logo: barberLogo, screenshot: barberShot },
  { logo: safeKitchenLogo, screenshot: safeKitchenShot },
]
const education = [
  { name: 'Habib University', level: 'Undergraduate', detail: 'Computer Engineering studies - 70% scholarship', logo: habibCrest },
  { name: 'Adamjee Government Science College', level: 'Intermediate', detail: 'Computer Science - 87%', logo: adamjeeCrest },
  { name: 'Guards Public School', level: 'School', detail: 'Computer Science - 88%', logo: guardsCrest },
]
const interests = [
  { title: 'Video editing', image: '/logos/capcut.png', mark: undefined, stat: '30+ videos & 1M+ views', text: 'I’ve edited more than 30 videos from raw footage to final export. Together, they’ve reached over a million views.', url: undefined },
  { title: 'Chess', image: chessPawn, mark: undefined, stat: '1200+ ELO', text: 'I enjoy working through positions, spotting patterns, and learning from the games I lose.', url: 'https://www.chess.com/member/hasnainrafiq234' },
  { title: 'Competitive programming', image: undefined, mark: siCodeforces, stat: '500+ problems solved', text: 'I practise algorithms and data structures across online judges. Working through unfamiliar problems keeps me curious and sharp.', url: 'https://codeforces.com/profile/muhammadhasnainmanga' },
  { title: 'Electronics', image: undefined, mark: siRaspberrypi, stat: 'Code meets hardware', text: 'I like building things I can interact with, from a remote-controlled light to sensor-based monitoring systems.', url: undefined },
]

function BrandMark({ mark }: { mark: SimpleMark }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill={`#${mark.hex}`} d={mark.path}/></svg>
}

function SkillMark({ skill }: { skill: Skill }) {
  if (skill.icon) return <span className="reference-skill-mark"><BrandMark mark={skill.icon}/></span>
  const Icon = skill.fallback!
  return <Icon className="reference-skill-mark" style={{ color: skill.color }} aria-hidden="true"/>
}

function SocialMark({ name }: { name: string }) {
  if (name === 'LinkedIn') return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.56v11.452H3.56z"/></svg>
  const marks: Record<string, SimpleMark> = { GitHub: siGithub, LeetCode: siLeetcode, Codeforces: siCodeforces, HackerRank: siHackerrank }
  return <BrandMark mark={marks[name]}/>
}

function Availability() {
  return <p className="availability-badge"><span aria-hidden="true"/>Available for Remote Full Stack &amp; Software Internship</p>
}

export default function PortfolioView() {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hoveredDock, setHoveredDock] = useState<number | null>(null)
  const [activeCertificate, setActiveCertificate] = useState<number | null>(null)
  const [certificateZoom, setCertificateZoom] = useState(1)
  const [certificateDrag, setCertificateDrag] = useState({ x: 0, y: 0 })
  const touchStart = useRef<{ x: number; y: number; distance?: number } | null>(null)
  const portfolioRef = useRef<HTMLDivElement>(null)
  const projects = showcases.filter(item => item.sectionId === 'projects')
  const certificates = showcases.filter(item => item.sectionId === 'achievements' && item.image)
  const socials = ['GitHub', 'LinkedIn'].map(name => socialLinks.find(link => link.name === name)!)
  const toggleDetails = (id: string) => setExpandedId(current => current === id ? null : id)
  const changeCertificateZoom = (amount: number) => setCertificateZoom(value => Math.min(4, Math.max(0.5, Math.round((value + amount) * 100) / 100)))
  const dockMotion = (index: number): CSSProperties => {
    const distance = hoveredDock === null ? 2 : Math.abs(index - hoveredDock)
    const scale = distance === 0 ? 1.3 : distance === 1 ? 1.12 : 1
    return { '--dock-scale': scale, '--dock-shift': `${(1 - scale) * 30}px` } as CSSProperties
  }
  const trackDockPointer = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-dock-item]')]
    let nearest = -1
    let distance = Infinity
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect()
      const delta = Math.abs(event.clientX - rect.left - rect.width / 2)
      if (delta < distance) { nearest = index; distance = delta }
    })
    setHoveredDock(distance < 48 ? nearest : null)
  }

  useEffect(() => {
    const root = portfolioRef.current
    if (!root) return
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          const section = entry.target.id
          if (['projects', 'skills', 'about', 'achievements', 'education', 'interests', 'contact'].includes(section)) {
            trackPortfolioEvent({ type: 'section_view', resourceId: section as 'projects' | 'skills' | 'about' | 'achievements' | 'education' | 'interests' | 'contact' })
          }
          observer.unobserve(entry.target)
        }
      })
    }, { root: root.closest('.portfolio-layer'), threshold: 0.01 })
    root.querySelectorAll('.reference-section, .reference-contact').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (activeCertificate === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveCertificate(null)
      if (event.key === '+' || event.key === '=') changeCertificateZoom(0.25)
      if (event.key === '-') changeCertificateZoom(-0.25)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [activeCertificate])

  return <div className="magic-portfolio recruiter-portfolio" ref={portfolioRef}>
    <main className="reference-column">
      <section className="reference-hero" id="top">
        <div className="reference-hero-copy">
          <Availability/>
          <h1>Muhammad Hasnain Manga</h1>
          <p>Backend &amp; Full-Stack Developer</p>
          <div className="hero-contact-actions">
            <a className="profile-email" href={emailUrl}>{email}<ArrowUpRight size={14}/></a>
            <a className="resume-link" href="/resume.pdf" target="_blank" rel="noreferrer"><FileText size={15}/> View résumé <ArrowUpRight size={13}/></a>
          </div>
        </div>
        <div className="portrait-orbit-stage">
          <i className="portrait-orbit portrait-orbit-gold"/><i className="portrait-orbit portrait-orbit-sage"/>
          <img className="hero-portrait" src={portrait} alt="Muhammad Hasnain Manga, backend and full-stack developer"/>
          <span className="portrait-university-mark">H<small>HU</small></span>
        </div>
      </section>

      <section className="reference-section" id="about">
        <h2>About</h2>
        <p>I'm a Full-Stack Developer focused on building practical software products, from backend architecture and database design to frontend development and deployment. My experience includes developing web applications, automating large document-processing workflows, and integrating cloud services with connected hardware. I have worked primarily with Node.js, REST APIs, MySQL, Cloud Storage, Cloudfare, and Azure.</p>
      </section>

      <section className="reference-section" id="skills">
        <h2>Skills</h2>
        <div className="reference-skill-pills">{skillPills.map(skill => <span className="reference-skill" key={skill.name}><SkillMark skill={skill}/>{skill.name}</span>)}</div>
      </section>

      <section className="reference-section experience-section" id="projects">
        <h2>Project Experience</h2>
        {projects.map((item, index) => <article className="experience-project" key={item.id}>
          <div className="experience-heading">
            <button className="reference-row" data-tracker-action="project_expand" data-tracker-project={item.id} onClick={() => toggleDetails(item.id)} aria-expanded={expandedId === item.id} aria-controls={`project-detail-${item.id}`}>
              <span className="reference-logo convex-logo"><img src={projectMedia[index].logo} alt=""/></span>
              <span className="reference-row-copy"><span className="reference-row-heading"><b>{item.title}</b><ChevronDown size={15}/></span><small>{item.category}</small></span>
            </button>
            <div className="project-links-inline">
              <a className="project-website project-live" data-tracker-action="project_live_click" data-tracker-project={item.id} href={item.link?.url} target="_blank" rel="noreferrer" title="Visit live website" aria-label={`Visit ${item.title} website`}><Globe size={18}/></a>
              {item.repo?.url && <a className="project-website project-github" data-tracker-action="project_repo_click" data-tracker-project={item.id} href={item.repo.url} target="_blank" rel="noreferrer" title="View source on GitHub" aria-label={`View ${item.title} GitHub repository`}><Github size={17}/></a>}
            </div>
          </div>
          <p className="experience-summary">{item.description}</p>
          <div className={`reference-inline-collapse ${expandedId === item.id ? 'is-open' : ''}`} id={`project-detail-${item.id}`} inert={expandedId !== item.id}>
            <div className="experience-detail">
              <p className="project-continuation">{item.highlights.join(' ')}</p>
              <a className="experience-showcase" data-tracker-action="project_live_click" data-tracker-project={item.id} href={item.link?.url} target="_blank" rel="noreferrer" aria-label={`View ${item.title} live`}><img src={projectMedia[index].screenshot} alt={`${item.title} website preview`} loading="lazy"/></a>
            </div>
          </div>
        </article>)}
      </section>

      <section className="reference-section achievements-section" id="achievements">
        <h2>Achievements</h2>
        <div className="achievement-category">
          <h3>Problem solving</h3>
          <div className="problem-solving-row">
            <p className="solved-count"><strong>500+</strong></p>
            <p className="solved-context">Solved 500+ programming problems across competitive programming and coding platforms, building practical experience in data structures, algorithms, problem-solving, and optimization.</p>
            <nav className="coding-profile-links" aria-label="Programming profiles">
              {['LeetCode', 'Codeforces', 'HackerRank'].map(name => <a key={name} href={socialLinks.find(link => link.name === name)?.url} target="_blank" rel="noreferrer" aria-label={`View my ${name} profile`}><span>{name}</span><ArrowUpRight size={12}/></a>)}
            </nav>
          </div>
        </div>
        <div className="achievement-category">
          <h3>HackerRank badges</h3>
          <div className="rank-badges">{['Problem Solving', 'SQL', 'C', 'C++'].map(name => <a key={name} href={socialLinks.find(link => link.name === 'HackerRank')?.url} target="_blank" rel="noreferrer" aria-label={`View ${name} five-star badge on HackerRank`}><span className="convex-logo"><SocialMark name="HackerRank"/></span><strong>{name}</strong><span className="badge-stars" aria-label="5 stars">★★★★★</span></a>)}</div>
        </div>
        <div className="achievement-category">
          <h3>Certificates</h3><p>Four HackerRank skill certifications, including SQL through advanced level.</p>
          <div className="certificate-gallery">{certificates.map((item, index) => <button className="certificate-gallery-card" type="button" key={item.id} data-tracker-action="certificate_open" data-tracker-item={item.id} onClick={() => { setActiveCertificate(index); setCertificateZoom(1); setCertificateDrag({ x: 0, y: 0 }) }} aria-label={`View ${item.title} certificate`}><img src={item.image} alt={`${item.title} certificate awarded to Muhammad Hasnain Manga`} loading="lazy"/><strong>{item.title}<ArrowUpRight size={13}/></strong><small>{item.date}</small></button>)}</div>
        </div>
      </section>

      <section className="reference-section" id="education">
        <h2>Education</h2>
        <div className="reference-rows education-rows">{education.map(item => <div className="reference-row static" key={item.name}>
          <span className="reference-logo convex-logo"><img src={item.logo} alt={`${item.name} crest`}/></span>
          <span className="reference-row-copy"><b>{item.name}</b><span className="education-level">{item.level}</span><small>{item.detail}</small></span>
        </div>)}</div>
      </section>

      <section className="reference-section" id="interests">
        <header className="reference-interest-heading"><h2>Interests</h2><p className="reference-interest-intro">A few things I enjoy learning, making, and getting better at.</p></header>
        <div className="reference-interest-timeline">{interests.map(item => <article className="interest-timeline-entry" key={item.title}>
          <span className="interest-timeline-node convex-logo" aria-hidden="true">{item.image ? <img src={item.image} alt=""/> : <BrandMark mark={item.mark!}/>}</span>
          <div className="interest-timeline-copy"><header><h3>{item.title}</h3><small>{item.stat}</small></header><p>{item.text}</p>{item.url && <a href={item.url} target="_blank" rel="noreferrer">View profile<ArrowUpRight size={13}/></a>}</div>
        </article>)}</div>
      </section>

      <section className="reference-contact" id="contact">
        <h2>Let’s work together</h2><Availability/>
        <p>I’m looking for a team where I can contribute to backend and full-stack development. Have a role or project in mind?</p>
        <a className="profile-email" href={emailUrl}><Mail size={17}/>{email}</a>
        <p>Or <a href={socials.find(item => item.name === 'LinkedIn')?.url} target="_blank" rel="noreferrer">connect with me on LinkedIn<ArrowUpRight size={13}/></a>.</p>
      </section>
      <div className="reference-bottom-space"/>
    </main>
    {activeCertificate === null && createPortal(<nav className="reference-dock connection-dock" aria-label="Contact and profiles" onPointerMove={trackDockPointer} onPointerLeave={() => setHoveredDock(null)}>
      <a data-dock-item="0" style={dockMotion(0)} data-tooltip="Email" href={emailUrl} aria-label="Email Muhammad Hasnain Manga"><Mail size={18}/></a>
      {socials.map((item, index) => <a data-dock-item={index + 1} style={dockMotion(index + 1)} data-tooltip={item.name} key={item.name} href={item.url} target="_blank" rel="noreferrer" aria-label={item.name}><SocialMark name={item.name}/></a>)}
    </nav>, document.body)}
    {activeCertificate !== null && certificates[activeCertificate] && createPortal(<div className="certificate-lightbox" role="dialog" aria-modal="true" aria-label={`${certificates[activeCertificate].title} certificate`} onClick={() => setActiveCertificate(null)} onTouchStart={event => { const t = event.touches; touchStart.current = t.length > 1 ? { x: 0, y: 0, distance: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) } : { x: t[0].clientX, y: t[0].clientY } }} onTouchMove={event => { if (event.touches.length > 1 && touchStart.current?.distance) { const t = event.touches; const distance = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); setCertificateZoom(Math.min(4, Math.max(0.5, distance / touchStart.current.distance))) } }} onTouchEnd={event => { if (event.changedTouches.length && touchStart.current && !touchStart.current.distance && event.changedTouches[0].clientY - touchStart.current.y > 95 && certificateZoom <= 1.05) setActiveCertificate(null); touchStart.current = null }}>
      <div className="certificate-viewer-toolbar" onClick={event => event.stopPropagation()}><div className="certificate-viewer-controls"><button type="button" className="viewer-fit" onClick={() => { setCertificateZoom(1); setCertificateDrag({ x: 0, y: 0 }) }}>Fit</button><button type="button" aria-label="Zoom out" onClick={() => changeCertificateZoom(-0.25)}><ZoomOut size={18}/></button><span className="viewer-zoom-value" aria-live="polite">{Math.round(certificateZoom * 100)}%</span><button type="button" aria-label="Zoom in" onClick={() => changeCertificateZoom(0.25)}><ZoomIn size={18}/></button><button type="button" className="viewer-close" aria-label="Close certificate" onClick={() => setActiveCertificate(null)}><X size={21}/></button></div></div>
      <div className="certificate-viewer-stage" onClick={event => event.stopPropagation()} onWheel={event => { if (event.deltaY < 0) changeCertificateZoom(0.12); else changeCertificateZoom(-0.12) }} onDoubleClick={() => setCertificateZoom(value => value === 1 ? 2 : 1)}><img className="certificate-viewer-image" src={certificates[activeCertificate].image} alt={`${certificates[activeCertificate].title} certificate`} draggable={false} style={{ transform: `translate(${certificateDrag.x}px, ${certificateDrag.y}px) scale(${certificateZoom})` }} onPointerDown={event => { if (certificateZoom > 1) { event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.dataset.dragX = String(event.clientX); event.currentTarget.dataset.dragY = String(event.clientY) } }} onPointerMove={event => { const el = event.currentTarget; if (event.buttons === 1 && certificateZoom > 1 && el.dataset.dragX) { const dx = event.clientX - Number(el.dataset.dragX); const dy = event.clientY - Number(el.dataset.dragY); setCertificateDrag(value => ({ x: value.x + dx, y: value.y + dy })); el.dataset.dragX = String(event.clientX); el.dataset.dragY = String(event.clientY) } }} onPointerUp={event => { delete event.currentTarget.dataset.dragX; delete event.currentTarget.dataset.dragY }}/></div>
      <div className="certificate-viewer-caption" onClick={event => event.stopPropagation()}>{certificates[activeCertificate].title}<span>·</span>{certificates[activeCertificate].date}</div>
    </div>, document.body)}
  </div>
}
