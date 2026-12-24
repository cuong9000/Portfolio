import * as T from 'three'

const tau = Math.PI * 2
const clock = {value:0}
export function animateFalls(seconds) { clock.value = seconds }

// Each island has a stable seed independent of the prop and particle layout.
function randomStream(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647
}

// Small tiled height map shared by the crags, boulders and hanging outcrops.
function shale() {
  const random = randomStream(601)
  const size = 128
  const height = new Float32Array(size * size)
  for (const n of [8, 16, 32, 64, 128]) {
    const field = Float32Array.from({length:n*n}, random)
    const sample = (i,j) => field[(j%n)*n + i%n]
    for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
      const u=x*n/size, v=y*n/size, i=Math.floor(u), j=Math.floor(v)
      const a=T.MathUtils.lerp(sample(i,j),sample(i+1,j),u-i)
      const b=T.MathUtils.lerp(sample(i,j+1),sample(i+1,j+1),u-i)
      height[y*size+x] += T.MathUtils.lerp(a,b,v-j) * (8/n)**.35
    }
  }
  const pixels = new Uint8Array(size*size*4)
  height.forEach((h,i) => {
    const level = Math.min(255,55+93*h)
    pixels.set([level,level,level,255],4*i)
  })
  const tex = new T.DataTexture(pixels,size,size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
const grain = shale()
const cliff = new T.MeshStandardMaterial({
  vertexColors:true, map:grain, bumpMap:grain, bumpScale:.014, roughness:.92
})
const leaves = new T.MeshStandardMaterial({
  vertexColors:true, roughness:.91, side:T.DoubleSide
})

// Build one indexed batch per surface type, including all the tiny plants.
class Surface {
  points = []
  tints = []
  uv = []
  faces = []
  vertex(x,y,z,color) {
    this.tints.push(color.r,color.g,color.b)
    this.uv.push(x*.85+z*.53,y*2.2+x*.18+z*.04)
    this.points.push(x,y,z)
    return this.points.length/3-1
  }
  ring(count,previous,point) {
    const start = this.points.length/3
    for (let i=0; i<count; i++) {
      point(i,i*tau/count)
      if (previous == null) continue
      const j=(i+1)%count
      this.faces.push(previous+i,start+i,start+j, previous+i,start+j,previous+j)
    }
    return start
  }
  mount(parent,material,name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.tints,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g,material)
    mesh.receiveShadow=true
    mesh.castShadow=material===leaves
    mesh.name = name
    parent.add(mesh)
  }
}

function boulder(surface,random,x,y,z,r,h,moss) {
  let last
  const lean=(random()-.5)*.6, shift=random()*tau
  const stone=new T.Color(0x667282).multiplyScalar(.52+random()*.7)
  const cap=moss ? new T.Color(0x71a64a).multiplyScalar(.55+random()*.85) : stone
  for (const [elevation,width,tint] of [[1,.02,cap],[.88,.72,cap],[.68,1,stone],[.26,.84,stone],[0,.05,stone]]) {
    last=surface.ring(7,last,(i,a)=>{
      const t=a+shift, d=r*width*(.72+random()*.43)
      const c=tint.clone().multiplyScalar((.42+.58*elevation)*(.7+.5*random()))
      surface.vertex(x+d*Math.sin(t)+lean*r*(1-elevation),y+h*(elevation+.06*random()),z+d*Math.cos(t),c)
    })
  }
}

export function rock(parent,radius) {
  const random=randomStream(Math.floor(radius*100000)+1)
  const outcrop=new Surface()
  boulder(outcrop,random,0,-radius,0,radius,1.74*radius,true)
  boulder(outcrop,random,radius*.48,-radius*1.32,0,radius*.45,1.65*radius,false)
  outcrop.mount(parent,cliff,'Floating outcrop')
}

