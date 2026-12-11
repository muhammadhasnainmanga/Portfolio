import { ArrowUpRight, BriefcaseBusiness, House, Moon, Sun, Trophy, Clapperboard, Network, Code2, CircuitBoard, ChevronDown, Github, Globe } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { showcases, courses, socialLinks, type Showcase } from './data'
import portrait from './assets/developer.jpeg'
import pastPaperLogo from './assets/pastpaper-board-logo.png'
import barberLogo from './assets/szcutz-logo.png'
import habibCrest from './assets/habib-crest.png'
import adamjeeCrest from './assets/adamjee-crest.png'
import guardsSchoolCrest from './assets/guards-public-school-crest.png'
import pastPaperShot from './assets/pastpaper-card-preview.png'
import barberShot from './assets/barber-card-preview.png'
import safeKitchenShot from './assets/safekitchen-dashboard.png'
import safeKitchenLogo from './assets/safekitchen-logo.png'
import { siHtml5, siCss, siJavascript, siNodedotjs, siExpress, siPython, siFastapi, siMysql, siPostgresql, siJsonwebtokens, siGit, siGithub, siSelenium, siReact, siCplusplus, siLeetcode, siCodeforces, siHackerrank, siCloudflare } from 'simple-icons'
import { Cloud, type LucideIcon } from 'lucide-react'

type SimpleMark = { title: string; hex: string; path: string }
type Skill = { name: string; icon?: SimpleMark; fallback?: LucideIcon; color?: string }
const skillPills: Skill[] = [
  {name:'Node.js',icon:siNodedotjs},{name:'React',icon:siReact},{name:'Express.js',icon:siExpress},
  {name:'Python',icon:siPython},{name:'FastAPI',icon:siFastapi},{name:'JavaScript',icon:siJavascript},
  {name:'PostgreSQL',icon:siPostgresql},{name:'MySQL',icon:siMysql},{name:'REST APIs',fallback:Network,color:'#4e7e86'},
  {name:'JWT & Auth',icon:siJsonwebtokens},{name:'Microsoft Azure',fallback:Cloud,color:'#1687cf'},
  {name:'Cloudflare',icon:siCloudflare},{name:'Selenium',icon:siSelenium},{name:'Git',icon:siGit},
  {name:'HTML5',icon:siHtml5},{name:'CSS3',icon:siCss},{name:'C++',icon:siCplusplus},
]

const interestCards = [
  {title:'Video editing',icon:Clapperboard,art:'editing',stat:'30+ videos · 1M+ views',text:'I’ve edited more than 30 videos from raw footage to final export. Together, they’ve reached over a million views.'},
  {title:'Chess',icon:'pawn',art:'chess',stat:'1100+ ELO',text:'I enjoy the patience and pattern-spotting in chess, and have reached 1100+ ELO. I like thinking a few moves ahead and learning from each game.',url:'https://www.chess.com/member/hasnainrafiq234'},
  {title:'Competitive programming',icon:Code2,art:'code',stat:'500+ solved',text:'I’ve solved more than 500 problems across online judges. Regular practice keeps my data structures and algorithms sharp.'},
  {title:'Electronics',icon:CircuitBoard,art:'electronics',stat:'Hands-on builds',text:'I enjoy connecting code to physical things through small electronics projects. One example is a remote-controlled light.'},
]

function SkillMark({ skill }: { skill: Skill }) {
  if (skill.icon) return <svg className="reference-skill-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill={`#${skill.icon.hex}`} d={skill.icon.path}/></svg>
  const Icon = skill.fallback!
  return <Icon className="reference-skill-mark" style={{color:skill.color}} aria-hidden="true"/>
}

function SocialMark({ name }: { name: string }) {
  if (name === 'LinkedIn') return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.56v11.452H3.56z"/></svg>
  const icon = name === 'GitHub' ? siGithub : name === 'LeetCode' ? siLeetcode : name === 'Codeforces' ? siCodeforces : name === 'HackerRank' ? siHackerrank : null
  return icon ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill={`#${icon.hex}`} d={icon.path}/></svg> : null
}

function ProjectVisual({ id }: { id: string }) {
  const image = id === 'pastpaper' ? pastPaperShot : id === 'barber' ? barberShot : safeKitchenShot
  const name = id === 'pastpaper' ? 'PastPaper' : id === 'barber' ? 'SZ Cutz' : 'SafeKitchen'
  return <img className="reference-project-shot" src={image} alt={`${name} project screenshot`}/>
}

