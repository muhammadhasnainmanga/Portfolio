import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function createGroundTexture(){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#dce5e5';ctx.fillRect(0,0,128,128)
  for(let i=0;i<380;i++){
    const x=(i*47)%128,y=(i*83)%128
    ctx.strokeStyle=i%3===0?'rgba(255,255,255,.22)':'rgba(100,126,139,.07)'
    ctx.lineWidth=i%5===0?1:.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(i%2?1:-1),y-2-(i%4));ctx.stroke()
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(34,34);texture.anisotropy=8
  return texture
}

function Tree({x,z,size,shade}: {x:number;z:number;size:number;shade:string}){
  return <group position={[x,-.47,z]} scale={size}>
    <mesh position={[0,.45,0]} castShadow><cylinderGeometry args={[.055,.09,.9,7]}/><meshStandardMaterial color="#827f78" roughness={1}/></mesh>
    <mesh position={[0,.87,0]} castShadow><coneGeometry args={[.57,1.05,9,3]}/><meshStandardMaterial color={shade} roughness={.92} flatShading/></mesh>
    <mesh position={[0,1.29,0]} castShadow><coneGeometry args={[.44,.92,9,3]}/><meshStandardMaterial color={shade} roughness={.92} flatShading/></mesh>
    <mesh position={[0,1.67,0]} castShadow><coneGeometry args={[.31,.76,9,3]}/><meshStandardMaterial color={shade} roughness={.92} flatShading/></mesh>
    <mesh position={[0,1.92,.01]} castShadow><coneGeometry args={[.2,.42,9,2]}/><meshStandardMaterial color="#e7eeed" roughness={.95} flatShading/></mesh>
    <mesh position={[-.2,.88,.27]} scale={[1,.22,.72]} castShadow><sphereGeometry args={[.28,9,6]}/><meshStandardMaterial color="#e8efee" roughness={.96}/></mesh>
    <mesh position={[.22,.99,-.2]} scale={[.92,.2,.7]} castShadow><sphereGeometry args={[.25,9,6]}/><meshStandardMaterial color="#f0f4f2" roughness={.96}/></mesh>
    <mesh position={[-.16,1.38,.18]} scale={[.82,.19,.68]} castShadow><sphereGeometry args={[.22,9,6]}/><meshStandardMaterial color="#edf2f1" roughness={.96}/></mesh>
    <mesh position={[.15,1.73,-.12]} scale={[.72,.17,.65]} castShadow><sphereGeometry args={[.18,9,6]}/><meshStandardMaterial color="#f2f5f3" roughness={.96}/></mesh>
  </group>
}

function createMountainGeometry(radius:number,height:number,rockHex:string){
  const radialSegments=10,levels=9,positions:number[]=[],colors:number[]=[],indices:number[]=[]
  const rock=new THREE.Color(rockHex),snow=new THREE.Color('#f2f6f5'),snowShadow=new THREE.Color('#c8d5d8')
  for(let level=0;level<levels;level++){
    const t=level/(levels-1)
    for(let side=0;side<radialSegments;side++){
      const angle=side/radialSegments*Math.PI*2
      const variation=1+.065*Math.sin(angle*3.1+radius)+.035*Math.sin(angle*5.7+height)
      const taper=1-t
      const x=Math.cos(angle)*radius*taper*variation
      const z=Math.sin(angle)*radius*taper*variation
      const ridge=Math.sin(angle*2.7+radius*.8)*.075+Math.sin(angle*5.3+height)*.035
      const y=height*(t+(t>.72?ridge*(t-.72)*2:0))
      positions.push(x,y,z)
      const snowline=.62+.075*Math.sin(angle*3.3+radius)+.03*Math.sin(angle*7+height)
      const snowMix=THREE.MathUtils.smoothstep(t,snowline-.035,snowline+.035)
      const tone=snowShadow.clone().lerp(snow,.45+.35*Math.sin(angle*4+level*1.6))
      const vertexColor=rock.clone().lerp(tone,snowMix)
      colors.push(vertexColor.r,vertexColor.g,vertexColor.b)
    }
  }
  const apex=positions.length/3
  positions.push(0,height,0);colors.push(snow.r,snow.g,snow.b)
  for(let level=0;level<levels-1;level++)for(let side=0;side<radialSegments;side++){
    const next=(side+1)%radialSegments,a=level*radialSegments+side,b=level*radialSegments+next
    const c=(level+1)*radialSegments+side,d=(level+1)*radialSegments+next
    indices.push(a,b,c,b,d,c)
  }
  const top=(levels-1)*radialSegments
  for(let side=0;side<radialSegments;side++)indices.push(top+side,top+(side+1)%radialSegments,apex)
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  return geometry
}

