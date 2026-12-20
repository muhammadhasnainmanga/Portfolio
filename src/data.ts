import problemSolvingBasic from './assets/certificates/problem-solving-basic.webp'
import sqlAdvanced from './assets/certificates/sql-advanced.webp'
import sqlBasic from './assets/certificates/sql-basic.webp'
import sqlIntermediate from './assets/certificates/sql-intermediate.webp'
import pastPaperPreview from './assets/pastpaper-card-preview.png'
import barberPreview from './assets/barber-card-preview.png'
import safeKitchenPreview from './assets/safekitchen-dashboard.png'
import chessPawn from './assets/chess-pawn.png'
import codeMark from './assets/competitive-code-mark.png'
import circuitMark from './assets/electronics-circuit-mark.png'
import developerPhoto from './assets/developer.jpeg'
import habibCrest from './assets/habib-crest.png'
import adamjeeCrest from './assets/adamjee-crest.png'
import guardsCrest from './assets/guards-public-school-crest.png'

export type SectionId = 'projects' | 'skills' | 'achievements' | 'about'
export type ShowcaseMedia = { src: string; kind: 'screenshot' | 'mark' | 'portrait' | 'education'; alt: string }
export const boardCurveAt = (x: number, z: number) => .0032 * ((x - .5) ** 2 + (z - .5) ** 2)
export const boardTopAt = (x: number, z: number) => .105 + boardCurveAt(x, z)

export type Showcase = {
  id: string
  sectionId: SectionId
  category: string
  title: string
  description: string
  previewItems?: { title: string; description: string }[]
  tags: string[]
  icon: string
  square: [number, number]
  detail: string
  highlights: string[]
  link?: { label: string; url: string }
  repo?: { label: string; url: string }
  image?: string
  media?: ShowcaseMedia[]
  date?: string
}

export const portfolioSections: { id: SectionId; label: string; piece: 'king' | 'queen' | 'rook' | 'bishop' | 'knight'; icon: string; position: [number, number] }[] = [
  { id: 'projects', label: 'Projects', piece: 'king', icon: '✳', position: [1, 1] },
  { id: 'skills', label: 'Skills', piece: 'queen', icon: '⌘', position: [2, -2] },
  { id: 'about', label: 'About', piece: 'knight', icon: '⌂', position: [-3, 2] },
  { id: 'achievements', label: 'Achievements', piece: 'bishop', icon: '✦', position: [3, -3] },
]

export const courses = ['Data Structures & Algorithms', 'Object-Oriented Programming', 'Discrete Mathematics', 'Theory of Automata', 'Full-Stack Development', 'MySQL & DBMS', 'C++ Masterclass', 'Python & JavaScript', 'Node.js']

export const socialLinks = [
  { name: 'LinkedIn', handle: 'MuhammadHasnainManga', url: 'https://www.linkedin.com/in/muhammad-hasnain-manga-9306bb360' },
  { name: 'GitHub', handle: 'MuhammadHasnainManga', url: 'https://github.com/muhammadhasnainmanga' },
  { name: 'LeetCode', handle: 'MuhammadHasnainManga', url: 'https://leetcode.com/u/MuhammadHasnainManga/' },
  { name: 'Codeforces', handle: 'muhammadhasnainmanga', url: 'https://codeforces.com/profile/muhammadhasnainmanga' },
  { name: 'HackerRank', handle: 'muhammadhasnai14', url: 'https://www.hackerrank.com/profile/muhammadhasnai14' },
]

