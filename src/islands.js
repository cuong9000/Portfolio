import * as T from 'three'
import { group,bake,rand,ball,glow,tau } from './island-kit.js'
import { landscape,rock,animateFalls } from './island-landscape.js'
import { lightStage,platform } from './island-stage.js'
import { studio,arcade } from './island-props.js'

function buildIsland(scene,index,maps){
  const root=group(scene)
  const island=group(root)
  landscape(island,index)
  platform(island,index)
  const joint=index ? arcade(island,maps.slice(1)) : studio(island,maps[0])
  bake(island)
  const satellites=[]
  for(let i=0;i<4;i++){
    const s=i%2?-1:1, r=rand()*.17+.08
    const chunk=group(island,s*(2.7+rand()*.64),-.5-rand()*1.14,rand()-.6)
    rock(chunk,r)
    satellites.push(chunk)
  }
  const motes=group(root)
  for(let i=0;i<22;i++){
    const angle=i*tau/22,r=2.6+rand()*.99
    const x=r*Math.cos(angle),y=rand()*4-1.3,z=r*Math.sin(angle)
    const size=.004+rand()*.012
    ball(motes,i%3?'+#ffffff':'+#ffdf76',x,y,z,size,size*1.6,size,true)
    if(i%6===0) glow(motes,x,y,z,0xffd492,.13)
  }
  bake(motes)
  return {root,joint,satellites,motes,hover:0,scale:1,cy:0}
}

export async function createIslands(world,canvas,buttons,games){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context) return
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,8000)
  camera.position.z=4000
  const loader=new T.TextureLoader()
  const maps=await Promise.all(['screen','buggo','xhero'].map(async name=>{
    const map=await loader.loadAsync('/world/'+name+'.webp')
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }))
  const fitLights=lightStage(renderer,scene)
  const welcome=group(scene)
  const models=buttons.map((_,i)=>buildIsland(welcome,i,maps))
  let showcase,loadingGames
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  let frame=0,last=0,time=0,target=-1,x=0,y=0,dx=0,dy=0
  buttons.forEach((el,i)=>{
    el.onpointerenter=e=>{if(e.pointerType!=='touch')target=i}
    el.onpointerleave=()=>{target=-1}
    el.onpointermove=e=>{
      if(e.pointerType==='touch') return
      const b=el.getBoundingClientRect()
      dx=(e.clientX-b.x)/b.width-.5
      dy=(e.clientY-b.y)/b.height-.5
    }
  })
  function render(now){
    // A pending animation frame can predate the synchronous resize render.
    const dt=Math.max(0,Math.min(.055,(now-last)/1000))
    last=Math.max(last,now)
    const still=reduce.matches
    const t=still?0:(time+=dt)
    animateFalls(t)
    const f=1-Math.exp(-dt*7)
    x=still?0:x+(dx-x)*f
    y=still?0:y+(dy-y)*f
    if (!games.hidden) showcase.render(t,dt,still)
    else models.forEach((m,i)=>{
      const active=target===i || buttons[i].matches(':focus-visible')
      m.hover=still?0:m.hover+((active?1:0)-m.hover)*f
      const h=m.hover,phase=t*1.12+i*2.9
      m.root.position.y=m.cy+(Math.sin(phase)*.083+h*.095)*m.scale
      m.root.rotation.set(.308+y*.16*h,(i?-.055:.055)+.043*Math.sin(phase*.65)+x*.49*h,0)
      m.root.scale.setScalar(m.scale*(1+.055*h))
      m.motes.rotation.y=t*.135+i
      m.motes.position.y=.21*Math.sin(phase)
      m.satellites.forEach((rock,k)=>{rock.rotation.y=t*.35+k;rock.rotation.x=.24*Math.sin(phase+k)})
      if(i){
        m.joint.position.y=1.94+.055*Math.sin(phase*1.45)+.1*h
        m.joint.rotation.z=-.07+.045*Math.sin(phase)+h*.11
        m.joint.rotation.y=.09+.23*Math.sin(phase*.87)
      }else{
        m.joint.rotation.z=.13+(.1+.39*h)*Math.sin(t*5.4)
      }
    })
    renderer.render(scene,camera)
    const ready=games.hidden?'rendered':'games-rendered'
    if(!world.classList.contains(ready)){
      world.classList.remove(games.hidden?'games-rendered':'rendered')
      world.classList.add(ready)
      const {calls,triangles}=renderer.info.render
      const {geometries,textures}=renderer.info.memory
      const materials=new Set()
      scene.traverseVisible(o=>{if(o.material) materials.add(o.material)})
      canvas.dataset.render=JSON.stringify({calls,triangles,geometries,textures,materials:materials.size,dpr:renderer.getPixelRatio()})
    }
    if(!still)frame=requestAnimationFrame(render)
  }
  function update(){
    cancelAnimationFrame(frame)
    if(!world.open || document.hidden || context.isContextLost()) return
    welcome.visible=games.hidden
    if(!games.hidden && !showcase){
      renderer.clear()
      loadingGames ??= import('./game-showcase.js').then(({createShowcase})=>{
        showcase=createShowcase(scene,games)
        update()
      }).catch(error=>console.warn('Static game previews',error))
      return
    }
    if(showcase) showcase.root.visible=!games.hidden
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w || !h)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2600000/(w*h))))
    renderer.setSize(w,h,false)
    fitLights(w,h)
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    camera.updateProjectionMatrix()
    if(!games.hidden) showcase.layout(false)
    else buttons.forEach((button,i)=>{
      const b=button.getBoundingClientRect()
      const m=models[i]
      m.scale=b.width/6.95
      m.root.position.x=b.left+b.width/2-w/2
      m.cy=h/2-b.top-b.height/2
    })
    last=performance.now()
    render(last)
  }
  new ResizeObserver(update).observe(world)
  reduce.addEventListener('change',update)
  document.addEventListener('visibilitychange',update)
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frame)
    world.classList.remove('rendered','games-rendered')
  })
  canvas.addEventListener('webglcontextrestored',update)
  return {update,selectGame(){
    if(!showcase) return
    if(reduce.matches) update()
    else showcase.layout(true)
  }}
}
