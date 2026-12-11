import { Html } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import * as THREE from 'three'
import { usePortfolioStore, type PieceType } from './usePortfolioStore'
import { boardTopAt, portfolioSections, type SectionId } from './data'

const ivory = '#f5f1e7'
const gold = '#b99b65'

// A turned silhouette for each piece: broader feet, quieter stems, and a distinct crown.
const profiles: Record<PieceType, [number, number][]> = {
  king: [[0,0],[.26,0],[.32,.025],[.35,.06],[.35,.095],[.31,.13],[.25,.16],[.22,.2],[.18,.27],[.14,.39],[.13,.53],[.16,.61],[.21,.66],[.22,.7],[.17,.74],[.135,.78],[.13,1.04],[.17,1.08],[.19,1.12],[.17,1.16],[.13,1.2],[0,1.2]],
  queen: [[0,0],[.26,0],[.32,.025],[.35,.06],[.35,.095],[.31,.13],[.25,.16],[.22,.2],[.17,.28],[.13,.4],[.13,.53],[.18,.62],[.21,.67],[.2,.71],[.15,.75],[.13,.8],[.14,1.01],[.19,1.06],[.21,1.1],[.19,1.14],[.14,1.17],[0,1.17]],
  rook: [[0,0],[.27,0],[.33,.025],[.36,.06],[.36,.1],[.31,.14],[.25,.17],[.22,.22],[.2,.29],[.2,.73],[.23,.77],[.25,.8],[.25,.86],[.31,.89],[.31,.96],[.29,1],[.25,1],[0,1]],
  bishop: [[0,0],[.26,0],[.32,.025],[.35,.06],[.35,.095],[.31,.13],[.25,.16],[.22,.2],[.17,.28],[.13,.4],[.13,.53],[.17,.61],[.2,.66],[.19,.7],[.14,.74],[.13,.78],[.16,.83],[.2,.89],[.2,.95],[.17,1.01],[.12,1.07],[.08,1.14],[.04,1.2],[0,1.22]],
  knight: [[0,0],[.26,0],[.32,.025],[.35,.06],[.35,.095],[.31,.13],[.25,.16],[.22,.2],[.17,.28],[.13,.39],[.13,.51],[.16,.59],[.2,.64],[.19,.69],[.14,.73],[.13,.78],[.15,.82],[.18,.85],[0,.85]],
}

const heights: Record<PieceType, number> = { king: 1.2, queen: 1.17, rook: 1, bishop: 1.22, knight: 1.35 }

function makeHorseHead() {
  const shape = new THREE.Shape()
  shape.moveTo(-.19, 0)
  shape.lineTo(.16, 0)
  shape.quadraticCurveTo(.08, .11, .09, .23)
  shape.lineTo(.22, .32)
  shape.quadraticCurveTo(.25, .35, .2, .38)
  shape.lineTo(.1, .4)
  shape.quadraticCurveTo(.06, .43, .08, .5)
  shape.lineTo(.035, .59)
  shape.lineTo(-.025, .47)
  shape.quadraticCurveTo(-.12, .43, -.18, .3)
  shape.quadraticCurveTo(-.24, .17, -.19, 0)
  return new THREE.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .018, bevelThickness: .018, curveSegments: 12 })
}

function TurnedBody({ type, selected }: { type: PieceType; selected: boolean }) {
  const geometry = useMemo(() => new THREE.LatheGeometry(profiles[type].map(([r,y]) => new THREE.Vector2(r,y)), 64), [type])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshPhysicalMaterial color={selected ? '#fff9e9' : ivory} metalness={.12} roughness={.29} clearcoat={.38} clearcoatRoughness={.2}/>
  </mesh>
}

function AccentBand({ y, radius }: { y: number; radius: number }) {
  return <mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]} castShadow>
    <torusGeometry args={[radius,.012,8,48]}/>
    <meshStandardMaterial color={gold} metalness={.72} roughness={.28}/>
  </mesh>
}

