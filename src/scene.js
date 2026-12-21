import * as T from 'three'
import { buildSubject } from './hero-subject.js'
import { buildStudio } from './hero-studio.js'
import { buildEffects, createBurst } from './hero-effects.js'
import { buildBlocks } from './hero-blocks.js'

export async function start(canvas,context,reduced) {
  const art = canvas.parentElement
  const portrait = art.querySelector('.portrait')
  await portrait.decode()
  const texture = new T.Texture(portrait)
  texture.colorSpace = T.SRGBColorSpace
  texture.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-10,10,5,-5,1,60)
  camera.position.z = 20
  const world = new T.Group()
  const studio = buildStudio(texture)
  const blocks = buildBlocks()
  const effects = buildEffects()
  const subject = buildSubject(texture)
  world.add(studio,blocks,subject,effects)
  const key = new T.DirectionalLight(0xeaf5ff,2)
  key.position.set(-4,7,5)
  scene.add(world,key,new T.HemisphereLight(0xeaf6ff,0x6172af,2))
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const events = new AbortController()
  const options = {signal:events.signal}
  const dialogs = [...document.querySelectorAll('dialog')]
  const targets = [...art.querySelectorAll('a')].map(link=>{
    const mesh = blocks.getObjectByName(link.dataset.tool)
    const burst=createBurst(mesh.name)
    mesh.add(burst)
    return {link,mesh,burst,base:mesh.position.y,active:false,entered:0}
  })
  let failed=false,frame=0,visible=true,last=0,nextFrame=0,time=0,tier,dirty=true
  for(const {link} of targets) {
    link.addEventListener('keydown',e=>{
      if(e.code==='Space') {
        e.preventDefault()
        if(!e.repeat) link.click()
      }
    },options)
  }
  const pointer = new T.Vector2()
  art.closest('.hero').addEventListener('pointermove',e=>{
    if(e.pointerType==='touch') return
    const rect = canvas.getBoundingClientRect()
    if(rect.width) pointer.set(2*(e.clientX-rect.left)/rect.width-1,2*(e.clientY-rect.top)/rect.height-1).clampScalar(-1,1)
  },options)
  art.closest('.hero').addEventListener('pointerleave',()=>pointer.set(0,0),options)

  function draw(now) {
    try {
      renderFrame(now)
      frame=requestAnimationFrame(draw)
    } catch(error) {
      failed=true
      sync()
      console.error('Hero rendering stopped',error)
    }
  }
  function renderFrame(now) {
    // Keep the fractional remainder on displays whose refresh rate differs
    // from our 60/30 fps budget. Restart the clock after a pause.
    const interval = 1000/(tier==='high' ? 60 : 30)
    if(!dirty && now+1 < nextFrame) return
    nextFrame = (dirty || now-nextFrame>interval ? now : nextFrame) + interval
    const dt=Math.min(.08,(now-last)/1000)
    last=now
    time+=dt
    world.rotation.y=T.MathUtils.damp(world.rotation.y,pointer.x*.05,6,dt)
    world.rotation.x=T.MathUtils.damp(world.rotation.x,pointer.y*.032,6,dt)
    for (const target of targets) {
      const {link,mesh,burst,base}=target
      const active=link.matches(':hover,:focus-visible')
      if (active && !target.active) target.entered=time
      target.active=active
      const {age,power}=burst.material.uniforms
      age.value=time-target.entered
      power.value=T.MathUtils.damp(power.value,active?1:0,active?32:9,dt)
      burst.visible=power.value>.01
      const kick=Math.sin(Math.min(1,age.value/.35)*Math.PI)
      const lift=power.value*(1+.48*kick)
      const seat=mesh.name==='photoshop'
      mesh.position.y=base+(seat?0:.23*lift)
      mesh.scale.setScalar(1+(seat ? .048 : .115)*lift)
      if (!seat) mesh.rotation.z=(mesh.name==='illustrator'?1:-1)*.075*lift
    }
    effects.userData.update(time,tier)
    renderer.render(scene,camera)
    if(dirty) {
      const {render,memory}=renderer.info
      canvas.dataset.metrics=JSON.stringify({calls:render.calls,triangles:render.triangles,...memory,dpr:renderer.getPixelRatio(),tier})
      art.classList.add('live')
      dirty=false
    }
  }
  function sync() {
    cancelAnimationFrame(frame)
    const fallback=failed || reduced.matches || context.isContextLost()
    if(fallback){
      const focused = targets.find(({link})=>link===document.activeElement)
      if (focused) {
        const links = art.closest('.hero').querySelectorAll('nav a')
        Array.from(links).find(a=>a.hash===focused.link.hash)?.focus({preventScroll:true})
      }
      art.classList.remove('live')
      delete canvas.dataset.metrics
    }
    if(fallback || !visible || document.hidden || dialogs.some(d=>d.open)) return
    const w=art.clientWidth,h=art.clientHeight
    if(!w || !h) return
    const mobile=w/h<1.4
    const panels=studio.getObjectByName('floatingPanelsGroup')
    panels.visible=!mobile
    panels.scale.x=.92
    const constrained=navigator.connection?.saveData || navigator.hardwareConcurrency<=4
    tier=constrained?'low':w>=1200 || (mobile && navigator.hardwareConcurrency>=8)?'high':'medium'
    const half=5*w/h
    camera.left=-half
    camera.right=half
    camera.updateProjectionMatrix()
    world.position.x=mobile?0:half*.45
    world.scale.setScalar(mobile ? .96 : w<1200 ? .9 : .98)
    renderer.setPixelRatio(Math.min(devicePixelRatio,{low:1,medium:1.25,high:1.5}[tier]))
    renderer.setSize(w,h,false)
    // Project the three accessible anchors into the same framing as the meshes.
    for(const {link,mesh,base} of targets) {
      const size=link.dataset.tool==='photoshop'?194:138
      const unit=h/1000*world.scale.x
      link.style.left=w/2+world.position.x*h/10+mesh.position.x*unit*100+'px'
      link.style.top=h/2-base*unit*100+'px'
      link.style.width=Math.max(44,size*unit)+'px'
    }
    dirty=true
    draw(performance.now())
  }
  const resize=new ResizeObserver(sync)
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  const modal=new MutationObserver(sync)
  resize.observe(art)
  visibility.observe(art)
  dialogs.forEach(d=>modal.observe(d,{attributes:true,attributeFilter:['open']}))
  reduced.addEventListener('change',sync,options)
  document.addEventListener('visibilitychange',sync,options)
  canvas.addEventListener('webglcontextlost',sync,options)
  canvas.addEventListener('webglcontextrestored',sync,options)
  window.addEventListener('pageshow',sync,options)
  window.addEventListener('pagehide',event=>{
    cancelAnimationFrame(frame)
    if(event.persisted) return
    events.abort()
    for(const observer of [resize,visibility,modal]) observer.disconnect()
    scene.traverse(obj=>{
      obj.geometry?.dispose()
      for(const mat of [obj.material].flat()){
        mat?.map?.dispose()
        mat?.dispose()
      }
    })
    renderer.dispose()
  },options)
  sync()
}
