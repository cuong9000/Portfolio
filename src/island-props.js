import * as T from 'three'
import {group, shape, box, ball, cyl, hoop, screen, glow, shadow, bake, tau} from './island-kit.js'

const porcelain='g#e7eef7', enamel='g#2059af', ink='g#061429'
const alloy='m#a8b7cb', carbon='m#354159', rubber='r#101725'
const cyan='+#77edff', violet='+#cf94ff'

function dial(p,color,x,y,z,r,depth,n=24) {
  const dial=cyl(p,color,x,y,z,r,depth,r,n)
  dial.rotation.x=Math.PI/2
  return dial
}

function tube(p,color,points,r,segments=16) {
  const line=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  return shape(p,new T.TubeGeometry(line,segments,r,6,false),color)
}

function guide(root) {
  const bot=group(root,-1.66,.626,.99)
  bot.name='Studio guide'
  bot.rotation.y=.3
  shadow(bot,0,.007,0,1.75,1.1)
  for(const s of [-1,1]) {
    const foot=group(bot,.214*s,0,.06)
    foot.rotation.y=.16*s
    box(foot,rubber,0,.061,.035,.38,.117,.58,.056)
    box(foot,alloy,0,.119,.035,.382,.067,.568,.032)
    ball(foot,porcelain,0,.164,.038,.201,.144,.288)
    cyl(foot,carbon,0,.32,-.07,.111,.24,.131,16)
    cyl(foot,enamel,0,.307,-.07,.145,.08,.14,16)
    box(foot,cyan,0,.12,.324,.106,.018,.006)
  }
  ball(bot,porcelain,0,.665,0,.398,.454,.335)
  cyl(bot,carbon,0,.992,0,.29,.23,.273,24)
  hoop(bot,alloy,0,.889,0,.318,.038)
  dial(bot,alloy,0,.695,.312,.162,.056)
  dial(bot,ink,0,.695,.341,.136,.043)
  dial(bot,cyan,0,.695,.367,.09,.013)
  dial(bot,enamel,0,.695,.378,.053,.015)
  for(let i=-1;i<=1;i++) dial(bot,carbon,.056*i,.507,.313,.013,.012,8)

  // A curved smoked visor is seated in a polished gasket, tilted up to the camera.
  const head=group(bot,0,1.422,0)
  head.rotation.set(-.13,0,.085)
  box(head,porcelain,0,0,0,1.23,1,.955,.431)
  box(head,alloy,0,-.014,.235,1.143,.835,.61,.29)
  box(head,enamel,0,-.014,.252,1.116,.805,.608,.29)
  box(head,ink,0,-.014,.289,1.087,.78,.602,.29)
  for(const s of [-1,1]){
    const ear=group(head,s*.584,.019,-.051)
    ear.rotation.y=s*Math.PI/2
    dial(ear,carbon,0,0,0,.217,.109)
    dial(ear,alloy,0,0,.068,.202,.063)
    dial(ear,enamel,0,0,.109,.175,.044)
    dial(ear,cyan,0,0,.136,.111,.015)
    dial(ear,ink,0,0,.149,.081,.015)
    ball(head,cyan,.207*s,.023,.594,.049,.113,.018,false,14)
    glow(head,.207*s,.024,.603,0x209cff,.24)
    for(let k=0;k<3;k++) {
      box(head,'+#2286dd',s*(.256+k*.034),-.115,.587-k*.003,.017,.044,.024).rotation.z=-.32
    }
  }
  tube(head,cyan,[[-.117,-.105,.6],[0,-.161,.6],[.117,-.105,.6]],.016,12)
  cyl(head,carbon,0,.504,0,.065,.079,.085,16)
  cyl(head,alloy,0,.639,0,.022,.21,.027,12)
  ball(head,cyan,0,.75,0,.072,.072,.072,false,12)
  glow(head,0,.75,0,0x00baff,.34)

  const rest=group(bot,.371,.836,0)
  rest.rotation.z=.36
  ball(rest,carbon,0,0,0,.135,.136,.13,false,12)
  ball(rest,porcelain,0,-.22,.047,.129,.24,.142)
  cyl(rest,enamel,0,-.38,.076,.113,.082,.11,16)
  ball(rest,porcelain,0,-.495,.084,.12,.126,.139,false,14)

  const arm=group(bot,-.378,.809,.055)
  arm.name='Wave pivot'
  ball(arm,carbon,0,0,0,.137,.137,.137,false,14)
  const forearm=group(arm)
  forearm.rotation.z=.833
  ball(forearm,porcelain,0,.306,0,.142,.285,.149)
  cyl(forearm,alloy,0,.485,0,.116,.048,.122,16)
  cyl(forearm,enamel,0,.555,0,.098,.092,.122,16)
  const palm=group(forearm,0,.602,0)
  palm.rotation.z=-.59
  box(palm,porcelain,0,.069,0,.271,.218,.17,.08)
  for(let i=-1;i<=1;i++){
    const finger=group(palm,i*.085,.148,0)
    finger.rotation.z=-.24*i
    cyl(finger,carbon,0,.032,0,.033,.072,.031,10)
    ball(finger,porcelain,0,.111-.022*Math.abs(i),0,.045,.096,.056,false,10)
  }
  ball(palm,porcelain,.132,.092,.059,.062,.107,.068,false,12).rotation.z=-.76
  bake(arm)
  return arm
}