function escarpment(surface,random) {
  const count=108
  const fractures=Array.from({length:count},()=>random()-.5)
  const layers=[
    [.04,.02,0x4e7032],[2.86,.02,0x7eac44],[3.04,-.04,0x467441],
    [3.04,-.19,0x2b4745],[2.93,-.25,0x33353e],[3,-.36,0x858285],
    [2.89,-.63,0x616878],[2.69,-.85,0x414958],[2.72,-.98,0x68717d],
    [2.33,-1.31,0x49536a],[1.89,-1.55,0x616f83],[1.64,-1.87,0x383f56],
    [1.32,-2.02,0x58667d],[.98,-2.37,0x434d62],[.54,-2.55,0x535564],[.12,-2.76,0x343e4e]
  ]
  let last
  for(const [radius,y,color] of layers) {
    const base=new T.Color(color)
    const depth=Math.min(1,Math.abs(y))
    last=surface.ring(count,last,(i,a)=>{
      const fissure=fractures[i]+fractures[(i+1)%count]*.5
      const d=radius*(1+(.019+.082*depth)*Math.sin(a*7+y)+(.04+.16*depth)*fissure+.06*depth*(random()-.5))
      const top=y+depth*(.17*Math.cos(a*3)+.12*random()+.05*Math.sin(a*13))
      const tint=base.clone().multiplyScalar((.9+.65*fissure)*(.66+.63*random()))
      surface.vertex(d*Math.sin(a)+.3*depth,top,d*Math.cos(a),tint)
    })
  }
  const base=surface.vertex(.3,-2.91,0,new T.Color(0x29333e))
  for(let i=0;i<count;i++) surface.faces.push(last+i,base,last+(i+1)%count)
}

// Paired faces form folded leaves; the dark roots give the ground contact depth.
function sprig(batch,x,y,z,a,length,lift,breadth,color) {
  const dx=Math.sin(a), dz=Math.cos(a)
  const base=color.clone().multiplyScalar(.28)
  const root=batch.vertex(x,y,z,base)
  const mx=x+dx*length*.45, my=y+lift*.6+breadth*.45, mz=z+dz*length*.45
  batch.vertex(mx-dz*breadth,my,mz+dx*breadth,color)
  batch.vertex(mx+dz*breadth,my,mz-dx*breadth,color)
  batch.vertex(x+dx*length,y+lift,z+dz*length,color)
  batch.faces.push(root,root+1,root+2,root+2,root+1,root+3)
}

function fir(batch,random,x,z,size) {
  const wood = new T.Color(0x69412c)
  const crown=batch.ring(5,null,(_,a)=>batch.vertex(x+.012*Math.sin(a),size*.91,z+.012*Math.cos(a),wood))
  batch.ring(5,crown,(_,a)=>batch.vertex(x+.036*Math.sin(a),0,z+.036*Math.cos(a),wood))
  const needles=new T.Color().setHSL(.35+.1*random(),.51,.25,T.SRGBColorSpace)
  for(let i=0;i<12;i++){
    const t=i/12, h=size*(.24+t*.8), r=size*(.21-.16*t)
    for(let j=0;j<9;j++){
      const a=j*tau/9+i*2.4, length=r*(.63+random()*.62)
      const y=h+r*random()*.36
      const tint=needles.clone().lerp(new T.Color(0x93bf65),.29*t*t).multiplyScalar(.5+random()*.96)
      sprig(batch,x,y,z,a,length,-r*.3,length*.36,tint)
      sprig(batch,x+.42*length*Math.sin(a),y-.12*r,z+.42*length*Math.cos(a),a+.13,length*.48,length*.19,length*.16,tint)
    }
  }
}