function Mountain({x,z,radius,height,color,rotation=0}:{x:number;z:number;radius:number;height:number;color:string;rotation?:number}){
  const geometry=useMemo(()=>createMountainGeometry(radius,height,color),[radius,height,color])
  return <group position={[x,-.47,z]} rotation={[0,rotation,0]}>
    <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.93} flatShading side={THREE.DoubleSide}/></mesh>
  </group>
}

function Snowman({x,z,scale=1}:{x:number;z:number;scale?:number}){
  return <group position={[x,-.47,z]} scale={scale}>
    <mesh position={[0,.28,0]} castShadow><sphereGeometry args={[.34,16,12]}/><meshStandardMaterial color="#f7f8f4" roughness={.9}/></mesh>
    <mesh position={[0,.68,0]} castShadow><sphereGeometry args={[.245,16,12]}/><meshStandardMaterial color="#fafbf8" roughness={.88}/></mesh>
    <mesh position={[0,.99,0]} castShadow><sphereGeometry args={[.17,16,12]}/><meshStandardMaterial color="#f9faf7" roughness={.86}/></mesh>
    <mesh position={[-.065,1.025,.15]}><sphereGeometry args={[.023,8,8]}/><meshStandardMaterial color="#3f4849" roughness={.7}/></mesh>
    <mesh position={[.065,1.025,.15]}><sphereGeometry args={[.023,8,8]}/><meshStandardMaterial color="#3f4849" roughness={.7}/></mesh>
    <mesh position={[0,.973,.19]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.047,.22,8]}/><meshStandardMaterial color="#bd7952" roughness={.65}/></mesh>
    <mesh position={[0,.76,.22]}><sphereGeometry args={[.035,8,8]}/><meshStandardMaterial color="#637073"/></mesh>
    <mesh position={[0,.64,.23]}><sphereGeometry args={[.035,8,8]}/><meshStandardMaterial color="#637073"/></mesh>
    <mesh position={[0,.52,.24]}><sphereGeometry args={[.035,8,8]}/><meshStandardMaterial color="#637073"/></mesh>
    <mesh position={[-.31,.62,0]} rotation={[0,0,-.5]} castShadow><cylinderGeometry args={[.025,.035,.44,7]}/><meshStandardMaterial color="#766653"/></mesh>
    <mesh position={[.31,.62,0]} rotation={[0,0,.5]} castShadow><cylinderGeometry args={[.025,.035,.44,7]}/><meshStandardMaterial color="#766653"/></mesh>
  </group>
}

function Bird({ offset, altitude, depth, scale, lane }: { offset:number; altitude:number; depth:number; scale:number; lane:number }){
  const bird=useRef<THREE.Group>(null), leftWing=useRef<THREE.Mesh>(null), rightWing=useRef<THREE.Mesh>(null)
  const wing=useMemo(()=>{const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(.42,.08);shape.lineTo(.25,-.035);shape.lineTo(.06,-.055);shape.closePath();return new THREE.ShapeGeometry(shape)},[])
  useFrame(({clock})=>{
    const t=clock.getElapsedTime()+offset
    if(bird.current){bird.current.position.x=lane+Math.sin(t*.42)*4.1+Math.sin(t*.13)*1.25;bird.current.position.y=altitude+Math.sin(t*1.7)*.18;bird.current.rotation.y=-.18;bird.current.rotation.z=Math.cos(t*.42)*.075}
    const flap=Math.sin(t*8.6)*.68
    if(leftWing.current)leftWing.current.rotation.z=flap
    if(rightWing.current)rightWing.current.rotation.z=-flap
  })
  const wingMaterial=<meshBasicMaterial color="#536871" transparent opacity={.82} side={THREE.DoubleSide}/>
  return <group ref={bird} position={[-12,altitude,depth]} scale={scale}>
    <mesh scale={[.12,.04,.045]}><sphereGeometry args={[1,8,6]}/><meshBasicMaterial color="#536871" transparent opacity={.82}/></mesh>
    <mesh ref={leftWing} geometry={wing} position={[-.08,0,0]} scale={[-1,1,1]}>{wingMaterial}</mesh>
    <mesh ref={rightWing} geometry={wing} position={[.08,0,0]}>{wingMaterial}</mesh>
  </group>
}

