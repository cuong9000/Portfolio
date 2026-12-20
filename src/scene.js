import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Work on the same 1920 by 965 reference plane as the portrait.
export function start(canvas, context, reduced) {
  const scene = new T.Scene()
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const camera = new T.PerspectiveCamera(35,1920/965,1,4000)
  const distance = 482.5/Math.tan(T.MathUtils.degToRad(17.5))
  camera.position.z = distance
  scene.add(new T.AmbientLight(0x769ef2,1.3))
  const key=new T.DirectionalLight(0x93cdff,2.7)
  key.position.set(-4,6,6)
  scene.add(key)
  const cyan = new T.MeshStandardMaterial({color:0x16bfff, emissive:0x0064d4, roughness:.24,metalness:.35})
  const edge = new T.MeshStandardMaterial({color:0x186dce,emissive:0x002077,metalness:.4,roughness:.26})
  const glass = new T.MeshPhongMaterial({color:0x01102d,transparent:true,opacity:.62,shininess:70})
  function add(parent,geometry,material,x=0,y=0,z=0) {
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  function at(x,y,z) {
    const group = new T.Group()
    const scale = (distance-z)/distance
    group.position.set((x-960)*scale,(482.5-y)*scale,z)
    group.scale.setScalar(scale)
    scene.add(group)
    return group
  }
  function slab(parent,w,h,depth,radius,material,x,y,z) {
    return add(parent,new RoundedBoxGeometry(w,h,depth,2,radius),material,x,y,z)
  }
  function panel(x,y,z,w,h) {
    const p=at(x,y,z)
    slab(p,w,h,6,3,glass,0,0,0)
    const shape = new T.Shape()
    const r=9, a=w/2,b=h/2
    shape.moveTo(-a+r,b)
    shape.lineTo(a-r,b)
    shape.quadraticCurveTo(a,b,a,b-r)
    shape.lineTo(a,-b+r)
    shape.quadraticCurveTo(a,-b,a-r,-b)
    shape.lineTo(-a+r,-b)
    shape.quadraticCurveTo(-a,-b,-a,-b+r)
    shape.lineTo(-a,b-r)
    shape.quadraticCurveTo(-a,b,-a+r,b)
    const frame = new T.CatmullRomCurve3(shape.getPoints(6).slice(0,-1).map(v=>new T.Vector3(v.x,v.y,3)),true)
    add(p,new T.TubeGeometry(frame,90,.9,5,true),edge)
    for(let i=0;i<3;i++) add(p,new T.SphereGeometry(1.7,8,6),edge,-a+12+i*7,b-11,6)
    return p
  }

  const pathPanel=panel(666,207,110,147,117)
  const curve = new T.CubicBezierCurve3(
    new T.Vector3(-49,-21,8),new T.Vector3(0,-21,12),
    new T.Vector3(0,22,13),new T.Vector3(47,22,8))
  add(pathPanel,new T.TubeGeometry(curve,50,1.8,6,false),cyan)
  for(const v of [curve.v0,curve.v3]) slab(pathPanel,11,11,6,1,cyan,v.x,v.y,v.z)
  const sliders=panel(671,454,65,149,112)
  for(let i=0;i<3;i++){
    slab(sliders,109,4,3,1.4,edge,0,20-i*24,6)
    slab(sliders,15,14,5,2,cyan,[-25,24,-5][i],20-i*24,10)
  }
  const layout=panel(696,680,170,141,101)
  slab(layout,64,49,4,2,edge,-28,-4,5)
  slab(layout,37,3,4,1,cyan,32,12,7)
  for(let i=0;i<3;i++)slab(layout,44-i*6,3,3,1,edge,35-i*3,-i*10,6)

  const layers = at(1524,465,170)
  for(let i=0;i<3;i++) {
    const piece = slab(layers,47,6,47,2.7,i===2?cyan:edge,0,16*i-16,0)
    piece.rotation.y = Math.PI/4
  }
  const halo = at(1330,710,-42)
  const tracks=[]
  for(let i=0;i<3;i++) {
    const arc = new T.TorusGeometry(362+i*38, .75, 6, 144, Math.PI*.69)
    const rail = add(halo,arc,new T.MeshBasicMaterial({color:i===1?0x1a85ff:0x0366cf,transparent:true,opacity:.6,blending:T.AdditiveBlending}))
    const spark=add(rail,new T.SphereGeometry(3,10,8),cyan,362+i*38)
    spark.scale.y=3
    tracks.push(rail)
  }
  halo.scale.y*=.21
  halo.rotation.z=.055

  const dots = new T.BufferGeometry()
  const data = []
  for(let i=0;i<510;i++){
    const x = Math.random()*2090-1045
    const y = Math.random()*1080-540
    if ((x < -220 && Math.abs(y)<315) || (x>210 && x<480 && y>0 && y<360)) continue
    data.push(x,y,Math.random()*330-170)
  }
  dots.setAttribute('position',new T.Float32BufferAttribute(data,3))
  const stars=new T.Points(dots,new T.PointsMaterial({color:0x379bff,size:4.6,opacity:.65,transparent:true,blending:T.AdditiveBlending}))
  scene.add(stars)

  const hero=canvas.closest('.hero')
  let tx=0,ty=0,x=0,y=0, active=false, frame,previous=0,turn=0,angle=0
  hero.addEventListener('pointermove',e=>{
    const rect=hero.getBoundingClientRect()
    tx=((e.clientX-rect.x)/rect.width-.5)*2
    ty=((e.clientY-rect.y)/rect.height-.5)*2
  })
  hero.onpointerleave=()=>{tx=0;ty=0}
  hero.addEventListener('click',e=>{if(!e.target.closest('a') && !reduced.matches) turn+=Math.PI*2})
  function draw(now) {
    const t = reduced.matches ? 0 : now*.001
    x+=(tx-x)*.095
    y+=(ty-y)*.095
    angle+=(turn-angle)*.103
    ;[pathPanel,sliders,layout].forEach((p,i)=>{
      p.rotation.set(-.1-y*.25+.12*Math.sin(t+i),-.23+x*.43+angle+.15*Math.sin(t*.8+i),-.045+.04*Math.cos(t*.62+i))
      p.position.y=(482.5-[207,454,680][i])*p.scale.x+Math.sin(t*1.2+i)*8
      p.visible=innerWidth>900
    })
    layers.rotation.set(.55+.13*y,.14*Math.sin(t)+.2*x+angle,0)
    tracks.forEach((rail,i)=>rail.rotation.z=t*(.22+i*.09)+i*2.5+x*.45)
    stars.rotation.y=Math.sin(t*.24)*.06+.055*x
    stars.position.y=Math.sin(t*.5)*6+y*9
    camera.position.x=38*x
    camera.position.y=-28*y
    camera.lookAt(0,0,0)
    renderer.render(scene,camera)
    if(!canvas.dataset.metrics){
      const {render,memory}=renderer.info
      canvas.dataset.metrics=JSON.stringify({calls:render.calls,triangles:render.triangles,...memory,dpr:renderer.getPixelRatio()})
    }
  }
  function loop(now){
    if (now-previous>1000/48) {draw(now);previous=now}
    frame=requestAnimationFrame(loop)
  }
  function update(){
    cancelAnimationFrame(frame)
    if(!active || document.hidden || document.querySelector('#world[open]'))return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    if(reduced.matches){tx=ty=x=y=angle=turn=0;draw(0)}
    else frame=requestAnimationFrame(loop)
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;update()}).observe(canvas)
  new ResizeObserver(update).observe(canvas)
  reduced.addEventListener('change',update)
  document.addEventListener('visibilitychange',update)
  document.addEventListener('worldchange',update)
}
