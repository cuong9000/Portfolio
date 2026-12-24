import * as T from 'three'
import { ball, box, cyl, glow, group, shape, tau } from './island-kit.js'

const gold='m#ffc05e', bronze='m#bc743e', steel='m#b7d5ed', iron='m#324361'
const midnight='r#15203c', visor='g#101626', fire='+#fff292', ice='+#62eaff'

function ring(p,c,r,y,thickness,segments=32) {
  const mesh=shape(p,new T.TorusGeometry(r,thickness,5,segments),c,0,y,0)
  mesh.rotation.x=Math.PI/2
  return mesh
}

function gem(p,c,x,y,z,r,h) {
  const mesh=shape(p,new T.OctahedronGeometry(1),c,x,y,z)
  mesh.scale.set(r,h,r)
  return mesh
}

function oval(p,c,x,y,z,w,h,d) {
  return ball(p,c,x,y,z,w,h,d,false,10)
}

// Slate pavers trimmed to the circular deck, with rivets and a recessed border.
function board(parent) {
  const base=group(parent)
  base.rotation.y=Math.PI/4
  cyl(base,midnight,0,.009,0,2.49,.018,2.49,80)
  ring(base,bronze,2.46,.018,.018,80)
  const pitch=.43
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++) {
    const x=i*pitch,z=j*pitch
    if(Math.hypot(x,z)>2.44) continue
    const tint=['#283957','#253854','#304866','#294365'][Math.abs(i*3+j*5+i*j)%4]
    const slab=new T.BoxGeometry(.418,.035,.418)
    const a=slab.attributes.position
    for(let k=0;k<a.count;k++) {
      const u=x+a.getX(k), v=z+a.getZ(k)
      const f=Math.min(1,2.42/Math.hypot(u,v))
      a.setXYZ(k,f*u,a.getY(k),f*v)
    }
    shape(base,slab,tint,0,.018,0)
    if(Math.hypot(x+pitch/2,z+pitch/2)<2.4)
      cyl(base,bronze,x+pitch/2,.035,z+pitch/2,.023,.012,.03,4)
  }
}

function beacon(p) {
  const beacon=group(p,0,.038,0)
  for(const [c,y,r,b,h] of [
    [iron,.06,.58,.64,.12],[gold,.14,.59,.59,.044],[ice,.18,.55,.57,.042],
    ['g#167bb3',.25,.48,.56,.1],[steel,.318,.45,.49,.045],
    [iron,.47,.27,.425,.29],[gold,.63,.305,.315,.06],
    ['g#176fc3',.76,.25,.258,.22],[gold,.9,.34,.23,.08],
    [bronze,.976,.265,.337,.075],[fire,1.032,.235,.26,.038]
  ]) cyl(beacon,c,0,y,0,r,h,b,16)
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8
    const fin=group(beacon)
    fin.rotation.y=a
    box(fin,gold,0,.46,.353,.049,.352,.057).rotation.x=-.51
    box(fin,ice,0,.452,.391,.021,.24,.016).rotation.x=-.51
    cyl(fin,gold,0,.745,.253,.025,.31,.034,6)
    gem(fin,gold,0,.269,.549,.072,.124)
    gem(fin,fire,0,.27,.599,.025,.049)
  }
  ring(beacon,ice,.45,.346,.017)
  ring(beacon,fire,.325,.952,.018)
  const orb=group(beacon,0,1.376,0)
  gem(orb,'g#ffb120',0,0,0,.285,.321)
  gem(orb,fire,0,0,0,.205,.363).rotation.y=Math.PI/4
  for(const tilt of [-.67,.67]){
    const band=ring(orb,gold,.378,0,.018,40)
    band.rotation.set(tilt,.4,0)
  }
  glow(orb,0,.03,.2,0xff9700,1.48)
  glow(orb,0,.08,.31,0xffe67c,.69)
}

// Each circular rune has a solid bright line plus a softer falloff baked as
// concentric bands, avoiding a separate sprite and transparent pass per hero.
function rune(p,light) {
  const pigment=new T.Color(light.slice(1))
  cyl(p,iron,0,.038,0,.423,.07,.447,32)
  cyl(p,light,0,.079,0,.393,.035,.411,32)
  cyl(p,'m#546b87',0,.104,0,.35,.024,.38,32)
  cyl(p,pigment.clone().multiplyScalar(.21),0,.119,0,.315,.012,.345,32)
  ring(p,light,.32,.127,.013)
  const halo=new T.RingGeometry(.39,.52,32,4)
  const m=shape(p,halo,light,0,.002,0)
  m.rotation.x=-Math.PI/2
  const colors=halo.attributes.color
  const floor=new T.Color('#253957')
  for(let i=0;i<colors.count;i++){
    const fade=Math.floor(i/33)/4
    const tint=floor.clone().lerp(pigment,.56*(1-fade)**2)
    colors.setXYZ(i,tint.r,tint.g,tint.b)
  }
}

