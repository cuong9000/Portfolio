import * as T from 'three'
import { ball, box, cyl, glow, group, shape } from './island-kit.js'

const ivory='r#ffe7be', plaster='r#e4c7a1', stone='r#c4a581'
const oak='r#975025', walnut='r#5b2e19', bronze='m#57341f'
const teal='r#226456', mint='r#458573'
const adobe=['#c64720','#df5724','#b73515','#ee6728','#cd3818','#eb5222']

// One batch of curved pantiles per slope. Each row overlaps the top of
// the row below it, including a darker clay edge across the exposed lips.
function slope(parent,width,run,rise,columns,rows) {
  const pitch=Math.atan2(rise,run), length=Math.hypot(run,rise)
  const plane=group(parent,0,rise/2,-run/2)
  plane.rotation.x=pitch
  box(plane,walnut,0,-.035,0,width,.064,length)
  box(plane,oak,0,-.045,length/2,width,.057,.042)
  const pitchX=width/columns, pitchZ=length/rows
  const profile=[[-.50,0],[-.45,.18],[-.33,.3],[-.13,.35],[.04,.28],[.16,.08],[.26,0],[.50,0]]
  const positions=[], indices=[], colors=[]
  for(let j=0;j<rows;j++) for(let i=0;i<columns;i++){
    const color=new T.Color(adobe[(17*i+7*j+i*j*3+Math.floor(i/5))%adobe.length])
    const x=(i+.5-columns/2)*pitchX, z=length/2-j*pitchZ
    const offset=positions.length/3
    for(const [s,t] of profile) {
      const v=x+s*pitchX, h=t*pitchX
      positions.push(v,h,z+.019, v,h+.018,z+.020, v,h,z-pitchZ)
      for(const k of [.38,1.1,.72]) colors.push(k*color.r,k*color.g,k*color.b)
    }
    for(let k=0;k<profile.length-1;k++){
      const a=offset+k*3
      for(const b of [a,a+1]) indices.push(b,b+3,b+1, b+1,b+3,b+4)
    }
  }
  const tiles=new T.BufferGeometry()
  tiles.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  tiles.setIndex(indices)
  tiles.computeVertexNormals()
  shape(plane,tiles,'r#ffffff')
  tiles.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  for(const sign of [-1,1]){
    box(plane,ivory,sign*(width/2-.011),-.054,0,.05,.076,length+.018)
    box(plane,'r#b3441f',sign*width/2,-.005,0,.046,.045,length+.012)
  }
}

// Front faces +Z. Turning the roof through 90 degrees gives the main
// east-west ridge, while the two dormers face straight into the garden.
function gable(parent,span,rise,depth,columns,rows) {
  const eaves=span/2
  const triangle=new T.Shape()
  triangle.moveTo(-eaves,0)
  triangle.lineTo(0,rise)
  triangle.lineTo(eaves,0)
  triangle.closePath()
  const end=new T.ExtrudeGeometry(triangle,{depth,bevelEnabled:false})
  shape(parent,end,plaster,0,0,-depth/2)
  for(const sign of [-1,1]){
    const face=group(parent,sign*(eaves+.095),-.095*rise/eaves,0)
    face.rotation.y=sign*Math.PI/2
    slope(face,depth+.18,eaves+.095,rise*(1+.095/eaves),columns,rows)
  }
  for(let i=0;i<columns;i++){
    const step=(depth+.18)/columns
    const z=(i+.5-columns/2)*step
    cyl(parent,'r'+adobe[(i+1)%adobe.length],0,rise+.031,z,.05,step+.01,.058,10).rotation.x=Math.PI/2
  }
}

function windowBox(wall,x,y,w,h,shutters=false) {
  const frame=group(wall,x,y,.002)
  box(frame,walnut,0,0,.007,w+.052,h+.05,.016)
  box(frame,'+#ffbb5d',0,0,.021,w,h,.016)
  // Light coming through the centre of the two drawn curtains.
  box(frame,'+#fff4ac',0,0,.031,w*.59,h,.008)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const curtain=box(frame,'+#ffda88',s*w*.34,k*h*.247,.041,w*.095,h*.53,.012)
      curtain.rotation.z=s*k*.23
    }
    box(frame,ivory,s*(w/2+.018),0,.046,.036,h+.054,.063)
    box(frame,ivory,0,s*(h/2+.016),.049,w+.103,.036,.069)
    if(shutters){
      const panel=group(frame,s*(w/2+.115),0,.047)
      panel.rotation.y=-s*.16
      box(panel,teal,0,0,0,.142,h+.014,.039)
      for(const side of [-1,1]) box(panel,mint,side*.058,0,.027,.021,h+.015,.02)
      for(let i=-4;i<=4;i++){
        box(panel,mint,0,i*h/10,.023,.1,.031,.024).rotation.x=.4
      }
      for(const k of [-1,1]) box(panel,bronze,-s*.05,k*h*.38,.043,.053,.016,.011)
    }
  }
  box(frame,ivory,0,0,.05,.018,h,.022)
  box(frame,ivory,0,0,.05,w,.018,.022)
  box(frame,stone,0,-h/2-.045,.053,w+.118,.05,.14)
  const tray=group(frame,0,-h/2-.045,.117)
  box(tray,teal,0,0,0,w+.034,.091,.105)
  box(tray,mint,0,.035,0,w+.052,.025,.12)
  for(let i=0;i<10;i++){
    const x=(i/9-.5)*w
    const y=.07+.021*Math.cos(i*5)
    ball(tray,i%2?'r#598f2b':'r#296432',x,y,0,.049,.037,.05,false,6)
    ball(tray,['#ff7970','#fff2bc','#ffd330','#f03662'][i%4],x,y+.029,.023,.027,.024,.024,false,6)
  }
}