function planter(p) {
  const pot=group(p,1.956,.621,.675)
  shadow(pot,0,.005,0,.91,.77)
  cyl(pot,alloy,0,.048,0,.178,.076,.15,24)
  cyl(pot,porcelain,0,.239,0,.232,.349,.168,32)
  cyl(pot,'#271c20',0,.413,0,.22,.011,.22,24)
  hoop(pot,porcelain,0,.42,0,.227,.016)
  // Two tiers of folded leaves. The middle vein bends up from the soil,
  // with the upper tip curling down and the lower surface shaded at its base.
  for(let i=0;i<13;i++) {
    const leaf=group(pot,0,.407,0)
    leaf.rotation.y=i*2.4
    const reach=.362-i*.022, height=.227+i*.031
    const v=[], idx=[]
    for(let j=0;j<=8;j++) {
      const t=j/8, w=.102*Math.sin(t*Math.PI)**.65+.001
      const x=reach*t*t, y=height*t+.092*Math.sin(t*Math.PI)
      v.push(x,y,-w,x,y-.038*Math.sin(t*Math.PI),0,x,y,w)
      if(j===8) break
      for(const k of [3*j,3*j+1]) idx.push(k,k+1,k+3,k+1,k+4,k+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const blade=shape(leaf,geo,['#478448','#68a347','#81b154'][i%3])
    const colors=blade.geometry.attributes.color
    for(let k=0;k<colors.count;k++) {
      const brightness=.36+.75*Math.floor(k/3)/8
      colors.setXYZ(k,colors.getX(k)*brightness,colors.getY(k)*brightness,colors.getZ(k)*brightness)
    }
    const underside=geo.clone()
    underside.setIndex(idx.slice().reverse())
    underside.computeVertexNormals()
    shape(leaf,underside,'#315a3d')
  }
}

function keyboard(rig) {
  const kb=group(rig,-.085,.083,1.195)
  kb.rotation.x=.088
  shadow(rig,-.085,.01,1.195,2.69,1.15)
  box(kb,alloy,0,0,0,2.004,.107,.739,.048)
  box(kb,rubber,0,.054,0,1.955,.033,.66,.016)
  for(let row=0;row<4;row++) for(let col=0;col<13;col++){
    const space=row===3 && col>=3 && col<=8
    if(space && col!==3) continue
    const x=space?-.072:(col-6)*.148,z=(row-1.5)*.159
    const cap=shape(kb,new T.CylinderGeometry(.078,.095,.061,4,1,false,Math.PI/4),
      col===0&&row===0?'#e68247':col===0||col===12?'#5276a0':'#cedce8',x,.094,z)
    cap.scale.x=space?6.49:1
    if(!space) box(kb,carbon,x-.013,.125,z-.011,.03,.002,.013)
  }
  const mouse=group(rig,1.269,0,1.217)
  mouse.rotation.y=-.161
  shadow(mouse,0,.008,0,.64,.83)
  ball(mouse,rubber,0,.066,0,.182,.058,.26)
  ball(mouse,porcelain,0,.119,0,.186,.122,.271)
  box(mouse,carbon,0,.233,-.066,.022,.018,.117)
  cyl(mouse,rubber,0,.234,-.082,.044,.032,.044,12).rotation.z=Math.PI/2
}

export function studio(p,map) {
  const rig=group(p,.35,.62,-.37)
  rig.name='Studio workstation'
  rig.rotation.y=-.14
  shadow(rig,0,.002,0,3.9,2.3)
  box(rig,rubber,0,.036,0,1.408,.062,.78,.031)
  box(rig,alloy,0,.089,0,1.412,.081,.78,.04)
  box(rig,'m#c9d6e4',0,.128,0,1.357,.02,.731)
  box(rig,alloy,0,.51,-.104,.427,.838,.17,.047).rotation.x=-.16
  box(rig,carbon,0,.476,-.004,.199,.284,.027,.013).rotation.x=-.16
  tube(rig,rubber,[[0,.74,-.175],[.011,.412,.039],[.238,.208,-.03],[.665,.152,-.198],[.817,.061,-.375],[.852,.015,-.485]],.025)
  cyl(rig,carbon,.852,.019,-.485,.079,.034,.092,16)
  const display=group(rig,0,1.825,0)
  display.rotation.x=-.14
  box(display,alloy,0,0,0,3.963,2.165,.227,.105)
  box(display,'m#c0ccda',0,0,.049,3.947,2.139,.162,.079)
  box(display,ink,0,.039,.086,3.923,2.033,.148,.069)
  screen(display,map,0,.042,.164,3.79,1.905)
  dial(display,carbon,0,1.023,.153,.024,.02,12)
  dial(display,'g#2f6bae',0,1.023,.164,.014,.01,10)
  box(display,cyan,1.715,-1.012,.127,.104,.019,.012)
  for(const side of [-1,1]) {
    for(let i=0;i<9;i++) box(display,carbon,(.867+.058*i)*side,-1.011,.135,.033,.016,.013)
  }
  keyboard(rig)
  planter(p)
  return guide(p)
}

// Loft the grip, waist and button decks as one continuous housing. Each
// cross-section follows a normal offset of the same mirrored outline.
function controllerShell(pad) {
  const path=new T.Path()
  path.moveTo(0,.548)
  path.bezierCurveTo(.38,.55,.652,.584,.912,.574)
  path.bezierCurveTo(1.221,.57,1.285,.412,1.336,.137)
  path.bezierCurveTo(1.404,-.158,1.531,-.741,1.291,-.829)
  path.bezierCurveTo(1.051,-.917,.926,-.722,.772,-.54)
  path.bezierCurveTo(.657,-.378,.571,-.433,.403,-.426)
  path.bezierCurveTo(.236,-.419,.204,-.391,0,-.391)
  const half=path.getPoints(7)
  const outline=half.concat(half.slice(1,-1).reverse().map(v=>new T.Vector2(-v.x,v.y)))
  const n=outline.length
  const inward=outline.map((v,i)=>{
    const a=outline[(i+n-1)%n],b=outline[(i+1)%n]
    return new T.Vector2(b.y-a.y,a.x-b.x).normalize()
  })
  function shell(color,profile,cap) {
    const points=[],indices=[]
    for(const [j,[z,inset]] of profile.entries()){
      for(let i=0;i<n;i++){
        const v=outline[i].clone().addScaledVector(inward[i],inset)
        points.push(v.x,v.y,z)
        if(j===0) continue
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
        indices.push(a,a+n,b,b,a+n,b+n)
      }
    }
    if(cap) {
      const offset=cap==='front'?(profile.length-1)*n:0
      const rim=outline.map((_,i)=>new T.Vector2().fromArray(points,(offset+i)*3))
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(rim,[])) {
        if(cap==='front') indices.push(offset+a,offset+b,offset+c)
        else indices.push(a,c,b)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    shape(pad,g,color)
  }
  shell(rubber,[[-.37,.152],[-.347,.08],[-.291,.039],[-.196,.012],[-.08,0]],'back')
  shell(carbon,[[-.08,0],[-.046,.005],[-.02,0]])
  shell(porcelain,[[-.02,0],[.112,0],[.23,.009],[.305,.035],[.351,.078],[.372,.126],[.376,.144]],'front')
}

function stick(pad,x) {
  const stick=group(pad,x,-.182,.38)
  dial(stick,alloy,0,0,0,.231,.047)
  dial(stick,rubber,0,0,.023,.208,.055)
  dial(stick,carbon,0,0,.081,.128,.106)
  dial(stick,rubber,0,0,.132,.163,.089)
  dial(stick,'r#374252',0,0,.177,.135,.015)
  dial(stick,'r#202736',0,0,.189,.104,.012)
  for(let i=0;i<20;i++) {
    const a=i*tau/20
    box(stick,'r#32405a',.161*Math.cos(a),.161*Math.sin(a),.136,.012,.021,.052).rotation.z=a
  }
}

function gamepad(p) {
  const pad=group(p,0,1.55,.95)
  pad.name='Wireless controller'
  pad.rotation.set(-.26,.09,-.13)
  controllerShell(pad)
  for(const s of [-1,1]) {
    box(pad,carbon,s*.865,.567,-.065,.523,.149,.39,.072).rotation.z=-s*.059
    box(pad,rubber,s*.865,.621,-.11,.398,.105,.235,.051)
    box(pad,alloy,s*.529,.281,.385,.114,.066,.031,.015).rotation.z=s*.11
    stick(pad,s*.372)
    tube(pad,carbon,[[s*.698,-.289,.36],[s*.928,-.423,.378],[s*1.117,-.687,.374]],.015,9)
    for(let i=0;i<3;i++) {
      box(pad,alloy,s*(1.015+i*.059),-.405+i*.02,.382,.019,.067,.009).rotation.z=.44
    }
  }
  box(pad,carbon,0,.268,.382,.819,.385,.078,.035)
  box(pad,ink,0,.268,.408,.748,.307,.046,.021)
  box(pad,violet,0,.102,.424,.646,.019,.009)
  for(let j=0;j<2;j++) for(let i=-3;i<=3;i++) {
    dial(pad,carbon,i*.038,j*.037-.015,.38,.01,.011,8)
  }
  dial(pad,carbon,0,-.18,.387,.086,.033)
  dial(pad,cyan,0,-.18,.406,.046,.011)
  dial(pad,ink,0,-.18,.414,.03,.009)
  dial(pad,'#9faec0',-.887,.103,.383,.304,.019)
  dial(pad,rubber,-.887,.103,.397,.263,.022)
  const caps=['g#ee4160','g#ffbd33','g#3184ef','g#18c29b']
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2
    const key=group(pad,-.887,.103,.41)
    key.rotation.z=a
    box(key,carbon,.147,0,.045,.216,.145,.114,.029)
    box(key,rubber,.145,0,.1,.169,.113,.023,.011)
    dial(key,'#a9b8cf',.19,0,.112,.018,.006,8)
    const x=.885+Math.cos(a)*.195,y=.094+Math.sin(a)*.195
    dial(pad,carbon,x,y,.391,.122,.053)
    dial(pad,rubber,x,y,.425,.103,.052)
    ball(pad,caps[i],x,y,.46,.094,.094,.075,false,16)
  }
  bake(pad)
  return pad
}

export function arcade(p,maps) {
  for(const s of [-1,1]){
    const rig=group(p,1.342*s,2.29,-.58)
    rig.rotation.set(-.1,-s*.39,.047*s)
    const accent=s===1?violet:cyan
    box(rig,carbon,0,0,0,2.86,1.77,.181,.087)
    box(rig,alloy,0,0,.055,2.841,1.757,.117,.056)
    box(rig,accent,0,0,.081,2.806,1.712,.092,.045)
    box(rig,ink,0,0,.104,2.763,1.667,.073,.036)
    screen(rig,maps[s===1?1:0],0,.033,.146,2.63,1.48)
    for(let i=0;i<3;i++) box(rig,accent,i*.093-.093,-.758,.145,.056,.022,.014)
    glow(rig,1.328*s,.814,.153,s===1?0xe469ff:0x41efff,.44)
    cyl(p,carbon,1.3*s,.676,-.65,.346,.115,.415)
    cyl(p,alloy,1.3*s,1.066,-.65,.103,.857,.119)
    cyl(p,carbon,1.3*s,.856,-.65,.135,.257,.145)
    hoop(p,accent,1.3*s,.741,-.65,.301,.019)
  }
  shadow(p,0,.628,.78,3.84,2.38)
  cyl(p,carbon,0,.681,.72,1.307,.123,1.386,64)
  cyl(p,'m#2e235a',0,.753,.72,1.202,.058,1.285,64)
  hoop(p,violet,0,.754,.72,1.257,.024)
  hoop(p,alloy,0,.781,.72,1.144,.021)
  hoop(p,cyan,0,.787,.72,1.033,.013)
  for(let i=0;i<48;i++) {
    const a=tau*i/48
    box(p,i%4===0?violet:alloy,Math.sin(a)*1.086,.784,.72+Math.cos(a)*1.086,.018,.008,i%4===0?.065:.034).rotation.y=a
  }
  glow(p,0,.806,.72,0x9032ff,1.74)
  return gamepad(p)
}