export function ChessPiece({ id, type, square }: { id: SectionId; type: PieceType; square: [number, number] }) {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const selected = usePortfolioStore((s) => s.selectedPiece === id)
  const selectPiece = usePortfolioStore((s) => s.selectPiece)
  const height = heights[type]
  const horseHead = useMemo(makeHorseHead, [])
  useEffect(() => () => horseHead.dispose(), [horseHead])

  useEffect(() => {
    if (!group.current) return
    gsap.to(group.current.position, { y: boardTopAt(square[0], square[1]) + (selected ? .12 : hovered ? .035 : 0), duration: .4, ease: 'power2.out' })
    gsap.to(group.current.rotation, { y: selected ? .1 : 0, duration: .5, ease: 'power2.out' })
    gsap.to(group.current.scale, { x: hovered || selected ? 1.035 : 1, y: hovered || selected ? 1.035 : 1, z: hovered || selected ? 1.035 : 1, duration: .35, ease: 'power2.out' })
  }, [selected, hovered, square])

  const choose = (event: { stopPropagation: () => void }) => { event.stopPropagation(); selectPiece(id) }
  return <group ref={group} position={[square[0], boardTopAt(square[0], square[1]), square[1]]}
    onClick={choose} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
    onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default' }}>
    <TurnedBody type={type} selected={selected}/>
    <AccentBand y={.105} radius={.315}/>
    <AccentBand y={type === 'rook' ? .82 : type === 'knight' ? .68 : .69} radius={type === 'rook' ? .245 : type === 'knight' ? .14 : type === 'king' ? .22 : type === 'queen' ? .21 : .2}/>

    {type === 'king' && <group position={[0,height,0]}>
      <mesh position={[0,.115,0]} castShadow><cylinderGeometry args={[.027,.032,.23,16]}/><meshPhysicalMaterial color={selected ? '#fff9e9' : ivory} metalness={.15} roughness={.27}/></mesh>
      <mesh position={[0,.17,0]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.025,.025,.17,16]}/><meshPhysicalMaterial color={gold} metalness={.72} roughness={.26}/></mesh>
    </group>}

    {type === 'queen' && <group position={[0,height-.015,0]}>
      <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.155,.018,8,48]}/><meshStandardMaterial color={gold} metalness={.72} roughness={.27}/></mesh>
      {Array.from({length:5},(_,i)=>{const a=(i/5)*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*.15,.045,Math.sin(a)*.15]} castShadow><sphereGeometry args={[.035,16,12]}/><meshPhysicalMaterial color={selected?'#fff9e9':ivory} metalness={.16} roughness={.22} clearcoat={.5}/></mesh>})}
      <mesh position={[0,.085,0]} castShadow><sphereGeometry args={[.05,20,16]}/><meshPhysicalMaterial color={gold} metalness={.58} roughness={.25}/></mesh>
    </group>}

    {type === 'rook' && <group position={[0,.98,0]}>
      {Array.from({length:8},(_,i)=>{const a=(i/8)*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*.19,.065,Math.sin(a)*.19]} castShadow><boxGeometry args={[.09,.13,.09]}/><meshPhysicalMaterial color={selected?'#fff9e9':ivory} metalness={.12} roughness={.29} clearcoat={.38}/></mesh>})}
    </group>}

    {type === 'bishop' && <group position={[0,height,0]}>
      <mesh position={[0,.02,0]} castShadow><sphereGeometry args={[.072,24,18]}/><meshPhysicalMaterial color={gold} metalness={.58} roughness={.26}/></mesh>
      <mesh position={[0,.095,0]} castShadow><sphereGeometry args={[.025,14,12]}/><meshBasicMaterial color="#f5e5bf"/></mesh>
    </group>}

    {type === 'knight' && <group position={[0,.76,0]} rotation={[0,Math.PI/4,0]}>
      <mesh geometry={horseHead} position={[0,0,-.08]} castShadow receiveShadow>
        <meshPhysicalMaterial color={selected ? '#fff9e9' : ivory} metalness={.12} roughness={.29} clearcoat={.38}/>
      </mesh>
      <mesh position={[.08,.38,.102]} castShadow><sphereGeometry args={[.023,14,12]}/><meshStandardMaterial color={gold} metalness={.58} roughness={.25}/></mesh>
    </group>}

    {selected && <>
      <mesh position={[0,.018,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.35,.38,64]}/><meshBasicMaterial color="#b89b63" transparent opacity={.72} depthWrite={false}/></mesh>
      <pointLight position={[0,.72,0]} color="#f0d79d" intensity={.45} distance={1.45} decay={2}/>
    </>}
  </group>
}

// Keep the main destination labels independent of their meshes so they're not
// clipped or hidden by piece geometry while the opening camera settles.
export function FloatingPieceLabel({ id }: { id: SectionId }) {
  const selectedPiece = usePortfolioStore((s) => s.selectedPiece)
  const selectPiece = usePortfolioStore((s) => s.selectPiece)
  const section = portfolioSections.find((item) => item.id === id)!
  const selected = selectedPiece === id
  const [x,z] = section.position
  const choose = (event: { stopPropagation: () => void }) => { event.stopPropagation(); selectPiece(id) }

  return <Html position={[x,boardTopAt(x,z)+heights[section.piece]+(id === 'projects' ? .62 : .3),z]} center distanceFactor={id === 'projects' ? 11 : 10} zIndexRange={[2147483647,2147483647]}>
    <button className={`piece-label ${id === 'projects' ? 'is-projects' : 'is-skills'} ${selected ? 'is-selected' : ''} ${selectedPiece && !selected ? 'is-dimmed' : ''}`} onClick={choose} aria-label={`Open ${section.label}`} aria-pressed={selected}>
      <span>{section.icon}</span>{section.label}
    </button>
  </Html>
}
