import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const tau = Math.PI * 2
let seed = 135
export function rand() {
  seed = seed * 16807 % 2147483647
  return seed / 2147483647
}
export function place(parent,obj,x=0,y=0,z=0) {
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
export const group = (p,...pos) => place(p,new T.Group(),...pos)
const matte = new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x17182c})
const neon = new T.MeshBasicMaterial({vertexColors:true})
function shape(p,geo,color,...pos) {
  const lit = typeof color === 'string' && color.startsWith('+')
  const mesh = new T.Mesh(geo,lit ? neon : matte)
  const rgb = new T.Color(lit ? color.slice(1) : color)
  const data = new Float32Array(geo.attributes.position.count * 3)
  for(let i=0;i<data.length;i+=3) rgb.toArray(data,i)
  geo.setAttribute('color',new T.BufferAttribute(data,3))
  return place(p,mesh,...pos)
}
export const box = (p,c,x,y,z,w,h,d,r=0) =>
  shape(p,r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),c,x,y,z)
export const cyl = (p,c,x,y,z,r,h,b=r,n=40) =>
  shape(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
export function ball(p,c,x,y,z,w,h=w,d=w,faceted=false) {
  const mesh=shape(p,faceted ? new T.DodecahedronGeometry(1) : new T.SphereGeometry(1,24,16),c,x,y,z)
  mesh.scale.set(w,h,d)
  return mesh
}
export function hoop(p,c,x,y,z,r,t) {
  const m=shape(p,new T.TorusGeometry(r,t,7,64),c,x,y,z)
  m.rotation.x=Math.PI/2
  return m
}
// Bake rigid parts into two shared material passes, keeping moving joints independent.
export function bake(p) {
  p.updateWorldMatrix(true,true)
  const inverse=p.matrixWorld.clone().invert()
  for(const material of [matte,neon]) {
    const geos=[], meshes=[]
    p.traverse(obj=>{
      if(obj.material!==material || obj.userData.baked) return
      const g=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld))
      g.deleteAttribute('uv')
      geos.push(g)
      meshes.push(obj)
    })
    if(!geos.length) continue
    for(const m of meshes) m.removeFromParent()
    const batch=new T.Mesh(mergeGeometries(geos),material)
    batch.userData.baked=true
    p.add(batch)
  }
}