export const showcases: Showcase[] = [
  {
    id: 'pastpaper', sectionId: 'projects', category: 'Full-stack product', title: 'Past Paper',
    description: 'Built an exam portal with quizzes, textbooks, and 200+ reconstructed past paper PDFs to solve an actual student access gap for an easy-to-access Sindh Board site. I built a Python OCR-to-PDF pipeline with Gemini API and Codex to rebuild degraded scans into clean, searchable PDFs.',
    tags: ['Python', 'Gemini API', 'OCR to PDF', 'Cloudflare'], icon: '▤', square: [2, 3],
    detail: 'I built a study hub for Sindh Board students that brings searchable past papers, digital textbooks and interactive quizzes together. I also built a Python OCR-to-PDF workflow using Gemini API and Codex to turn degraded scans into clean, searchable files, then batch-processed and uploaded more than 200 papers in a day.',
    media: [{ src: pastPaperPreview, kind: 'screenshot', alt: 'Screenshot of the PastPaper study portal' }],
    highlights: [
      'Built and deployed the full-stack study portal from scratch.',
      'Created a document workflow to extract text from degraded scans and reconstruct searchable PDFs alongside the original scans.',
      'Batch-processed and uploaded 200+ papers in one day and deployed the portal on Cloudflare with a custom domain.',
    ],
    link: { label: 'Open study hub', url: 'https://pastpaper.hasnainmanga.dev/' },
    repo: { label: 'PastPaper source code', url: 'https://github.com/muhammadhasnainmanga/PastPaper' },
  },
  {
    id: 'barber', sectionId: 'projects', category: 'Full-stack platform', title: 'Barber Appointment Platform',
    description: 'Solved a real scheduling problem for a barber to easily manage his online bookings and scheduling by creating a dynamic web app solution, with a user-friendly UI for users to easily book, cancel, and view their schedules.',
    tags: ['Express 5', 'PostgreSQL', 'JWT', 'Cloudflare + Azure'], icon: '✂', square: [4, 0],
    detail: 'I built a full-stack barbershop platform with live slot lookup, appointment booking and cancellation, plus a secure admin CMS for schedules, services, bookings and gallery media. It pairs a modular Express 5 API with PostgreSQL on Neon and a lightweight HTML, CSS and JavaScript frontend.',
    media: [{ src: barberPreview, kind: 'screenshot', alt: 'Screenshot of the barber appointment platform' }],
    highlights: [
      'Engineered a Node.js (Express 5) and Neon PostgreSQL booking engine with appointment lookup/cancellation, and a dynamic Admin CMS for live prices, schedules, and Multer/Cloudinary gallery uploads.',
      'Added JWT sessions with token refresh, bcrypt password hashing, HTTP-only cookies, rate limiting, trusted-origin checks, and security headers.',
      'Prevented double bookings with server-side availability re-validation, database-level conflict handling and DB-verified service pricing on every booking.',
    ],
    link: { label: 'Open booking site', url: 'https://baberappointment.hasnainmanga.dev/' },
    repo: { label: 'Barber Appointment source code', url: 'https://github.com/muhammadhasnainmanga/Barber-Appointment-Website' },
  },
  {
    id: 'safekitchen', sectionId: 'projects', category: 'IoT & cloud system', title: 'SafeKitchen',
    description: 'A connected gas sensor and load cell track kitchen safety and cylinder weight, preventing safety risks. The system sends alerts and can request a refill when needed.',
    tags: ['Raspberry Pi Pico W', 'MicroPython', 'Azure', 'SQL'], icon: '⌁', square: [-3, -2],
    detail: 'SafeKitchen connects a gas sensor and load cell to a cloud dashboard. A Raspberry Pi Pico W sends readings to an Azure-hosted API, where telemetry is stored and threshold events can trigger a safety alert or an automated cylinder refill email.',
    media: [{ src: safeKitchenPreview, kind: 'screenshot', alt: 'Screenshot of the SafeKitchen telemetry dashboard' }],
    highlights: [
      'Read, filtered and calibrated MQ-2 gas-sensor and load-cell signals on a Pico W.',
      'Streamed structured readings over Wi-Fi to an Azure REST API and SQL database in real time.',
      'Triggered email alerts for gas leaks and refill requests below a weight threshold, with live dashboard graphs and a predicted cylinder-empty date based on previous usage data.',
    ],
    link: { label: 'Open SafeKitchen dashboard', url: 'https://hasnain-gdg7hmhdh7fyc9b4.eastasia-01.azurewebsites.net/' },
    repo: { label: 'Remote gas leakage detector source code', url: 'https://github.com/muhammadhasnainmanga/Remote-gas-leakage-detector' },
  },
  {
    id: 'skills', sectionId: 'skills', category: 'What I work with', title: 'A practical web toolkit',
    description: 'JavaScript, Python and C++ support my work across APIs, interfaces, databases and deployment.',
    previewItems: [
      { title: 'Languages & backend', description: 'JavaScript, Python and C++. I build REST APIs with Node.js, Express and FastAPI.' },
      { title: 'Frontend & databases', description: 'I build interfaces with React and work with PostgreSQL and MySQL.' },
      { title: 'Deployment & tools', description: 'Azure, Cloudflare, Cloudflare R2, Git, Selenium, Cloudinary and JWT authentication.' },
    ],
    tags: ['JavaScript', 'Python', 'C++', 'Node.js'], icon: '⌘', square: [2, 3],
    detail: 'I use JavaScript, Python and C++ across backend and full-stack work. My toolkit covers Node.js, Express, FastAPI, REST APIs, React, PostgreSQL, MySQL, Azure, Cloudflare, Cloudflare R2, Git, Selenium, Cloudinary and JWT authentication.',
    highlights: ['Languages: JavaScript, Python, C++.', 'Backend: Node.js, Express.js, FastAPI and REST APIs. Frontend: React. Databases: PostgreSQL and MySQL.', 'Cloud and deployment: Azure, Cloudflare and Cloudflare R2. Tools: Git, Selenium, Cloudinary and JWT authentication.'],
  },
  {
    id: 'chess', sectionId: 'about', category: 'Away from the keyboard', title: 'Chess', description: 'I enjoy the patience and pattern-spotting of chess, and have reached 1200+ ELO. I like thinking a few moves ahead and learning from each game.', tags: ['1200+ ELO', 'Strategy'], icon: '♘', square: [-3, 0],
    detail: 'Chess is one of the ways I enjoy slowing down and thinking a few moves ahead. I have reached 1200+ ELO and enjoy the patterns, trade-offs and steady improvement that come with playing.', highlights: ['Reached 1200+ ELO.', 'Enjoy studying positions and tactics.', 'Like the patient, analytical side of the game.'],
    media: [{ src: chessPawn, kind: 'mark', alt: 'Green chess pawn illustration supplied for the portfolio' }],
    link: { label: 'View my Chess.com profile', url: 'https://www.chess.com/member/hasnainrafiq234' },
  },
  {
    id: 'competitive-programming', sectionId: 'about', category: 'Away from the keyboard', title: 'Competitive programming', description: 'I have solved more than 500 problems across online judges. I keep practising data structures, algorithms and implementation.', tags: ['Problem solving', 'Algorithms', '500+ problems'], icon: '⌘', square: [-1, 1],
    detail: 'I have solved more than 500 programming problems across platforms including LeetCode, Codeforces and HackerRank. The practice has made me more comfortable breaking down unfamiliar problems and working through edge cases.', highlights: ['500+ problems solved across platforms.', 'Regular practice in data structures, algorithms and implementation.'],
    media: [{ src: codeMark, kind: 'mark', alt: 'Code terminal mark supplied for competitive programming' }],
  },
  {
    id: 'electronics', sectionId: 'about', category: 'Curiosity in the real world', title: 'Electronics & small builds', description: 'I like connecting code to physical things through small electronics projects. One example is a remote-controlled light.', tags: ['Electronics', 'Microcontrollers', 'IoT'], icon: '⌁', square: [1, -1],
    detail: 'I enjoy small electronics projects that make software tangible. One example is remote light control: a compact build that combines a physical device, connectivity and a simple control flow.', highlights: ['Experiment with electronics and connected devices.', 'Enjoy bringing a small idea from wiring to working behaviour.'],
    media: [{ src: circuitMark, kind: 'mark', alt: 'Blue electronics circuit mark supplied for the portfolio' }],
  },
  {
    id: 'video-editing', sectionId: 'about', category: 'Creative work', title: 'Video editing & storytelling', description: 'I have edited more than 30 videos, from raw footage to final export. Together, the work has reached over 1M views.', tags: ['30+ videos', '1M+ views', 'Editing end to end'], icon: '▶', square: [1, -2],
    detail: 'I have worked as a freelance video editor, taking more than 30 videos from raw footage through the final export. Across that work, the videos have reached more than 1 million views. The work also gave me practical experience with editing, packaging and audience attention.', highlights: ['Edited 30+ videos end to end.', 'The videos have reached 1M+ views.', 'Learned to think about editing, packaging and audience together.'],
  },
  {
    id: 'problem-solving', sectionId: 'achievements', category: 'Problem solving', title: '500+ problems solved',
    description: 'Solved 500+ programming problems across competitive programming and coding platforms, building practical experience in data structures, algorithms, problem-solving, and optimization.',
    tags: [], icon: '⌘', square: [0, 3],
    detail: 'I have solved more than 500 problems across LeetCode, Codeforces and HackerRank. I use this practice to work through data structures, algorithms, edge cases and optimization.',
    highlights: ['500+ programming problems solved.', 'Practice across LeetCode, Codeforces and HackerRank.'],
  },
  {
    id: 'cert-problem-solving', sectionId: 'achievements', category: 'HackerRank certificate', title: 'Problem Solving (Basic)', description: 'Issued by HackerRank in August 2025. It recognizes foundational problem-solving skills.', tags: ['HackerRank', 'Problem solving', 'Basic'], icon: '✦', square: [0, 3], image: problemSolvingBasic, date: '02 Aug 2025',
    detail: 'HackerRank Skill Certification for Problem Solving (Basic), awarded to Muhammad Hasnain Manga on 02 August 2025.', highlights: ['Covers foundational problem-solving skills.', 'Issued by HackerRank.'],
  },
  {
    id: 'cert-sql-basic', sectionId: 'achievements', category: 'HackerRank certificate', title: 'SQL (Basic)', description: 'Issued by HackerRank in August 2025. It covers core SQL concepts and queries.', tags: ['HackerRank', 'SQL', 'Basic'], icon: '✦', square: [4, -2], image: sqlBasic, date: '02 Aug 2025',
    detail: 'HackerRank Skill Certification for SQL (Basic), awarded to Muhammad Hasnain Manga on 02 August 2025.', highlights: ['SQL fundamentals certificate.', 'Issued by HackerRank.'],
  },
  {
    id: 'cert-sql-intermediate', sectionId: 'achievements', category: 'HackerRank certificate', title: 'SQL (Intermediate)', description: 'Issued by HackerRank in August 2025. It builds on the basics with more involved queries.', tags: ['HackerRank', 'SQL', 'Intermediate'], icon: '✦', square: [3, 2], image: sqlIntermediate, date: '17 Aug 2025',
    detail: 'HackerRank Skill Certification for SQL (Intermediate), awarded to Muhammad Hasnain Manga on 17 August 2025.', highlights: ['Intermediate SQL certificate.', 'Issued by HackerRank.'],
  },
  {
    id: 'cert-sql-advanced', sectionId: 'achievements', category: 'HackerRank certificate', title: 'SQL (Advanced)', description: 'Issued by HackerRank in October 2025. It marks progression through its SQL certification track.', tags: ['HackerRank', 'SQL', 'Advanced'], icon: '✦', square: [-1, 3], image: sqlAdvanced, date: '10 Oct 2025',
    detail: 'HackerRank Skill Certification for SQL (Advanced), awarded to Muhammad Hasnain Manga on 10 October 2025.', highlights: ['Advanced SQL certificate.', 'Issued by HackerRank.'],
  },
  {
    id: 'about', sectionId: 'about', category: 'A little about me', title: 'Developer & builder, curious by default', description: 'I build useful products from first idea through implementation and deployment.', tags: ['Computer Engineering', 'Habib University', 'English & Urdu'], icon: '⌂', square: [-3, 3],
    detail: 'I’m Muhammad Hasnain Manga, a developer who enjoys taking a useful idea through design, implementation and deployment. My projects span full-stack products, document automation and connected devices. Outside software, I spend time on chess, programming practice, electronics and video editing.',
    media: [{ src: developerPhoto, kind: 'portrait', alt: 'Muhammad Hasnain Manga' }],
    highlights: ['Computer Engineering studies at Habib University, supported by a 70% scholarship.', 'Computer Science at Adamjee Government Science College (87%) and Guards Public School (88%).', 'Languages: English and Urdu.'],
  },
  {
    id: 'education', sectionId: 'about', category: 'Education & focused learning', title: 'Education and courses',
    description: 'Computer Engineering studies at Habib University, supported by a 70% scholarship, alongside a strong foundation in Computer Science.',
    tags: ['Computer Engineering', '70% scholarship', 'Relevant courses'], icon: '▤', square: [3, 1],
    detail: 'My education includes Computer Engineering studies at Habib University, supported by a 70% scholarship, along with Computer Science at Adamjee Government Science College (87%) and Guards Public School (88%).',
    media: [
      { src: habibCrest, kind: 'education', alt: 'Habib University crest' },
      { src: adamjeeCrest, kind: 'education', alt: 'Adamjee Government Science College crest' },
      { src: guardsCrest, kind: 'education', alt: 'Guards Public School crest' },
    ],
    highlights: [
      'Habib University · Computer Engineering studies  70% scholarship.',
      'Adamjee Government Science College · Computer Science  87%.',
      'Guards Public School · Computer Science  88%.',
      `Relevant courses: ${courses.join(' · ')}.`,
    ],
  },
]

export const sectionItems = (sectionId: SectionId) => showcases.filter((item) => item.sectionId === sectionId)

export const previewCardIds: Record<SectionId, string[]> = {
  projects: ['pastpaper', 'barber', 'safekitchen'],
  skills: ['skills'],
  achievements: ['problem-solving', 'cert-sql-advanced', 'cert-problem-solving'],
  about: ['about', 'education', 'video-editing', 'chess', 'competitive-programming', 'electronics'],
}