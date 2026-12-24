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
// One draw per surface finish per rigid assembly. Colors stay on the vertices.
const finishes = {
  satin: new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.1}),
  m: new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.83}),
  g: new T.MeshStandardMaterial({vertexColors:true,roughness:.115,metalness:.22}),
  r: new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),
  '+': new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
}
export function shape(p,geo,color,...pos) {
  const finish = typeof color === 'string' && finishes[color[0]]
  const mesh = new T.Mesh(geo,finish || finishes.satin)
  const rgb = new T.Color(finish ? color.slice(1) : color)
  const data = new Float32Array(geo.attributes.position.count * 3)
  for(let i=0;i<data.length;i+=3) rgb.toArray(data,i)
  geo.setAttribute('color',new T.BufferAttribute(data,3))
  return place(p,mesh,...pos)
}
export const box = (p,c,x,y,z,w,h,d,r=0) =>
  shape(p,r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),c,x,y,z)
export const cyl = (p,c,x,y,z,r,h,b=r,n=40) =>
  shape(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
export function ball(p,c,x,y,z,w,h=w,d=w,faceted=false,segments=20) {
  const mesh=shape(p,faceted ? new T.DodecahedronGeometry(1) : new T.SphereGeometry(1,segments,Math.ceil(segments*.65)),c,x,y,z)
  mesh.scale.set(w,h,d)
  return mesh
}
export function hoop(p,c,x,y,z,r,t) {
  const m=shape(p,new T.TorusGeometry(r,t,7,64),c,x,y,z)
  m.rotation.x=Math.PI/2
  return m
}
// Moving joints are baked first, in their own local space.
export function bake(p) {
  p.updateWorldMatrix(true,true)
  const inverse=p.matrixWorld.clone().invert()
  for(const material of Object.values(finishes)) {
    const geos=[], meshes=[]
    p.traverse(obj=>{
      if(obj.material!==material || obj.userData.baked) return
      const g=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld))
      g.deleteAttribute('uv')
      g.clearGroups()
      geos.push(g)
      meshes.push(obj)
    })
    if(!geos.length) continue
    for(const m of meshes) m.removeFromParent()
    const batch=new T.Mesh(mergeGeometries(geos),material)
    batch.castShadow=batch.receiveShadow=material.isMeshStandardMaterial===true
    batch.userData.baked=true
    p.add(batch)
  }
}

export function screen(p,map,x,y,z,w,h) {
  // Self-lit pixels under a low-reflectance glass surface.
  const m=new T.MeshStandardMaterial({
    color:0x000000,emissive:0xffffff,emissiveMap:map,
    roughness:.22,envMapIntensity:.42,toneMapped:false
  })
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
    map:soft,color,transparent:true,depthWrite:false,opacity:.58,blending:T.AdditiveBlending
  })),x,y,z)
  s.scale.setScalar(size)
  return s
}
const shade=new T.MeshBasicMaterial({map:soft,color:0x08063c,transparent:true,depthWrite:false,opacity:.85})
export function shadow(p,x,y,z,w,d) {
  const m=place(p,new T.Mesh(new T.PlaneGeometry(w,d),shade),x,y,z)
  m.rotation.x=-Math.PI/2
}
