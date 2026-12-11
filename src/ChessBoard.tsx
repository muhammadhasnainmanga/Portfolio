import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { gsap } from 'gsap'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { ChessPiece, FloatingPieceLabel } from './ChessPiece'
import { showcases } from './data'
import { usePortfolioStore } from './usePortfolioStore'
import LandscapeBackdrop from './LandscapeBackdrop'
import { boardCurveAt } from './data'

function curvedBox(width:number,height:number,depth:number,segments:number,centerX=0,centerZ=0){
  const geometry=new THREE.BoxGeometry(width,height,depth,segments,6,segments)
  const position=geometry.attributes.position
  for(let i=0;i<position.count;i++){
    const x=centerX+position.getX(i),z=centerZ+position.getZ(i)
    const lift=THREE.MathUtils.clamp((position.getY(i)+height/2)/height,0,1)
    position.setY(i,position.getY(i)+boardCurveAt(x,z)*lift)
  }
  geometry.computeVertexNormals()
  return geometry
}

function GlobeArrival(){
  const globe=useRef<THREE.Group>(null), wire=useRef<THREE.MeshBasicMaterial>(null), ring=useRef<THREE.Group>(null)
  useEffect(()=>{
    if(!globe.current||!wire.current)return
    globe.current.visible=true
    const timeline=gsap.timeline({onComplete:()=>{if(globe.current)globe.current.visible=false}})
    timeline.fromTo(globe.current.scale,{x:.86,y:.86,z:.86},{x:1,y:1,z:1,duration:1.9,ease:'power3.out'},0)
    timeline.fromTo(globe.current.rotation,{y:-.45,z:.08},{y:.28,z:0,duration:2,ease:'power2.inOut'},0)
    timeline.fromTo(wire.current,{opacity:.23},{opacity:0,duration:1.55,ease:'power2.in',delay:.38},0)
    if(ring.current)timeline.fromTo(ring.current.rotation,{y:-.7,z:.1},{y:.5,z:0,duration:1.9,ease:'power2.inOut'},0)
    const hideTimer=window.setTimeout(()=>{if(globe.current)globe.current.visible=false},2600)
    return()=>{window.clearTimeout(hideTimer);timeline.kill()}
  },[])
  return <group ref={globe} position={[.5,.15,.5]}>
    <mesh><sphereGeometry args={[6.35,28,18]}/><meshBasicMaterial ref={wire} color="#edf0dc" wireframe transparent opacity={.2} depthWrite={false}/></mesh>
    <group ref={ring}>
      <mesh rotation={[Math.PI/2,.22,0]}><torusGeometry args={[6.45,.012,5,128]}/><meshBasicMaterial color="#d9c393" transparent opacity={.5} depthWrite={false}/></mesh>
      <mesh rotation={[.52,-.32,.68]}><torusGeometry args={[6.6,.009,5,128]}/><meshBasicMaterial color="#eef0df" transparent opacity={.45} depthWrite={false}/></mesh>
    </group>
  </group>
}

