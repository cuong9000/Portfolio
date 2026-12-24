import * as T from 'three'
import { ball, box, cyl, group, shape, tau } from './island-kit.js'

const { sin, cos } = Math
const clay = '#b54d23'
const ivory = 'r#fff2d3'
const bark = 'r#79502f'

// A single, two-sided batch of bent blades, petals and folded citrus leaves.
// Shadowed roots and lighter tips keep the clumps readable at carousel scale.
function foliage(random) {
  const pos=[], colors=[], faces=[]
  function vertex(x,y,z,c,f) {
    pos.push(x,y,z)
    colors.push(c.r*f,c.g*f,c.b*f)
  }
  function leaf(x,y,z,a,length,rise,width,c) {
    const i=pos.length/3, dx=sin(a), dz=cos(a)
    const u=x+dx*length*.51, v=y+rise*.65+width*.68, w=z+dz*length*.51
    vertex(x,y,z,c,.28)
    vertex(u-dz*width,v,w+dx*width,c,.83)
    vertex(u,v+width*.39,w,c,1.06)
    vertex(u+dz*width,v,w-dx*width,c,.72)
    vertex(x+dx*length,y+rise,z+dz*length,c,1.12)
    faces.push(i,i+1,i+2, i,i+2,i+3, i+1,i+4,i+2, i+2,i+4,i+3)
  }
  function grass(x,z,c) {
    const i=pos.length/3, a=tau*random(), dx=sin(a), dz=cos(a)
    const w=.005+.009*random(), h=.026+random()**2*.076
    vertex(x-w*dz,0,z+w*dx,c,.45)
    vertex(x+w*dz,0,z-w*dx,c,.41)
    vertex(x+dx*h*.51,h,z+dz*h*.51,c,1.14)
    faces.push(i,i+1,i+2)
  }
  function mount(parent) {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,roughness:.8
    }))
    mesh.name='Garden foliage'
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
  }
  return {leaf,grass,mount}
}

function branch(p,pts,r,color=bark) {
  const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
  shape(p,new T.TubeGeometry(path,6,r,7,false),color)
}

function citrus(parent,plants,random,side) {
  const x=side*1.89, z=side<0 ? -.01 : -.22
  const tree=group(parent,x,0,z)
  const lean=.055*side
  branch(tree,[[0,0,0],[lean,.42,.04],[-lean,.75,0],[.04,1.23,-.02]],.093)
  for(let i=0;i<5;i++) {
    const a=i*tau/5
    branch(tree,[[0,.41,0],[.09*sin(a),.13,.09*cos(a)],[.265*sin(a),0,.265*cos(a)]],.043)
  }
  const clusters=[
    [-.47,1.38,.04],[-.18,1.64,-.18],[.32,1.56,-.24],[.51,1.32,.04],
    [0,1.43,.37],[.26,1.74,.17],[-.29,1.64,.21],[.05,1.88,-.02]
  ]
  for(const [u,y,v] of clusters) {
    const h=y+(side<0?.055:0)
    const r=.29+random()*.069
    branch(tree,[[-lean,.7,0],[u*.76,.93,v*.64],[u,h,v]],.041)
    ball(tree,'r#234610',u,h,v,r*.71,r*.64,r*.68,false,8)
    for(let i=0;i<150;i++) {
      // Distribute leaf clusters over a shell, opening gaps for the branch tips.
      const a=i*2.39996, t=i/75-1, radial=Math.sqrt(1-t*t)
      const s=r*(.56+.39*random()), len=.106+.108*random()
      const col=new T.Color().setHSL(.199+.083*random(),.77,.21+.18*random()+t*.085,T.SRGBColorSpace)
      const angle=a+random()-.5
      const reach=Math.min(len*radial+.026,(.875-Math.abs(u+sin(a)*radial*s))/Math.abs(sin(angle)))
      plants.leaf(x+u+sin(a)*radial*s,h+t*s*.8,z+v+cos(a)*radial*s,
        angle,reach,.095*t-.137*random(),len*.335,col)
    }
  }
  for(const [u,y,v] of [[-.59,1.37,.38],[-.42,1.67,.56],[-.19,1.29,.63],
    [.12,1.51,.75],[.53,1.4,.36],[.36,1.77,.52],[.21,1.16,.53]]) {
    const r=.068+random()*.026
    ball(tree,'#ff8306',u,y,v,r,r*.98,r,false,11)
    cyl(tree,'r#57832b',u,y+r,v,.012,.047,.021,6)
    plants.leaf(x+u,y+r,z+v,random()*tau,.087,.018,.03,new T.Color(0x668e26))
  }
}

function picketFence(parent,side) {
  const radius=2.17
  for(let i=0;i<24;i++) {
    const a=side*(.69+i*.089)
    const plank=group(parent,radius*sin(a),0,radius*cos(a))
    plank.rotation.y=a
    const h=i%8===0?.475:.409
    const profile=new T.Shape()
    profile.moveTo(-.068,0)
    profile.lineTo(-.068,h)
    profile.lineTo(0,h+.071)
    profile.lineTo(.068,h)
    profile.lineTo(.068,0)
    profile.closePath()
    shape(plank,new T.ExtrudeGeometry(profile,{depth:.055,bevelEnabled:false}),ivory,0,0,-.028)
    for(const y of [.106,.306]) {
      box(plank,'r#ead9bb',0,y,-.044,.2,.057,.032)
      cyl(plank,'m#988876',0,y,.028,.009,.006,.009,6).rotation.x=Math.PI/2
    }
  }
}