function DistantLandscape(){
  const trees:[number,number,number,string][]=[
    [-21,-12,.84,'#285746'],[-17,-10,.96,'#356750'],[-13,-12,.86,'#2d5d49'],[-9,-9,.98,'#386b53'],
    [-4,-11,.88,'#2d5a47'],[1,-9,.94,'#37664f'],[6,-12,.82,'#2c5946'],[11,-9,.96,'#35644d'],
    [16,-12,.86,'#2b5846'],[20,-10,.96,'#36674f'],
    [-23,-3,.9,'#2d5b48'],[-23,5,.96,'#315f4a'],[-22,13,.86,'#285746'],
    [23,-3,.92,'#35644d'],[23,5,.88,'#2b5947'],[22,13,.94,'#386b53'],
  ]
  const mountains:[number,number,number,number,string,number?][]=[
    [-20,-29,5,4.1,'#748b9a',.16],[-7,-32,6,5.1,'#879eaa',-.12],[9,-30,5.2,4.4,'#718897',.08],[23,-29,5.8,4.8,'#7e96a3',-.14],
    [-16,-16,3.8,2,'#9bacb5',.1],[-2,-18,4.6,2.5,'#a7b8be',-.12],[13,-17,4,2.1,'#98aab3',.08],[25,-16,3.8,1.9,'#a6b7bc',-.1],
    // Flanking ridges wrap around both sides of the board.
    [-25,-8,4.2,2.8,'#718795',.12],[-23,1,3.8,2.35,'#8b9fa8',-.1],[-25,10,4.5,2.7,'#748994',.14],[-21,19,5,2.5,'#98aab0',-.08],
    [27,-8,4.4,2.9,'#718795',-.12],[25,1,3.9,2.45,'#8b9fa8',.1],[27,10,4.5,2.75,'#748994',-.14],[23,19,5,2.45,'#98aab0',.08],
    // A lower near-side ridge completes the snowy basin without crowding the board.
    [-15,25,4.4,2.1,'#9aabb1',.08],[-7,28,4.8,2.35,'#879da6',-.1],[2,29,4.7,2.15,'#a1b1b6',.12],[11,27,4.5,2.3,'#899ea6',-.08],[19,24,4.2,2,'#a5b4b8',.1],
  ]
  return <>
    {mountains.map(([x,z,radius,height,color,rotation],i)=><Mountain key={i} x={x} z={z} radius={radius} height={height} color={color} rotation={rotation}/>)}
    {trees.map(([x,z,size,shade],i)=><Tree key={i} x={x} z={z} size={size} shade={shade}/>)}
    <Snowman x={-10} z={-5.2} scale={.78}/>
    <Snowman x={6} z={-5.8} scale={.72}/>
    <Snowman x={18} z={-6.2} scale={.8}/>
    <Snowman x={-15} z={-2} scale={.62}/>
    <Snowman x={15} z={11} scale={.6}/>
    <Bird offset={0} altitude={1.28} depth={-4} scale={1.35} lane={-5}/>
    <Bird offset={2.1} altitude={1.48} depth={-5.5} scale={1.1} lane={0}/>
    <Bird offset={4.3} altitude={1.15} depth={-3.5} scale={.9} lane={4}/>
  </>
}

function PathToHorizon(){
  const geometry=useMemo(()=>{
    const shape=new THREE.Shape()
    shape.moveTo(-1.25,4);shape.lineTo(1.25,4);shape.lineTo(1.02,9);shape.lineTo(.82,15);shape.lineTo(1.2,21)
    shape.lineTo(-1.2,21);shape.lineTo(-.95,15);shape.lineTo(-.78,9);shape.closePath()
    return new THREE.ShapeGeometry(shape)
  },[])
  return <mesh geometry={geometry} rotation={[-Math.PI/2,0,0]} position={[.5,-.469,0]} receiveShadow>
    <meshStandardMaterial color="#cad7da" roughness={.96}/>
  </mesh>
}

export default function LandscapeBackdrop(){
  const groundTexture=useMemo(createGroundTexture,[])
  return <>
    <fog attach="fog" args={['#e8eff1',34,118]}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.48,0]}>
      <planeGeometry args={[400,400]}/><meshStandardMaterial map={groundTexture} color="#f3f6f4" roughness={1}/>
    </mesh>
    <PathToHorizon/>
    <DistantLandscape/>
  </>
}
