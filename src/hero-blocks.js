import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Pixel anchors in the original 1166 x 965 portrait. Rotations are around
// the face centre to keep the foreground silhouette registered to the seat.
const blocks = [
  ['photoshop',566,754,266,237,0,0,'#099aff','Ps'],
  ['illustrator',318,677,133,145,.08,-.26,'#ff912b','Ai'],
  ['figma',763,678,155,155,.08,.12,'#309fff','']
]

function faceArt(accent,label) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const amber = label === 'Ai'
  const base = ctx.createLinearGradient(0,0,380,512)
  base.addColorStop(0,amber?'#381a18':'#092561')
  base.addColorStop(.34,amber?'#160b11':'#050d24')
  base.addColorStop(.78,amber?'#0e0712':'#020719')
  base.addColorStop(1,amber?'#361319':'#092556')
  ctx.fillStyle = base
  ctx.beginPath()
  ctx.roundRect(0,0,512,512,64)
  ctx.fill()
  ctx.clip()
  ctx.shadowBlur = 26
  ctx.shadowColor = ctx.strokeStyle = accent
  ctx.lineWidth = 12
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffffffbc'
  ctx.stroke()
  ctx.shadowBlur = 18
  if (label) {
    ctx.font = 'bold 320px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = amber?'#ff921f':'#087eff'
    ctx.fillText(label,256,368,322)
  } else {
    const colors = ['#f32442','#ff8274','#8144ff','#0ba1ff','#00c9a4']
    colors.forEach((color,i)=>{
      ctx.fillStyle = ctx.shadowColor = color
      ctx.shadowBlur = 9
      ctx.beginPath()
      const corners = [[52,0,0,52],[0,52,52,0],[52,0,0,52],52,[52,0,52,52]]
      ctx.roundRect(152+i%2*104,100+Math.floor(i/2)*104,104,104,corners[i])
      ctx.fill()
    })
  }
  return canvas
}

function layer(parent,canvas,width,height,y,z,glow=false) {
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const plane = new T.Mesh(new T.PlaneGeometry(width,height),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,
      blending:glow?T.AdditiveBlending:T.NormalBlending}))
  plane.position.set(0,y,z)
  parent.add(plane)
}

export function buildBlocks() {
  const root = new T.Group()
  for(const [id,x,y,w,h,pitch,yaw,accent,label] of blocks){
    const group = new T.Group()
    group.name = id
    group.position.set((x-583)/100,(482.5-y)/100,0)
    root.add(group)
    const body = new T.Group()
    body.rotation.set(pitch,yaw,0)
    group.add(body)
    const width=w/100, height=h/100, depth=width*.88
    const geometry = new RoundedBoxGeometry(width,height,depth,3,Math.min(width,height)*.133)
    const colors = []
    const normal = geometry.attributes.normal
    for(let i=0;i<normal.count;i++){
      const z = normal.getZ(i), up = normal.getY(i)
      const edge = Math.abs(z)>.15 || Math.abs(up)>.1 && Math.abs(up)<.99
      const power = edge ? .6+.65*Math.max(0,up) : up>.99?.11:.035
      const c = new T.Color(accent).multiplyScalar(power)
      colors.push(c.r,c.g,c.b)
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const cube = new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
    cube.position.z = -depth/2
    body.add(cube)
    const face = faceArt(accent,label)
    layer(body,face,width*.94,height*.93,0,.002)

    const halo = document.createElement('canvas')
    halo.width = halo.height = 256
    const light = halo.getContext('2d')
    light.shadowColor = light.fillStyle = accent
    light.shadowBlur = 19
    light.beginPath()
    light.roundRect(44,44,168,168,21)
    light.fill()
    layer(body,halo,width*1.5,height*1.5,0,-.04,true)

    const floor = document.createElement('canvas')
    floor.width = floor.height = 256
    const ctx = floor.getContext('2d')
    const fade = ctx.createLinearGradient(0,0,0,256)
    fade.addColorStop(0,'#000b')
    fade.addColorStop(1,'#0000')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,256,256)
    ctx.globalCompositeOperation = 'source-in'
    ctx.filter = 'blur(6px)'
    ctx.scale(1,-1)
    ctx.drawImage(face,25,-256,206,256)
    layer(group,floor,width*1.23,height*.7,-height*.85,-.18)
  }
  return root
}