function meadow(batch,stone,random,right,streams) {
  for(let i=0;i<150;i++){
    const a=i*tau/150, dx=Math.sin(a), dz=Math.cos(a)
    if(streams.some(([angle,w])=>Math.abs(a-angle)<w*.185)) continue
    const r=2.78+.24*random(), x=dx*r,z=dz*r
    const h=.06+random()*.15
    boulder(stone,random,x,-h*2,z,.15+random()*.19,h*2.8,true)
    for(let j=0;j<10;j++) {
      const green=new T.Color(0x3e782b).lerp(new T.Color(0xc1ce64),random()*.85)
      sprig(batch,x,h*.43,z,tau*random(),.045+.17*random(),.07+.18*random(),.012+.028*random(),green)
    }
    if(random()<.22){
      const bloom=new T.Color(right ? 0xff9abe : 0xffb346)
      for(let j=0;j<6;j++) sprig(batch,x,h+.09,z,j*tau/6,.057,.03,.024,bloom)
    }
    if(dz>.0 && i%3===0){
      const strands=3+Math.floor(random()*9)
      for(let j=0;j<strands;j++){
        const color=new T.Color(0x699745).multiplyScalar(1-j*.056)
        sprig(batch,dx*3.08,-j*.065,dz*3.08,a+1.41*(j%2?1:-1),.085,-.12,.048,color)
      }
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const a=side*(1.08+.087*i)
      const r=2.72+.21*random()
      const h=(.43+random()*.97)*(.48+Math.min(i*.14,.59))
      fir(batch,random,Math.sin(a)*r,Math.cos(a)*r,h)
    }
  }
}

const fallMaterial=new T.ShaderMaterial({
  uniforms:{time:clock}, transparent:true, depthWrite:false, side:T.DoubleSide,
  vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform float time;
    varying vec2 vUv;
    float hash(vec2 p) {
      vec3 a = fract(p.xyx * vec3(.1031,.11369,.13787));
      a += dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main() {
      float t=1.-vUv.y;
      float phase=t-time*.76;
      float x=vUv.x+.027*noise(vec2(vUv.x*5.,phase*9.));
      float coarse=noise(vec2(x*14.,phase*6.));
      float spray=noise(vec2(x*39.,phase*32.));
      float ribbon=noise(vec2(x*53.,phase*4.));
      float mist=smoothstep(.42,1.,t);
      float core=1.-smoothstep(.18,.37+mist*.14,abs(x-.5)+.08*(.5-spray));
      float light=coarse*.36+spray*.28+ribbon*.36;
      vec3 color=mix(vec3(.07,.33,.48),vec3(.83,.96,1.),smoothstep(.2,.72,light+.16*t));
      color += .2*exp(-144.*(t-.14)*(t-.14));
      float alpha=core*smoothstep(0.,.055,t)*(1.-mist)*(.36+.61*light);
      gl_FragColor=vec4(color,alpha);
      #include <colorspace_fragment>
    }`
})

function cascade(parent,angle,width,height) {
  const path=new T.PlaneGeometry(width,height,16,24)
  const {position,uv}=path.attributes
  for(let i=0;i<position.count;i++) {
    const t=1-uv.getY(i), x=uv.getX(i)-.5
    const radius=2.61+.84*(1-Math.exp(-8*t))+.034*Math.sin(x*27)
    position.setXYZ(i,width*x*(1+.75*t*t),.084-height*t*t,radius)
  }
  const water=new T.Mesh(path,fallMaterial)
  water.name='Waterfall'
  water.rotation.y=angle
  parent.add(water)
}

export function landscape(parent,right) {
  const random=randomStream(right ? 7365 : 2931)
  const streams=right ? [[5.54,.54,3.36],[.53,.86,4.1]] : [[5.69,.88,4.01],[.81,.5,3.21]]
  const stone=new Surface(), plants=new Surface()
  escarpment(stone,random)
  for(let i=0;i<54;i++){
    const a=i*tau/54, r=2.47+random()*.27
    const h=.42+random()*.94
    boulder(stone,random,r*Math.sin(a),-h-.14,r*Math.cos(a),.22+random()*.26,h,i%3===0)
  }
  meadow(plants,stone,random,right,streams)
  // Vary the exposed underside so the cliff ends in fractured rock, not a cone.
  for(let i=0;i<48;i++) {
    const a=i*2.4, depth=.7+random()*1.78, r=3.1-depth*.97
    const h=.44+random()*.81
    boulder(stone,random,.24+r*Math.sin(a),-depth-h*.5,r*Math.cos(a),.22+random()*.34,h,false)
  }
  stone.mount(parent,cliff,'Moss and weathered basalt')
  plants.mount(parent,leaves,'Alpine meadow')
  for(const stream of streams) cascade(parent,...stream)
}