function mailbox(parent) {
  const post=group(parent,-1.29,0,1.38)
  post.rotation.y=.43
  box(post,bark,0,.23,0,.088,.46,.092)
  box(post,'#a76837',0,.38,0,.32,.055,.39)
  box(post,'#9b2515',0,.424,0,.316,.038,.44)
  const profile=new T.Shape()
  profile.moveTo(-.15,0)
  profile.lineTo(-.15,.155)
  profile.absarc(0,.155,.15,Math.PI,0,true)
  profile.lineTo(.15,0)
  profile.closePath()
  shape(post,new T.ExtrudeGeometry(profile,{depth:.415,curveSegments:9,bevelSize:.009,
    bevelThickness:.008,bevelSegments:1}),'#db2917',0,.44,-.215)
  box(post,'#5a2017',0,.59,.214,.241,.06,.011)
  box(post,'r#161419',0,.585,.222,.216,.036,.012)
  box(post,'m#ffba57',0,.627,.225,.245,.013,.021)
  box(post,'m#f2b46e',-.165,.632,.014,.022,.227,.026)
  box(post,'#dd3014',-.165,.721,-.025,.024,.071,.101)
}

function flowerBed(plants,random,x,y,z,size,hue) {
  for(let i=0;i<25;i++) {
    const green=new T.Color().setHSL(.227+.116*random(),.66,.23+.1*random(),T.SRGBColorSpace)
    plants.leaf(x,y,z,i*2.4,size*(.44+random()*.7),size*(.26+random()*.72),size*.24,green)
  }
  const petal=new T.Color(hue)
  for(let j=0;j<7;j++) {
    const a=j*2.4,d=j===0?0:size*.56
    const cx=x+sin(a)*d, cy=y+size*(1.09+random()*.22)-d*.53, cz=z+cos(a)*d
    const w=size*(.27+.1*random())
    for(let i=0;i<6;i++){
      const t=i*tau/6+j
      plants.leaf(cx,cy,cz,t,w,w*(.31-.65*cos(t)),w*.39,petal)
    }
    for(let i=0;i<3;i++) plants.leaf(cx,cy+.01,cz,i*2.1,w*.26,.008,.011,new T.Color(0xffb426))
  }
}

function caterpillar(parent) {
  const p=group(parent,-.67,.156,1.82)
  p.rotation.y=-.11
  ball(p,'r#82796a',-.045,-.1,.03,.305,.146,.222,false,9)
  ball(p,'r#b4a493',-.293,-.123,.13,.159,.104,.124,false,8)
  for(let i=0;i<4;i++) {
    const x=.034-.068*i,y=.124+.027*sin(i*1.9)
    ball(p,i%2?'#a0cc22':'#6fb911',x,y,-.023*i,.084,.084,.082,false,10)
    ball(p,'#42691e',x-.02,.071,.036-.024*i,.039,.029,.034,false,7)
  }
  ball(p,'#9cd919',.076,.234,0,.134,.129,.129,false,14)
  for(const s of [-1,1]) {
    const x=.085+s*.055
    ball(p,'#fffbe4',x,.277,.105,.049,.063,.033,false,10)
    ball(p,'g#191929',x+.012,.277,.133,.026,.039,.016,false,9)
    ball(p,'+#ffffff',x+.016,.292,.149,.008,.008,.008,false,6)
    branch(p,[[x,.321,.01],[x+s*.014,.38,0],[x+s*.05,.407,0]],.008,'#423313')
    ball(p,'#6d3c14',x+s*.05,.407,0,.018,.018,.018,false,7)
  }
  branch(p,[[.049,.205,.124],[.085,.189,.119],[.123,.205,.122]],.009,'#562312')
}

// Gently curving paired paving stones lead up to the door.
function pathCenter(z) { return .18*(z-.54)-.1*sin((z-.54)*2.45) }
export function garden(parent) {
  let seed=2875
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const plants=foliage(random)
  cyl(parent,'r#607c19',0,-.036,0,2.46,.08,2.46,96)
  for(let i=0;i<7200;i++) {
    const a=tau*random(),r=Math.sqrt(random())*2.45
    const x=sin(a)*r,z=cos(a)*r
    if(Math.abs(x)<1.3 && z<.28 && z>-1.5) continue
    if(z>.26 && Math.abs(x-pathCenter(z))<.335) continue
    const green=new T.Color().setHSL(.186+random()*.066,.76,.235+.2*random(),T.SRGBColorSpace)
    plants.grass(x,z,green)
  }
  for(let i=0;i<7;i++) {
    const z=.653+i*.268, x=pathCenter(z), split=.08*(random()-.5)
    for(const side of [-1,1]) {
      const tile=cyl(parent,i%3===0?'r#e3bf94':'r#efdbb9',x+side*.162+split,.018,z,.15,.041,.163,8)
      tile.scale.x=1.18
      tile.scale.z=.89
      tile.rotation.y=random()
    }
  }
  for(const side of [-1,1]) {
    citrus(parent,plants,random,side)
    picketFence(parent,side)
    const x=side*.545
    cyl(parent,clay,x,.123,.52,.136,.246,.092,20)
    cyl(parent,'#da6b32',x,.235,.52,.153,.05,.147,20)
    cyl(parent,'r#372511',x,.261,.52,.132,.009,.132,20)
    flowerBed(plants,random,x,.255,.52,.177,side===1?0xff638e:0xfff6dc)
    for(let i=0;i<16;i++) {
      const a=side*(.46+.124*i+.056*random()), radius=2.23+.1*random()
      flowerBed(plants,random,sin(a)*radius,0,cos(a)*radius,.132+.13*random(),
        [0xfffaf4,0xff657e,0xffa429,0xff6cab][Math.floor(random()*4)])
    }
    for(let i=0;i<6;i++) flowerBed(plants,random,side*(.8+.12*i),0,.4+.1*random(),.167,0xffb641)
  }
  mailbox(parent)
  caterpillar(parent)
  plants.mount(parent)
}