function CameraChoreography(){
  const detail=usePortfolioStore(s=>s.detailOpen), activeId=usePortfolioStore(s=>s.activeId)
  const resetVersion=usePortfolioStore(s=>s.resetVersion)
  const controls=useThree(s=>s.controls) as OrbitControlsImpl | null, camera=useThree(s=>s.camera), gl=useThree(s=>s.gl)
  const home=useRef({ position: new THREE.Vector3(7.2,4.2,8.5), target: new THREE.Vector3(.5,0,.5) })
  const previousDetail=useRef(false)
  const previousReset=useRef(resetVersion)
  const returnTimer=useRef<number|undefined>(undefined)
  const gesture=useRef<{x:number;y:number;moved:boolean}|null>(null)
  const returning=useRef(false)
  const returnScheduled=useRef(false)
  const startAutoReturn=useRef<()=>void>(()=>{})
  const lastCameraPosition=useRef(camera.position.clone())
  const lastCameraTarget=useRef(new THREE.Vector3(.5,0,.5))
  const lastMotionTime=useRef(0)
  useFrame(({clock})=>{
    if(!controls||detail||!controls.enabled||returning.current)return
    const moved=camera.position.distanceTo(lastCameraPosition.current)>.002||controls.target.distanceTo(lastCameraTarget.current)>.002
    if(moved){
      lastMotionTime.current=clock.elapsedTime
      lastCameraPosition.current.copy(camera.position)
      lastCameraTarget.current.copy(controls.target)
    }else if((camera.position.distanceTo(home.current.position)>.08||controls.target.distanceTo(home.current.target)>.08)&&clock.elapsedTime-lastMotionTime.current>.12&&!returnScheduled.current){
      startAutoReturn.current()
    }
  })
  useEffect(()=>{
    if(!controls)return
    if(previousDetail.current===detail)return
    previousDetail.current=detail
    const spot=showcases.find(item=>item.id===activeId)
    const target=detail&&spot?new THREE.Vector3(spot.square[0],.2,spot.square[1]):home.current.target
    const position=detail&&spot
      ? new THREE.Vector3(target.x+(home.current.position.x-.5)*.78,target.y+home.current.position.y*.78,target.z+(home.current.position.z-.5)*.78)
      : home.current.position
    gsap.to(controls.target,{x:target.x,y:target.y,z:target.z,duration:.85,ease:'power2.inOut',onUpdate:()=>controls.update()})
    gsap.to(camera.position,{x:position.x,y:position.y,z:position.z,duration:.85,ease:'power2.inOut',onUpdate:()=>controls.update()})
  },[detail,activeId,controls,camera])
  useEffect(()=>{
    if(!controls)return
    const destination=new THREE.Vector3(7.2,4.2,8.5)
    const target=new THREE.Vector3(.5,0,.5)
    camera.position.set(0,11.5,17.5)
    controls.enabled=false
    controls.target.copy(target)
    camera.lookAt(target)
    controls.update()
    const timeline=gsap.timeline({delay:.12,onComplete:()=>{camera.lookAt(target);controls.enabled=true;controls.update();controls.saveState()}})
    timeline.to(camera.position,{x:destination.x,y:destination.y,z:destination.z,duration:1.85,ease:'power3.inOut',onUpdate:()=>camera.lookAt(target)},0)
    return()=>{timeline.kill();controls.enabled=true}
  },[controls,camera])
  useEffect(()=>{
    if(!controls||previousReset.current===resetVersion)return
    previousReset.current=resetVersion
    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)
    returning.current=true
    const damping=controls.enableDamping
    controls.enableDamping=false
    gsap.timeline({onComplete:()=>{controls.enableDamping=damping;controls.update();returning.current=false}})
      .to(controls.target,{x:home.current.target.x,y:home.current.target.y,z:home.current.target.z,duration:1.35,ease:'power3.inOut',onUpdate:()=>controls.update()},0)
      .to(camera.position,{x:home.current.position.x,y:home.current.position.y,z:home.current.position.z,duration:1.35,ease:'power3.inOut',onUpdate:()=>controls.update()},0)
  },[resetVersion,controls,camera])
  useEffect(()=>{
    if(!controls)return
    const clearReturn=()=>{
      if(returnTimer.current!==undefined)window.clearTimeout(returnTimer.current)
      returnTimer.current=undefined
    }
    const onDown=(event:PointerEvent)=>{
      if(event.button!==0)return
      gesture.current={x:event.clientX,y:event.clientY,moved:false}
      clearReturn()
      returnScheduled.current=false
      returning.current=false
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)
      controls.enableDamping=true
    }
    const onMove=(event:PointerEvent)=>{
      const current=gesture.current
      if(current&&Math.hypot(event.clientX-current.x,event.clientY-current.y)>6)current.moved=true
    }
    const returnHome=()=>{
      if(detail||returning.current)return
      clearReturn()
      returnScheduled.current=true
      returnTimer.current=window.setTimeout(()=>{
        returnScheduled.current=false
        returning.current=true
        controls.enableDamping=false
        gsap.timeline({onComplete:()=>{returning.current=false;controls.enableDamping=true;controls.update()}})
          .to(controls.target,{x:home.current.target.x,y:home.current.target.y,z:home.current.target.z,duration:1.65,ease:'power3.inOut',onUpdate:()=>controls.update()},0)
          .to(camera.position,{x:home.current.position.x,y:home.current.position.y,z:home.current.position.z,duration:1.65,ease:'power3.inOut',onUpdate:()=>controls.update()},0)
      },1300)
    }
    startAutoReturn.current=returnHome
    const onChange=()=>returnHome()
    const onUp=()=>{
      const didMove=gesture.current?.moved??false
      gesture.current=null
      if(didMove)returnHome()
    }
    const onWheel=()=>{
      clearReturn()
      returnScheduled.current=false
      startAutoReturn.current=()=>{}
      returnHome()
    }
    const element=gl.domElement
    element.addEventListener('pointerdown',onDown)
    element.addEventListener('pointermove',onMove)
    window.addEventListener('pointermove',onMove)
    window.addEventListener('pointerup',onUp)
    element.addEventListener('pointerup',onUp)
    element.addEventListener('wheel',onWheel,{passive:true})
    controls.addEventListener('end',returnHome)
    controls.addEventListener('change',onChange)
    return()=>{
      clearReturn()
      element.removeEventListener('pointerdown',onDown)
      element.removeEventListener('pointermove',onMove)
      window.removeEventListener('pointermove',onMove)
      window.removeEventListener('pointerup',onUp)
      element.removeEventListener('pointerup',onUp)
      element.removeEventListener('wheel',onWheel)
      controls.removeEventListener('end',returnHome)
      controls.removeEventListener('change',onChange)
    }
  },[controls,camera,detail,gl])
  return null
}