function PortfolioView() {
  const [dark, setDark] = useState(false)
  const [hoveredDock, setHoveredDock] = useState<number | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const portfolioRef = useRef<HTMLDivElement>(null)
  const toggleDetails = (item: Showcase) => setExpandedId(current => current === item.id ? null : item.id)
  const inlineDescription = (item: Showcase) => item.sectionId === 'projects'
    ? `${item.detail} ${item.highlights.slice(0, 2).join(' ')}`
    : item.detail
  const projects = showcases.filter(item => item.sectionId === 'projects')
  const certificates = showcases.filter(item => item.sectionId === 'achievements' && item.image)
  const socials = ['GitHub', 'LinkedIn', 'LeetCode', 'Codeforces', 'HackerRank'].map(name => socialLinks.find(item => item.name === name)!).filter(Boolean)
  const dockMotion = (index: number): CSSProperties => {
    const distance = hoveredDock === null ? 2 : Math.abs(index - hoveredDock)
    const scale = distance === 0 ? 1.48 : distance === 1 ? 1.25 : 1
    return { '--dock-scale': scale, '--dock-shift': `${(1 - scale) * 40}px` } as CSSProperties
  }
  const trackDockPointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-dock-item]')]
    let nearest = -1
    let distance = Infinity
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect()
      const delta = Math.abs(event.clientX - (rect.left + rect.width / 2))
      if (delta < distance) { nearest = index; distance = delta }
    })
    setHoveredDock(distance < 48 ? nearest : null)
  }

  useEffect(() => {
    const root = portfolioRef.current
    if (!root) return
    const sections = root.querySelectorAll<HTMLElement>('.reference-section, .reference-projects, .reference-contact')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { root: root.closest('.portfolio-layer'), threshold: 0.08, rootMargin: '0px 0px -5% 0px' })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return <div className={`magic-portfolio ${dark ? 'is-dark' : ''}`} ref={portfolioRef}>
    <main className="reference-column">
      <section className="reference-hero" id="top"><div className="reference-hero-copy"><h1>Hi, I’m Hasnain</h1><p>Early-career developer building practical web and connected products, from first idea through deployment.</p></div><div className="portrait-orbit-stage"><i className="portrait-orbit portrait-orbit-gold"/><i className="portrait-orbit portrait-orbit-sage"/><img className="hero-portrait" src={portrait} alt="Muhammad Hasnain Manga"/><span className="portrait-university-mark">H<small>HU</small></span><div className="portrait-status-pill"><i/>Open to building useful things<span>01 / 03</span></div></div></section>

      <section className="reference-section" id="about"><h2>About</h2><p>I’m a developer who likes building end to end: from a useful idea, through the interface and backend, to a deployed product. My work includes student tools, booking systems, document automation and connected devices. I also bring problem-solving practice and creative experience from editing videos.</p></section>

      <section className="reference-section" id="work"><h2>Project Experience</h2><div className="reference-rows">{projects.map((item,i)=><div className={`reference-expandable-row ${expandedId===item.id?'is-expanded':''}`} key={item.id}><button className="reference-row" onClick={()=>toggleDetails(item)} aria-expanded={expandedId===item.id} aria-controls={`work-detail-${item.id}`}><span className={`reference-logo logo-${i}`}>{i===0?<img src={pastPaperLogo} alt=""/>:i===1?<img src={barberLogo} alt=""/>:<img src={safeKitchenLogo} alt=""/>}</span><span className="reference-row-copy"><span className="reference-row-heading"><b>{item.title}</b><ChevronDown size={15}/></span><small>{item.category}</small></span></button><div className={`reference-inline-collapse ${expandedId===item.id?'is-open':''}`} id={`work-detail-${item.id}`}><p className="reference-inline-detail">{inlineDescription(item)}</p></div></div>)}</div></section>

      <section className="reference-section" id="education"><h2>Education</h2><div className="reference-rows education-rows"><div className="reference-row static"><span className="reference-logo logo-edu"><img src={habibCrest} alt="Habib University crest"/></span><span className="reference-row-copy"><b>Habib University</b><small>Computer Engineering studies · 70% scholarship</small></span></div><div className="reference-row static"><span className="reference-logo logo-edu"><img src={adamjeeCrest} alt="Adamjee Government Science College crest"/></span><span className="reference-row-copy"><b>Adamjee Government Science College</b><small>Computer Science · 87%</small></span></div><div className="reference-row static"><span className="reference-logo logo-edu"><img src={guardsSchoolCrest} alt="Guards Public School crest"/></span><span className="reference-row-copy"><b>Guards Public School</b><small>Computer Science · 88%</small></span></div><div className="reference-coursework"><h3>Courses &amp; focused learning</h3><div className="reference-course-pills">{courses.map(course=><span key={course}>{course}</span>)}</div></div></div></section>

      <section className="reference-section" id="skills"><h2>Skills</h2><div className="reference-skill-pills">{skillPills.map(skill=><span className="reference-skill" key={skill.name}><SkillMark skill={skill}/>{skill.name}</span>)}</div></section>

      <section className="reference-projects" id="projects"><header><h2>My Projects</h2><p>Things I’ve built to solve real problems, from student resources to connected systems.</p></header><div className="reference-project-grid">{projects.map(item=><article className={`reference-project-card ${expandedId===item.id?'is-expanded':''}`} key={item.id}><div className="reference-project-image"><button className="reference-project-image-action" onClick={()=>toggleDetails(item)} aria-label={`${expandedId===item.id?'Hide':'Show'} ${item.title} details`} aria-expanded={expandedId===item.id}><ProjectVisual id={item.id}/></button><div className="reference-project-links"><a href={item.link?.url} target="_blank" rel="noreferrer" aria-label={`${item.title} website`}><Globe size={14}/>Website</a>{item.repo&&<a href={item.repo.url} target="_blank" rel="noreferrer" aria-label={`${item.title} source code`}><Github size={14}/>Source</a>}</div><button className="reference-image-link" onClick={()=>toggleDetails(item)} aria-expanded={expandedId===item.id}>{expandedId===item.id?'Close details':'Details'}</button></div><div className="reference-card-body"><button className="reference-card-title" onClick={()=>toggleDetails(item)} aria-expanded={expandedId===item.id} aria-controls={`project-detail-${item.id}`}><h3>{item.title}</h3><ChevronDown size={15}/></button><p>{item.date ?? item.category}</p><p className="reference-card-description">{item.description}</p><div className="reference-skill-pills card-pills">{item.tags.map((tag,index)=><span className={`reference-skill tag-tone-${index%5}`} key={tag}>{tag}</span>)}</div><div className={`reference-inline-collapse ${expandedId===item.id?'is-open':''}`} id={`project-detail-${item.id}`}><p className="reference-inline-detail project-inline-detail">{inlineDescription(item)}</p></div></div></article>)}</div></section>

      <section className="reference-section" id="achievements"><h2>Achievements</h2><div className="reference-rows"><div className="reference-row static achievement-summary"><span className="reference-logo logo-award"><Trophy size={16}/></span><span className="reference-row-copy"><b>500+ problems solved</b><small>Across LeetCode, Codeforces, HackerRank and more</small></span><span className="reference-row-date">Problem solving</span></div>{certificates.map(item=><div className={`reference-expandable-row certificate-expandable-row ${expandedId===item.id?'is-expanded':''}`} key={item.id}><button className="reference-row" onClick={()=>toggleDetails(item)} aria-expanded={expandedId===item.id} aria-controls={`certificate-preview-${item.id}`}><span className="reference-logo logo-award"><Trophy size={16}/></span><span className="reference-row-copy"><span className="reference-row-heading"><b>{item.title}</b><ChevronDown size={15}/></span><small>HackerRank Skill Certification</small></span><span className="reference-row-date">{item.date}</span></button><div className={`reference-inline-collapse ${expandedId===item.id?'is-open':''}`} id={`certificate-preview-${item.id}`}><figure className="certificate-inline-preview"><img src={item.image} alt={`${item.title} certificate awarded to Muhammad Hasnain Manga`}/></figure></div></div>)}</div></section>

      <section className="reference-section" id="interests"><header className="reference-interest-heading"><h2>Interests</h2><p className="reference-interest-intro">A few things I enjoy learning, making and getting better at.</p></header><div className="reference-interest-timeline">{interestCards.map(item=>{const Icon=item.icon;return <article className="interest-timeline-entry" key={item.title}><span className={`interest-timeline-node art-${item.art}`} aria-hidden="true"><span>{Icon==='pawn'?<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><circle cx="12" cy="5.2" r="3.2"/><path d="M9.5 9h5l1.2 4.3 2.1 2.2v1H6.2v-1l2.1-2.2L9.5 9ZM5 18h14l1.5 2.5H3.5L5 18Z"/></svg>:Icon?<Icon size={21} strokeWidth={1.8}/>:null}</span></span><div className="interest-timeline-copy"><header><h3>{item.title}</h3><small>{item.stat}</small></header><p>{item.text}</p>{item.url&&<a href={item.url} target="_blank" rel="noreferrer">Chess.com profile <ArrowUpRight size={13}/></a>}</div></article>})}</div></section>

      <section className="reference-contact" id="contact"><h2>Get in Touch</h2><p>Want to build something useful together? <a href={socialLinks.find(item=>item.name==='LinkedIn')?.url} target="_blank" rel="noreferrer">Send me a message on LinkedIn <ArrowUpRight size={13}/></a> and I’ll get back to you.</p></section>
      <div className="reference-bottom-space"/>
    </main>
    {createPortal(<nav className={`reference-dock ${dark ? 'is-dark' : ''}`} aria-label="Quick links" onPointerMove={trackDockPointer} onPointerLeave={()=>setHoveredDock(null)}><a data-dock-item="0" style={dockMotion(0)} data-tooltip="Home" href="#top" aria-label="Home"><House size={18}/></a><a data-dock-item="1" style={dockMotion(1)} data-tooltip="Projects" href="#projects" aria-label="Projects"><BriefcaseBusiness size={18}/></a>{socials.map((item,index)=><a data-dock-item={index+2} style={dockMotion(index+2)} data-tooltip={item.name} key={item.name} href={item.url} target="_blank" rel="noreferrer" aria-label={item.name} title={item.name}><SocialMark name={item.name}/></a>)}<i/><button data-dock-item="7" style={dockMotion(7)} data-tooltip="Theme" onClick={()=>setDark(v=>!v)} aria-label={dark?'Switch to light theme':'Switch to dark theme'}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></nav>, document.body)}
  </div>
}

export default PortfolioView