export function screen(p,map,x,y,z,w,h) {
  const m=new T.MeshBasicMaterial({map})
  return place(p,new T.Mesh(new T.PlaneGeometry(w,h),m),x,y,z)
}
function gradient() {
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d')
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white')
  g.addColorStop(.3,'#ffffff75')
  g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g
  ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
const soft = gradient()
export function glow(p,x,y,z,color,size) {
  const s=place(p,new T.Sprite(new T.SpriteMaterial({
    map:soft,color,transparent:true,depthWrite:false,opacity:.8
  })),x,y,z)
  s.scale.setScalar(size)
  return s
}
const shade=new T.MeshBasicMaterial({map:soft,color:0x08063c,transparent:true,depthWrite:false,opacity:.85})
export function shadow(p,x,y,z,w,d) {
  const m=place(p,new T.Mesh(new T.PlaneGeometry(w,d),shade),x,y,z)
  m.rotation.x=-Math.PI/2
}
const water = new T.ShaderMaterial({
  uniforms:{clock:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v; uniform float clock;
    void main(){
      float f=sin(v.x*49.+sin(v.x*32.)+v.y*3.+clock*2.);
      float spray=smoothstep(.3,1.,cos(v.y*14.+clock*7.+sin(v.x*50.)*4.));
      vec3 col=mix(vec3(.07,.47,1.),vec3(.42,1.,1.),f*.34+.51);
      col+=.35*spray+.42*smoothstep(.86,1.,v.y);
      gl_FragColor=vec4(col,smoothstep(.0,.68,v.y)*.9);
    }`
})
export function waterTime(time){water.uniforms.clock.value=time}
function waterfall(p,x,z,w,h) {
  const path=new T.PlaneGeometry(w,h,12,22)
  const a=path.attributes.position
  for(let i=0;i<a.count;i++){
    const t=1-path.attributes.uv.getY(i)
    a.setXYZ(i,a.getX(i)*(1+.16*t),.055-h*t*t,.84*(1-Math.exp(-7*t))+.03*Math.cos(i*3))
  }
  place(p,new T.Mesh(path,water),x,0,z)
  glow(p,x,0,z+.5,0x34cfff,w*1.8)
}
function tree(p,x,z,s) {
  const t=group(p,x,0,z)
  t.scale.setScalar(s)
  cyl(t,'#633c55',0,.38,0,.055,.76,.095,7)
  cyl(t,'#583756',.1,.48,0,.04,.35,.05,6).rotation.z=-.7
  const colors=['#087871','#10a974','#77d64b','#b4ef52']
  for(let j=0;j<4;j++){
    const r=[.34,.32,.28,.19][j]
    ball(t,colors[j],[0,-.13,.1,0][j],.64+.14*j,0,r,r*1.11,r,true).rotation.y=j
  }
  shadow(t,0,.06,.04,1,.62)
}
const stone=['#384481','#59578e','#364381','#605ba4','#7976aa','#434574']
export function terrain(p,right) {
  const edge=right?'+#fb85ff':'+#61fbff'
  const trim=right?'#8437d3':'#056ac5'
  cyl(p,'#373176',0,-1.32,0,2.95,2.45,.32,13)
  // Broken basalt shelves under the turf, with a luminous core.
  for(let j=0;j<3;j++){
    const n=[27,16,9][j],r=2.67-j*.84
    for(let i=0;i<n;i++){
      const a=i*tau/n, h=(.65+rand()*.85)*(1+j*.12)
      const top=.37+rand()*.22
      const geo=new T.CylinderGeometry(top,.036,h,5,2,true).toNonIndexed()
      const v=geo.attributes.position
      for(let k=0;k<v.count;k++){
        const x=v.getX(k),y=v.getY(k),z=v.getZ(k)
        const width=Math.abs(y)<.01 ? 1.56 : 1
        v.setXYZ(k,x*width,y+Math.sin(x*9+z*5)*.093,z*width)
      }
      geo.computeVertexNormals()
      const m=shape(p,geo,stone[Math.floor(rand()*stone.length)],Math.sin(a)*r,-.04-h*.5-j*.72,Math.cos(a)*r)
      m.rotation.set(.33*Math.cos(a),a,.33*-Math.sin(a))
    }
  }
  cyl(p,trim,0,-2.65,0,.75,.96,.05,7)
  hoop(p,edge,0,-2.76,0,.45,.04)
  glow(p,0,-2.94,.63,right?0xb73eff:0x14cfff,1.65)
  cyl(p,'#278365',0,-.14,0,3.06,.23,2.99,32)
  cyl(p,'#82cf56',0,-.025,0,3.02,.095,3.09,32)
  for(let i=0;i<42;i++){
    const a=i*tau/42, x=Math.sin(a),z=Math.cos(a)
    if(z>.3 && (Math.abs(x+.51)<.14 || Math.abs(x-.69)<.105)) continue
    const r=2.76+rand()*.22
    ball(p,i%3?'#58b647':'#229956',x*r,0,z*r,.2+rand()*.18,.14+rand()*.13,.27,true)
    if(i%3===0 || (z<-.5 && i%2===0)) tree(p,x*2.72,z*2.72,(z<0?.88:.44)+rand()*.56)
    else {
      for(let k=0;k<3;k++) ball(p,['#ff9e30','#ffd940','#ffe5be'][k],x*r+rand()*.2,.22+rand()*.1,z*r,.052,.066,.052,true)
    }
  }
  waterfall(p,-1.49,2.38,.63,3.85)
  waterfall(p,2.05,2.02,.34,2.68)
  // Layered porcelain and anodized platform.
  shadow(p,0,.034,0,6.1,6.1)
  cyl(p,'#243165',0,.13,0,2.52,.24,2.64)
  cyl(p,trim,0,.26,0,2.45,.12)
  cyl(p,edge,0,.32,0,2.47,.07)
  cyl(p,'#646ba6',0,.45,0,2.56,.2,2.45)
  cyl(p,'#c6d9ff',0,.574,0,2.5,.08,2.57)
  hoop(p,trim,0,.615,0,2.18,.022)
  hoop(p,edge,0,.62,0,2.12,.025)
  for(let i=0;i<18;i++){
    const a=tau*i/18
    const tile=group(p,Math.sin(a)*2.48,.31,Math.cos(a)*2.48)
    tile.rotation.y=a
    box(tile,'#39497f',0,0,0,.35,.35,.18,.045)
    box(tile,edge,0,0,.096,.19,.064,.015)
    if(i%3===1)glow(tile,0,0,.13,right?0xc253ff:0x25bcff,.62)
  }
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      const h=.43+rand()*.75
      const crystal=group(p,sign*(2.35+rand()*.36),.16,.3*sign+j*.24)
      crystal.rotation.z=-sign*(.15+.18*j)
      cyl(crystal,trim,0,h*.46,0,.13,h,.078,5)
      cyl(crystal,right?'#ef80ff':'#44eaff',0,h+.14,0,0,.33,.13,5)
      glow(crystal,0,h,.08,right?0xe377ff:0x31dfff,.52)
    }
  }
}
