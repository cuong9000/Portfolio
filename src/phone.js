import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function createPhone(canvas, context) {
  const renderer=new T.WebGLRenderer({canvas, context, alpha:true, antialias:true})
  const camera=new T.PerspectiveCamera(29,1,.1,50)
  const scene=new T.Scene()
  const device=new T.Group()
  scene.add(device,new T.HemisphereLight(0xc8e8ff,0x516da7,1.3))
  for (const [x,y,z,color] of [[2,4,1,0xffffff],[-4,1,0,0x3399ff],[3,-2,-4,0xff9855]]) {
    const light=new T.DirectionalLight(color,3)
    light.position.set(x,y,z)
    scene.add(light)
  }
  function shape(w,h,r) {
    const s=new T.Shape()
    const a=w/2,b=h/2
    s.moveTo(-a+r,-b)
    s.lineTo(a-r,-b)
    s.absarc(a-r,-b+r,r,-Math.PI/2,0)
    s.lineTo(a,b-r)
    s.absarc(a-r,b-r,r,0,Math.PI/2)
    s.lineTo(-a+r,b)
    s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI)
    s.lineTo(-a,-b+r)
    s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI)
    return s
  }
  const metal=new T.MeshPhongMaterial({color:0x323845,shininess:38,specular:0x91a2c7})
  const rim=new T.ExtrudeGeometry(shape(3.29,6.84,.5),{
    bevelSize:.074,bevelThickness:.066,depth:.24,bevelSegments:6,curveSegments:18
  })
  rim.center()
  device.add(new T.Mesh(rim,metal))
  const front=new T.ShapeGeometry(shape(3.35,6.90,.53),24)
  const {position,uv}=front.attributes
  for(let i=0;i<uv.count;i++)
    uv.setXY(i,.5+position.getX(i)/3.50,.5+position.getY(i)/7.04)
  const texture = new T.Texture()
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
  const screen = new T.Mesh(front,new T.MeshBasicMaterial({map:texture}))
  screen.position.z=.19
  device.add(screen)
  for(const [side,y,len] of [[-1,1.9,.32],[-1,1.22,.63],[-1,.41,.63],[1,.97,.95]]) {
    const key=new T.Mesh(new RoundedBoxGeometry(.085,len,.13,3,.034),metal)
    key.position.set(side*1.727,y,0)
    device.add(key)
  }
  function draw() {
    if(!canvas.offsetWidth || !texture.image) return
    const w=canvas.clientWidth,h=canvas.clientHeight
    camera.aspect=w/h
    camera.position.z=Math.max(15,8.5/camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    if (renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio()) || renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false)
    renderer.render(scene,camera)
  }
  new ResizeObserver(draw).observe(canvas)
  const clamp=T.MathUtils.clamp
  let previous
  canvas.onpointerdown=e=>{
    previous=e
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onlostpointercapture=()=>{previous=null}
  canvas.onpointermove=e=>{
    if (!previous) return
    device.rotation.y=clamp(device.rotation.y+(e.clientX-previous.clientX)*.012,-1.3,1.3)
    device.rotation.x=clamp(device.rotation.x+(e.clientY-previous.clientY)*.008,-.55,.55)
    previous=e
    draw()
  }
  canvas.onkeydown=e=>{
    if (!['ArrowUp','ArrowDown','Home'].includes(e.key)) return
    e.preventDefault()
    device.rotation.y=clamp(device.rotation.y+(e.key==='ArrowUp'?.16:-.16),-1.3,1.3)
    if(e.key==='Home') device.rotation.set(0,0,0)
    draw()
  }
  canvas.ondblclick=()=>{device.rotation.set(0,0,0);draw()}
  return image=>{
    texture.image=image
    texture.needsUpdate=true
    device.rotation.set(.035,-.32,0)
    draw()
  }
}