function BoardSnowfall(){
  const mesh=useRef<THREE.InstancedMesh>(null)
  const flakes=useMemo(()=>{
    const count=10,positions=new Float32Array(count*3),targets=new Float32Array(count),speeds=new Float32Array(count),sizes=new Float32Array(count),landed=new Float32Array(count).fill(-1)
    for(let i=0;i<count;i++){
      const x=-3.8+Math.random()*7.6,z=-3.8+Math.random()*7.6
      positions[i*3]=x;positions[i*3+1]=.8+Math.random()*7;positions[i*3+2]=z
      targets[i]=boardCurveAt(x,z)+.15;speeds[i]=.7+Math.random()*.5;sizes[i]=.022+Math.random()*.009
    }
    return {count,positions,targets,speeds,sizes,landed}
  },[])
  const dummy=useMemo(()=>new THREE.Object3D(),[])
  useFrame((_,delta)=>{
    if(!mesh.current)return
    const {positions,targets,speeds,sizes,landed,count}=flakes
    for(let i=0;i<count;i++){
      const x=i*3,y=x+1,z=x+2
      let scale=1
      if(landed[i]>=0){
        landed[i]+=delta;positions[y]=targets[i]
        if(landed[i]>2.25){
          const nextX=-3.8+Math.random()*7.6,nextZ=-3.8+Math.random()*7.6
          positions[x]=nextX;positions[y]=6+Math.random()*3;positions[z]=nextZ
          targets[i]=boardCurveAt(nextX,nextZ)+.15;speeds[i]=.7+Math.random()*.5;landed[i]=-1
        }else if(landed[i]>1.7)scale=Math.max(.001,1-(landed[i]-1.7)/.55)
      }else{
        positions[y]-=speeds[i]*Math.min(delta,.05)
        if(positions[y]<=targets[i]){positions[y]=targets[i];landed[i]=0}
      }
      dummy.position.set(positions[x],positions[y],positions[z])
      dummy.scale.setScalar(sizes[i]*scale);dummy.updateMatrix();mesh.current.setMatrixAt(i,dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate=true
  })
  return <instancedMesh ref={mesh} args={[undefined,undefined,flakes.count]} frustumCulled={false} raycast={()=>null}>
    <sphereGeometry args={[1,8,8]}/><meshPhysicalMaterial color="#f5faf8" emissive="#cfdee1" emissiveIntensity={.1} roughness={.55} clearcoat={.14}/>
  </instancedMesh>
}

function Scene(){
  const pieces=usePortfolioStore(s=>s.pieces)
  const boardMeshes=useMemo(()=>Array.from({length:64},(_,i)=>{
    const x=i%8-3,z=Math.floor(i/8)-3
    return {x,z,geometry:curvedBox(.995,.12,.995,8,x,z),green:(Math.floor(i/8)+i%8)%2===0,index:i}
  }),[])
  const baseGeometry=useMemo(()=>curvedBox(8.75,.42,8.75,14,.5,.5),[])
  const trimGeometry=useMemo(()=>curvedBox(8.25,.08,8.25,14,.5,.5),[])
  const [oak,marble]=useMemo(()=>{
    const texture=(base:string,vein:string,stone=false)=>{
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256
      const ctx=canvas.getContext('2d')!
      ctx.fillStyle=base;ctx.fillRect(0,0,256,256)
      const wash=ctx.createLinearGradient(0,0,256,256);wash.addColorStop(0,'rgba(255,255,255,.15)');wash.addColorStop(.5,'rgba(255,255,255,0)');wash.addColorStop(1,'rgba(80,67,45,.07)');ctx.fillStyle=wash;ctx.fillRect(0,0,256,256)
      if(stone){ctx.strokeStyle=vein;ctx.lineWidth=1;for(let i=0;i<9;i++){ctx.beginPath();const y=i*37-20;ctx.moveTo(-15,y);ctx.bezierCurveTo(50,y+22,90,y-17,140,y+9);ctx.bezierCurveTo(190,y+35,220,y-20,275,y+3);ctx.stroke()}}
      else{for(let i=0;i<40;i++){const y=i*7;ctx.strokeStyle=i%5===0?'rgba(108,82,51,.10)':'rgba(255,255,255,.13)';ctx.lineWidth=i%7===0?1.4:.6;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(55,y-3,115,y+4,170,y-1);ctx.bezierCurveTo(207,y-4,235,y+2,256,y);ctx.stroke()}}
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map
    }
    return [texture('#eadbc8','',false),texture('#80947a','rgba(232,237,222,.33)',true)]
  },[])
  return <>
    <ambientLight intensity={1.08} color="#f0f5f5"/>
    <directionalLight position={[-5,9,5]} intensity={3} color="#fff6e8" castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0003}/>
    <directionalLight position={[5,6,-4]} intensity={1.2} color="#dce9ef"/>
    <LandscapeBackdrop/>
    <mesh geometry={baseGeometry} position={[.5,-.23,.5]} receiveShadow castShadow><meshPhysicalMaterial color="#b79062" roughness={.4} clearcoat={.12}/></mesh>
    <mesh geometry={trimGeometry} position={[.5,-.01,.5]} castShadow><meshPhysicalMaterial color="#d0b58c" roughness={.38} clearcoat={.2}/></mesh>
    {boardMeshes.map(({x,z,geometry,green,index})=><mesh key={index} geometry={geometry} position={[x,.045,z]} receiveShadow castShadow>
      <meshPhysicalMaterial map={green?marble:oak} color={green?(index%3===0?'#b0bba5':'#a5b49a'):(index%4===0?'#fffaf0':'#fff')} roughness={green ? .34 : .58} metalness={green ? .04 : 0} clearcoat={green ? .16 : .06} clearcoatRoughness={.48}/>
    </mesh>)}
    {pieces.map(p=><ChessPiece key={p.id} {...p}/>)}
    <FloatingPieceLabel id="projects"/>
    <FloatingPieceLabel id="skills"/>
    <FloatingPieceLabel id="about"/>
    <FloatingPieceLabel id="achievements"/>
    <BoardSnowfall/>
    <GlobeArrival/>
    <ContactShadows position={[.5,-.467,.5]} opacity={.11} scale={10} blur={4.6} far={8}/>
    <OrbitControls makeDefault target={[.5,0,.5]} enablePan={false} minDistance={8.5} maxDistance={22} maxPolarAngle={Math.PI/2.25} minPolarAngle={.35} enableDamping dampingFactor={.08} rotateSpeed={.36}/>
    <CameraChoreography/>
  </>
}

export default function ChessBoard(){return <Canvas shadows dpr={[1,1.6]} camera={{position:[7.2,4.2,8.5],fov:38}} gl={{antialias:true,alpha:true}}>
  <Scene/>
</Canvas>}
