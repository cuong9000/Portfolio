import {group,box,ball,cyl,hoop,screen,glow,shadow,bake} from './island-kit.js'
const white='#e8f4ff', navy='#101637', blue='#1556ce', cyan='+#6bfaff'

function guide(root) {
  const bot=group(root,-1.69,.64,.97)
  bot.rotation.y=.32
  shadow(bot,0,.005,0,1.8,1)
  for(const s of [-1,1]){
    ball(bot,navy,.208*s,.16,.06,.19,.15,.27)
    ball(bot,white,.208*s,.21,.04,.195,.16,.265)
    ball(bot,blue,.18*s,.35,0,.135,.19,.13)
    ball(bot,blue,s*.56,1.37,0,.146,.227,.19)
    ball(bot,cyan,s*.666,1.37,0,.042,.116,.11)
  }
  ball(bot,white,0,.68,0,.41,.49,.33)
  hoop(bot,blue,0,.96,0,.315,.058)
  ball(bot,blue,0,.71,.3,.145,.14,.05)
  ball(bot,cyan,0,.71,.34,.08,.08,.023)
  const head=group(bot,0,1.385,0)
  head.rotation.z=.105
  box(head,white,0,0,0,1.19,1,.96,.44)
  box(head,blue,0,0,.252,1.09,.83,.59,.288)
  box(head,'#020d30',0,0,.277,1.05,.79,.601,.29)
  for(const s of [-1,1]){
    ball(head,cyan,.212*s,.05,.58,.049,.117,.025)
    glow(head,.212*s,.04,.598,0x008bff,.3)
    ball(head,'+#2876ff',.302*s,-.092,.563,.07,.018,.02)
  }
  for(let i=-4;i<=4;i++) ball(head,cyan,i*.027,-.152+i*i*.003,.581,.018,.016,.01)
  cyl(head,navy,0,.58,0,.021,.28)
  ball(head,cyan,0,.75,0,.085)
  glow(head,0,.75,0,0x00baff,.44)
  ball(bot,white,.45,.64,.09,.14,.32,.16).rotation.z=.37
  const arm=group(bot,-.37,.84,0)
  ball(arm,blue,0,0,0,.146)
  ball(arm,white,-.2,.22,0,.146,.338,.16).rotation.z=.72
  ball(arm,blue,-.383,.462,0,.136,.105,.127)
  ball(arm,white,-.445,.604,0,.164,.186,.132)
  bake(arm)
  return arm
}

export function studio(p,map) {
  const rig=group(p,.35,.62,-.37)
  rig.rotation.y=-.14
  shadow(rig,0,.002,0,3.9,2.3)
  box(rig,'#6372ab',0,.066,0,1.36,.12,.74,.058)
  box(rig,white,0,.136,0,1.31,.045,.71)
  box(rig,'#96a2d8',0,.5,-.1,.47,.85,.24,.04)
  const display=group(rig,0,1.825,0)
  display.rotation.x=-.14
  box(display,'#cadbff',0,0,0,3.96,2.16,.235,.11)
  box(display,'#131e49',0,.036,.075,3.925,2.033,.15,.072)
  screen(display,map,0,.042,.155,3.79,1.905)
  box(display,cyan,0,-1.005,.124,.22,.028,.01)
  const kb=group(rig,0,.086,1.21)
  shadow(kb,0,-.075,0,2.5,1)
  box(kb,navy,0,0,0,1.97,.107,.653,.05)
  for(let i=0;i<13;i++)for(let j=0;j<4;j++){
    const space=j===3 && i>=3 && i<=8
    if(space && i!==3) continue
    box(kb,i===0 || i===12 ? blue : '#94c5fd',space?-.07:(i-6)*.143,.073,j*.15-.225,space?.833:.119,.045,.112)
  }
  ball(rig,white,1.36,.115,1.19,.176,.12,.265)
  box(rig,blue,1.36,.229,1.14,.03,.016,.123)
  const pot=group(p,1.93,.62,.66)
  shadow(pot,0,.002,0,.93,.78)
  cyl(pot,white,0,.21,0,.237,.41,.17)
  cyl(pot,'#363457',0,.422,0,.219,.014)
  for(let i=0;i<8;i++){
    const leaf=group(pot,0,.42,0)
    leaf.rotation.y=i*2.4
    ball(leaf,i%2?'#3ac46e':'#6ae04b',.115,.174,0,.084,.265,.064).rotation.z=-.7
  }
  return guide(p)
}

function gamepad(p) {
  const pad=group(p,0,1.55,.95)
  pad.rotation.set(-.26,.09,-.13)
  box(pad,navy,0,0,-.05,2.55,1.11,.69,.34)
  box(pad,white,0,0,.066,2.52,1.1,.7,.34)
  for(const s of [-1,1]){
    const grip=group(pad,s*.99,-.29,0)
    grip.rotation.z=s*.32
    box(grip,navy,0,0,-.035,.84,1.62,.71,.345)
    box(grip,white,0,0,.075,.86,1.59,.715,.35)
    ball(pad,'#b8ccff',s*.36,-.253,.413,.232,.228,.055)
    ball(pad,navy,s*.36,-.253,.46,.18,.18,.124)
    ball(pad,'#3d4567',s*.36,-.253,.555,.134,.134,.065)
  }
  box(pad,navy,0,.29,.413,.82,.39,.078,.038)
  box(pad,'+#865bff',0,.105,.452,.6,.031,.012)
  box(pad,navy,-.88,.113,.445,.52,.145,.092,.04)
  box(pad,navy,-.88,.113,.446,.145,.52,.092,.04)
  ;['#ff3273','#ffc419','#2c71ff','#0adb9b'].forEach((c,i)=>{
    const x=.89+Math.cos(i*Math.PI/2)*.201,y=.1+Math.sin(i*Math.PI/2)*.201
    ball(pad,navy,x,y,.428,.116,.116,.062)
    ball(pad,c,x,y,.481,.096,.096,.08)
  })
  bake(pad)
  return pad
}
export function arcade(p,maps) {
  for(const s of [-1,1]){
    const rig=group(p,1.33*s,2.29,-.58)
    rig.rotation.set(-.1,-s*.39,.047*s)
    box(rig,'#38227e',0,0,0,2.86,1.77,.181,.087)
    box(rig,s===1?'+#ec89ff':cyan,0,0,.068,2.83,1.73,.092,.045)
    box(rig,navy,0,0,.104,2.763,1.667,.073,.036)
    screen(rig,maps[s===1?1:0],0,.033,.143,2.63,1.48)
    for(let i=0;i<3;i++)box(rig,cyan,i*.112-.11,-.758,.145,.061,.023,.016)
    glow(rig,1.32*s,.81,.17,s===1?0xe469ff:0x41efff,.75)
    cyl(p,'#6551de',1.3*s,1,-.65,.092,.8)
    hoop(p,'+#db96ff',1.3*s,.73,-.65,.33,.027)
  }
  shadow(p,0,.628,.78,3.84,2.38)
  cyl(p,'#412373',0,.677,.72,1.27,.123,1.38)
  hoop(p,'+#f3adff',0,.756,.72,1.24,.041)
  hoop(p,'+#72faff',0,.762,.72,1.04,.018)
  glow(p,0,.8,.72,0x9032ff,2.4)
  return gamepad(p)
}