function helm(p,armor,light,style) {
  oval(p,armor,0,.706,0,.213,.212,.188)
  oval(p,visor,0,.682,.069,.196,.135,.157)
  for(const s of [-1,1]) {
    box(p,light,.068*s,.693,.212,.078,.025,.014).rotation.z=s*.22
    box(p,armor,.166*s,.635,.115,.067,.164,.113).rotation.z=.14*s
    oval(p,gold,.2*s,.709,.031,.033,.068,.068)
    if(style==='horns'){
      cyl(p,gold,s*.237,.836,.017,.016,.334,.067,7).rotation.z=-.49*s
    }else if(style==='wings'){
      for(let k=0;k<3;k++)gem(p,k===1?gold:steel,s*(.192+k*.035),.816-k*.043,0,.055,.157).rotation.z=-s*(.5+k*.22)
    }else if(style==='crown'){
      gem(p,gold,s*.134,.884,.087,.049,.126)
    }
  }
  if(style==='mage'){
    cyl(p,gold,0,.789,0,.261,.032,.273,12)
    cyl(p,armor,0,.902,0,.072,.224,.217,12)
    cyl(p,armor,.045,1.046,0,.009,.179,.084,8).rotation.z=-.92
  }else if(style==='crest'){
    for(let i=0;i<6;i++){
      const a=i*.42
      gem(p,i%2?light:armor,0,.742+.235*Math.cos(a),-.216*Math.sin(a),.071,.117).rotation.x=-a
    }
  }else{
    box(p,gold,0,.802,.15,.039,.202,.052).rotation.x=-.47
  }
  gem(p,style==='crown'?gold:light,0,.803,.186,.045,.066)
}

function weapon(p,light,kind) {
  const grip=group(p,-.302,.366,.166)
  grip.rotation.z=kind==='staff' ? .075 : .225
  cyl(grip,bronze,0,0,0,.025,.42,.026,8)
  if(kind==='sword'){
    box(grip,gold,0,.113,0,.215,.047,.051)
    gem(grip,steel,0,.34,0,.074,.334)
    gem(grip,light,0,.349,.037,.024,.158)
  }else if(kind==='staff'){
    cyl(grip,gold,0,.306,0,.019,.477,.023,6)
    ring(grip,gold,.104,.551,.018,16).rotation.x=0
    gem(grip,light,0,.551,0,.068,.161)
  }else if(kind==='hammer'){
    cyl(grip,bronze,0,.24,0,.031,.33,.028,8)
    box(grip,iron,0,.426,0,.268,.154,.128)
    for(const s of [-1,1]) box(grip,gold,s*.119,.426,0,.043,.177,.16)
    gem(grip,light,0,.426,.067,.061,.067)
  }else{
    cyl(grip,gold,0,.321,0,.021,.678,.028,8)
    gem(grip,steel,0,.71,0,.072,.193)
    gem(grip,light,0,.687,.04,.032,.081)
  }
}

function sentinel(parent,armor,light,style,kind,scale) {
  const p=group(parent,0,.126,0)
  p.scale.setScalar(scale)
  cyl(p,armor,0,.341,-.097,.126,.366,.232,10).scale.z=.55
  cyl(p,iron,0,.304,0,.16,.235,.121,10)
  cyl(p,gold,0,.289,0,.157,.046,.161,10)
  oval(p,armor,0,.447,0,.19,.185,.143)
  gem(p,gold,0,.445,.126,.076,.095)
  gem(p,light,0,.444,.169,.042,.055)
  for(const s of [-1,1]){
    const lateral=s*.111
    const stance=s*.052
    oval(p,'r#0d1532',lateral,.002,.032+stance,.119,.009,.143)
    cyl(p,iron,lateral,.148,stance,.066,.188,.07,8)
    oval(p,midnight,lateral,.063,.037+stance,.095,.075,.132)
    oval(p,armor,lateral,.172,stance+.051,.071,.062,.051)
    oval(p,iron,s*.215,.388,.056,.074,.151,.071).rotation.z=.43*s
    oval(p,gold,s*.205,.478,0,.113,.081,.128)
    oval(p,armor,s*.2,.507,0,.119,.092,.13)
    oval(p,iron,s*.264,.349,.157,.081,.082,.081)
  }
  if(kind==='sword'||kind==='spear'){
    const guard=group(p,.273,.348,.239)
    guard.rotation.set(Math.PI/2,.12,-.24)
    cyl(guard,gold,0,0,0,.167,.058,.153,8)
    cyl(guard,armor,0,.04,0,.134,.036,.141,8)
    gem(guard,light,0,.07,0,.063,.041)
  }
  helm(p,armor,light,style)
  weapon(p,light,kind)
}

export function arena(parent) {
  board(parent)
  beacon(parent)
  const party=[
    ['g#048e87','+#39ffd2','wings','spear',.93],
    ['g#2257ba','+#3acbff','mage','staff',.9],
    ['g#c23427','+#ff664b','horns','hammer',1.03],
    ['g#018266','+#42ffc4','crown','staff',.98],
    ['g#663c9e','+#ce84ff','wings','sword',1.04],
    ['g#205da8','+#49ceff','crest','spear',.95],
    ['g#bd6f19','+#ffda56','horns','hammer',1.01],
    ['g#6c37af','+#f280ff','crest','sword',.95]
  ]
  party.forEach(([armor,light,style,kind,scale],i)=>{
    const angle=tau*(i+.5)/party.length-.1
    const hero=group(parent,Math.sin(angle)*1.83,.038,Math.cos(angle)*1.83)
    hero.rotation.y=-.32*Math.sin(angle)-.1
    rune(hero,light)
    sentinel(hero,armor,light,style,kind,scale)
  })
}
