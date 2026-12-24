import * as T from 'three'
import { group,bake,glow } from './island-kit.js'
import { landscape } from './island-landscape.js'
import { platform } from './island-stage.js'
import { cottage } from './game-cottage.js'
import { garden } from './game-garden.js'
import { arena } from './game-arena.js'
import { mystery } from './game-mystery.js'

const designs = {
  garden:{pitch:.24,yaw:-.115,build:p=>{
    garden(p)
    cottage(p)
    // A glint of sun filtered through the upper canopy.
    glow(p,-2.26,1.89,-.55,0xff953d,2.2).material.opacity=.42
    glow(p,-2.26,1.89,-.55,0xffb95c,.72).material.opacity=.95
    glow(p,-2.26,1.89,-.55,0xfffdda,.26).material.opacity=1
  }},
  arena:{pitch:.40,yaw:.1,build:arena},
  mystery:{pitch:.26,yaw:-.38,build:mystery}
}

export function diorama(parent,name) {
  const model = group(parent)
  const design = designs[name]
  const purple = name === 'arena'
  landscape(model,purple)
  platform(model,purple)
  design.build(group(model,0,.627,0))
  bake(model)
  model.rotation.set(design.pitch,design.yaw,0)
  return model
}

export function createShowcase(scene,games) {
  const root=group(scene)
  const backlight=new T.DirectionalLight(0xffb258,2.35)
  backlight.position.set(-6,2,-4)
  root.add(backlight)
  const items=[...games.querySelectorAll('.game-slide')].map(el=>{
    const model=diorama(root,el.dataset.game)
    return {el,model,design:designs[el.dataset.game]}
  })
  let dx=0,dy=0,x=0,y=0
  games.onpointermove=e=>{
    if(e.pointerType==='touch') return
    dx=e.clientX/games.clientWidth-.5
    dy=e.clientY/games.clientHeight-.5
  }
  games.onpointerleave=()=>{ dx=dy=0 }

  // Read responsive DOM anchors only on a selection change or resize. The
  // wraparound island passes behind the other two, including on rapid clicks.
  function layout(animate) {
    const bounds=games.getBoundingClientRect()
    for(const item of items) {
      const {el}=item, r=el.getBoundingClientRect()
      const center=el.dataset.slot==='center'
      item.rear=!center && item.slot && item.slot!=='center'
      item.slot=el.dataset.slot
      item.from=item.pose
      item.progress=animate && item.pose ? 0 : 1
      el.classList.toggle('moving',item.progress===0)
      item.to={
        x:r.left+r.width/2-bounds.left-bounds.width/2,
        y:bounds.top+bounds.height/2-r.top-r.height/2,
        z:center?0:-bounds.width*.16,
        scale:r.width/6.6, yaw:item.design.yaw+(center ? 0 : item.slot==='left' ? .12 : -.12)
      }
    }
  }
  function render(t,dt,still) {
    const blend=still?1:1-Math.exp(-dt*5)
    x+=((still?0:dx)-x)*blend
    y+=((still?0:dy)-y)*blend
    for(const [i,item] of items.entries()) {
      const {model,to,from}=item
      item.progress=still?1:Math.min(1,item.progress+dt/.56)
      const u=item.progress, ease=u*u*(3-2*u)
      if(u===1) {
        if(item.pose!==to) item.el.classList.remove('moving')
        item.pose=to
      }
      else {
        const pose={}
        for(const key in to) pose[key]=from[key]+(to[key]-from[key])*ease
        if(item.rear) {
          const arc=Math.sin(ease*Math.PI)
          pose.z-=arc*to.scale*5
          pose.scale*=1-.36*arc
          pose.y+=arc*to.scale*.8
        }
        item.pose=pose
      }
      const pose=item.pose, phase=t*1.2+i*2
      const lift=still?0:Math.sin(phase)*.042
      model.position.set(pose.x,pose.y+pose.scale*lift,pose.z)
      model.scale.setScalar(pose.scale)
      model.rotation.set(item.design.pitch+.065*y,pose.yaw+.22*x+(still?0:.04*Math.sin(phase*.65)),0)
    }
  }
  return {root,layout,render}
}
