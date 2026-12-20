import * as T from 'three'
import { group,terrain,bake,waterTime,rand,ball,cyl,glow,tau } from './island-kit.js'
import { studio,arcade } from './island-props.js'

function buildIsland(scene,index,maps){
  const root=group(scene)
  const island=group(root)
  terrain(island,index)
  const joint=index ? arcade(island,maps.slice(1)) : studio(island,maps[0])
  bake(island)
  const satellites=[]
  for(let i=0;i<4;i++){
    const s=i%2?-1:1, r=rand()*.17+.08
    const chunk=group(island,s*(2.7+rand()*.64),-.5-rand()*1.14,rand()-.6)
    cyl(chunk,'#474492',0,0,0,r,r*1.7,.01,6)
    ball(chunk,'#45c37b',0,r*.8,0,r,r*.34,r,true)
    bake(chunk)
    satellites.push(chunk)
  }
  const motes=group(root)
  for(let i=0;i<38;i++){
    const angle=i*tau/38,r=2.6+rand()*.99
    const x=r*Math.cos(angle),y=rand()*4-1.3,z=r*Math.sin(angle)
    const size=.007+rand()*.021
    ball(motes,i%3?'+#ffffff':'+#ffdf76',x,y,z,size,size*1.6,size,true)
    if(i%5===0) glow(motes,x,y,z,0xffd492,.27)
  }
  bake(motes)
  return {root,joint,satellites,motes,hover:0,scale:1,cy:0}
}

export async function createIslands(world,canvas,buttons){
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
  scene.add(new T.HemisphereLight(0xfff7ff,0x7b83ff,1.65))
  function light(c,intensity,x,y,z) {
    const key=new T.DirectionalLight(c,intensity)
    key.position.set(x,y,z)
    scene.add(key)
  }
  light(0xffe0be,2.28,-4,8,5)
  light(0x94eeff,3.45,4,4,-6)
  light(0x4a85ff,1.75,-2,-3,2)
  const models=buttons.map((_,i)=>buildIsland(scene,i,maps))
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
    const dt=Math.min(.055,(now-last)/1000)
    last=now
    const still=reduce.matches
    const t=still?0:(time+=dt)
    waterTime(t)
    const f=1-Math.exp(-dt*7)
    x=still?0:x+(dx-x)*f
    y=still?0:y+(dy-y)*f
    models.forEach((m,i)=>{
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
        m.joint.position.y=1.69+.105*Math.sin(phase*1.45)+.15*h
        m.joint.rotation.z=-.13+.09*Math.sin(phase)+h*.11
        m.joint.rotation.y=.09+.23*Math.sin(phase*.87)
      }else{
        m.joint.rotation.z=.13+(.1+.39*h)*Math.sin(t*5.4)
      }
    })
    renderer.render(scene,camera)
    if(!world.classList.contains('rendered')){
      world.classList.add('rendered')
      const {calls,triangles}=renderer.info.render
      canvas.dataset.render=JSON.stringify({calls,triangles,dpr:renderer.getPixelRatio()})
    }
    if(!still)frame=requestAnimationFrame(render)
  }
  function update(){
    cancelAnimationFrame(frame)
    if(!world.open || canvas.hidden || document.hidden || context.isContextLost()) return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w || !h)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2600000/(w*h))))
    renderer.setSize(w,h,false)
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    camera.updateProjectionMatrix()
    buttons.forEach((button,i)=>{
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
    world.classList.remove('rendered')
  })
  canvas.addEventListener('webglcontextrestored',update)
  return {update}
}
