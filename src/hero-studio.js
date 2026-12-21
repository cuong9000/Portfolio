import * as T from 'three'

// Use only unobstructed UI strips. The central artboard is a new vector study.
function workspaceMap(image) {
  const canvas = document.createElement('canvas')
  canvas.width = 1400
  canvas.height = 940
  const c = canvas.getContext('2d')
  c.scale(2,2)
  c.fillStyle = '#020918'
  c.fillRect(0,0,700,470)
  c.strokeStyle = '#25519b'
  c.strokeRect(1,1,698,468)
  c.fillStyle = '#122443'
  c.fillRect(7,7,686,456)
  c.drawImage(image,281,141,400,19,12,11,510,22)
  c.drawImage(image,264,175,17,364,10,46,21,405)
  c.drawImage(image,825,121,105,71,572,49,117,81)
  c.drawImage(image,824,353,108,191,572,240,117,211)
  for (let i=0;i<40;i++) {
    c.fillStyle = 'hsl(' + (190 + i%8*6) + ',78%,' + (18+Math.floor(i/8)*12) + '%)'
    c.fillRect(576+i%8*14,146+Math.floor(i/8)*15,12,13)
  }
  const light = c.createRadialGradient(300,198,5,296,245,290)
  light.addColorStop(0,'#2269c2')
  light.addColorStop(1,'#020e24')
  c.fillStyle = light
  c.fillRect(35,40,531,411)
  c.fillStyle = '#488ce828'
  for (let i=55;i<560;i+=20) c.fillRect(i,40,.5,411)
  for (let i=60;i<450;i+=20) c.fillRect(35,i,531,.5)
  c.fillStyle = '#78b7ff50'
  c.fillRect(145,105,306,272)
  c.strokeStyle = '#90dfff'
  c.strokeRect(145,105,306,272)
  c.strokeStyle = '#389aff'
  for (let i=0;i<8;i++) {
    c.beginPath()
    c.moveTo(52,363-i*6)
    c.bezierCurveTo(215,367-i*21,357,63+i*16,546,109+i*3)
    c.stroke()
  }
  for (const [x,y] of [[145,105],[451,105],[145,377],[451,377],[52,363],[546,109]]) {
    c.fillStyle = '#d1f5ff'
    c.fillRect(x-3,y-3,6,6)
    c.strokeRect(x-3,y-3,6,6)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function buildStudio(texture) {
  const studio = new T.Group()
  studio.name = 'creative-workspace'
  const screen = new T.PlaneGeometry(6.94,4.65,40,1)
  const pos = screen.attributes.position
  for (let i=0;i<pos.count;i++) {
    const u = pos.getX(i)/3.47
    const v = pos.getY(i)/4.65+.5
    pos.setZ(i,.64*u*u)
    pos.setY(i,pos.getY(i)+.34*u*v+(.18+.29*v)*u*u)
  }
  const display = new T.Mesh(screen,new T.MeshBasicMaterial({map:workspaceMap(texture.image)}))
  display.position.set(.16,1.23,-4)
  studio.add(display)

  // Individual UV windows retain the perspective already present in the source.
  const panels = new T.Group()
  panels.name = 'floatingPanelsGroup'
  studio.add(panels)
  function panel(name,x,y,w,h,z) {
    const plane = new T.PlaneGeometry(w/100,h/100)
    const uv = plane.attributes.uv
    for (let i=0;i<uv.count;i++) {
      uv.setXY(i,(x+uv.getX(i)*w)/1166,1-(y+(1-uv.getY(i))*h)/965)
    }
    const mesh = new T.Mesh(plane,new T.MeshBasicMaterial({
      map:texture,transparent:true,opacity:.92,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,
      blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
    }))
    mesh.name = name
    mesh.position.set((x+w/2-583)/100,(482.5-y-h/2)/100,z)
    panels.add(mesh)
  }
  panel('leftTools',29,98,174,111,-2)
  panel('leftLayers',29,223,188,181,-1)
  panel('leftProjects',14,425,190,199,-2.3)
  panel('leftProperties',29,636,141,141,-1.6)
  panel('rightColors',962,65,198,183,-1.6)
  panel('rightLayers',951,254,202,323,-2.3)
  panel('rightProperties',969,589,189,227,-1)
  return studio
}