function entrance(wall) {
  box(wall,stone,0,.024,.154,.77,.048,.31)
  box(wall,ivory,0,.052,.15,.78,.015,.32)
  box(wall,stone,0,.078,.101,.68,.044,.202)
  box(wall,ivory,0,.107,.1,.694,.019,.216)
  box(wall,walnut,0,.52,.02,.58,.842,.06)
  for(let i=-3;i<=3;i++){
    box(wall,['r#9e5023','r#b9692b',oak,'r#c17234'][Math.abs(i)],i*.068,.51,.052,.066,.787,.025)
  }
  for(const s of [-1,1]){
    box(wall,stone,.289*s,.524,.048,.067,.864,.107)
    box(wall,ivory,.314*s,.526,.076,.028,.884,.065)
    box(wall,oak,.22*s,.514,.074,.044,.797,.036)
    const lamp=group(wall,s*.403,.732,.101)
    box(lamp,bronze,0,.056,-.069,.042,.143,.041)
    box(lamp,bronze,0,.12,-.032,.019,.022,.125)
    cyl(lamp,bronze,0,.09,0,.019,.057,.096,6)
    cyl(lamp,'+#fff193',0,0,0,.064,.13,.05,6)
    cyl(lamp,bronze,0,-.076,0,.072,.023,.048,6)
    for(const side of [-1,1]){
      box(lamp,bronze,side*.045,0,.033,.009,.143,.01).rotation.z=-side*.092
    }
    glow(lamp,0,0,.09,0xff950e,.46)
  }
  for(const y of [.227,.763]){
    box(wall,bronze,-.186,y,.094,.101,.036,.017)
    ball(wall,'m#dfa13c',-.154,y,.109,.01,.01,.009,false,6)
  }
  for(const y of [.145,.416,.889])box(wall,oak,0,y,.075,.476,.048,.034)
  box(wall,ivory,0,.954,.071,.72,.072,.14)
  box(wall,'m#b67020',0,.654,.077,.119,.119,.021).rotation.z=Math.PI/4
  box(wall,'+#ffbc56',0,.654,.089,.093,.093,.008).rotation.z=Math.PI/4
  ball(wall,'m#ffb630',.165,.48,.103,.037,.037,.036,false,10)
}

function chimney(building){
  const stack=group(building,1.038,1.935,-.625)
  box(stack,'r#ba623c',0,.311,0,.234,.623,.206)
  for(let j=0;j<6;j++){
    for(const side of [-1,1]){
      box(stack,j%2?'r#9f4829':'r#d5693e',side*.06,.155+j*.078,.1,.116,.073,.014)
    }
  }
  box(stack,ivory,0,.552,0,.25,.047,.229)
  box(stack,'r#8b381e',0,.626,0,.252,.065,.233)
  box(stack,stone,0,.682,0,.304,.068,.269)
  box(stack,walnut,0,.715,0,.19,.004,.166)
}

export function cottage(parent) {
  const front=group(parent,0,0,.23)
  front.name='BugGO cottage'
  box(front,plaster,0,.79,-.85,2.58,1.58,1.70)
  box(front,stone,0,.092,-.85,2.62,.184,1.735)
  box(front,ivory,0,.188,-.85,2.62,.028,1.74)
  const roof=group(front,0,1.58,-.85)
  roof.rotation.y=Math.PI/2
  gable(roof,1.7,.752,2.58,23,8)
  chimney(front)
  entrance(front)
  const awning=group(front,0,1.052,.271)
  slope(awning,2.75,.29,.164,23,2)
  for(const s of [-1,1]){
    const x=s*.847
    for(let i=0;i<=6;i++){
      box(front,i%2?stone:ivory,s*1.254,.264+i*.124,-.028,i%2?.114:.144,.113,.121)
    }
    box(front,walnut,s*.352,1.008,.109,.066,.062,.219)
    box(front,oak,s*.352,.958,.079,.054,.204,.056).rotation.x=.69
    windowBox(front,x,.634,.4,.472,true)
    // The dormer face projects past the lip of the last row of roof tiles.
    const dormer=group(front,x,1.258,.176)
    box(dormer,plaster,0,.303,-.39,.54,.606,.78)
    box(dormer,ivory,0,.006,-.377,.605,.081,.836)
    for(const k of [-1,1]) box(dormer,stone,k*.191,-.078,-.05,.074,.135,.116)
    windowBox(dormer,0,.307,.31,.378)
    gable(group(dormer,0,.606,-.39),.54,.263,.78,8,4)
    const side=group(front,1.29*s,0,-.814)
    side.rotation.y=s*Math.PI/2
    windowBox(side,0,.708,.442,.579)
  }
  return front
}
