import * as T from 'three'
import {group,box,cyl,hoop,ball,glow,shadow,shape,tau} from './island-kit.js'

const graphite='m#37465d', titanium='m#97b3ca', recess='r#0b1828', light='+#72faff'

function badge(parent) {
  const badge=group(parent,0,1.08,1.075)
  box(badge,graphite,0,0,0,1.49,1.52,.17,.08)
  box(badge,'g#072442',0,0,.045,1.39,1.42,.135,.067)
  const stroke=new T.CatmullRomCurve3([
    [-.315,.26],[-.238,.43],[0,.505],[.231,.441],[.304,.27],[.24,.09],[.035,-.047],[0,-.177]
  ].map(([x,y])=>new T.Vector3(x,y,.143)))
  shape(badge,new T.TubeGeometry(stroke,30,.077,10,false),light)
  for(const t of [0,1]) ball(badge,light,...stroke.getPoint(t).toArray(),.077,.077,.077,false,10)
  ball(badge,light,0,-.433,.14,.101,.1,.078)
  glow(badge,0,.08,.23,0x00cfff,1.6)
}

export function mystery(parent) {
  shadow(parent,0,.018,0,4.7,4)
  cyl(parent,graphite,0,.065,0,1.88,.1,1.94,72)
  hoop(parent,light,0,.112,0,1.77,.019)
  const crate=group(parent,0,.12,0)
  box(crate,graphite,0,1.04,0,2.62,2.07,2.17,.215)
  box(crate,recess,0,1.49,0,2.68,.156,2.22,.075)
  box(crate,light,0,1.49,0,2.695,.032,2.23,.016)
  for(const y of [.162,1.835]) box(crate,titanium,0,y,0,2.71,.328,2.255,.15)
  for(const s of [-1,1]) {
    for(const z of [-1,1]){
      const guard=group(crate,s*1.123,0,z*.94)
      box(guard,graphite,0,1.01,0,.5,1.74,.45,.09)
      box(guard,titanium,0,1.01,0,.411,1.74,.483,.052)
      box(guard,recess,0,1.035,0,.225,1.28,.501,.032)
      for (const y of [.256,1.773]) {
        box(guard,'m#62788f',0,y,0,.59,.49,.56,.085)
        cyl(guard,recess,.12*s,y,z*.286,.049,.014,.049,8).rotation.x=Math.PI/2
        box(guard,light,0,y,0,.594,.041,.563)
      }
    }
    for(const y of [.55,.76,.97,1.18]){
      box(crate,recess,s*1.31,y,0,.045,.144,1.19)
      box(crate,y===.55?light:graphite,s*1.341,y,0,.052,.058,1.06)
    }
    box(crate,titanium,s*.88,2.037,0,.37,.19,2.14,.064)
    box(crate,recess,s*.88,2.123,0,.154,.038,1.83)
    box(crate,light,s*.88,2.146,.584,.081,.013,.476)
  }
  badge(crate)
  cyl(crate,recess,0,2.086,0,.65,.08,.68,12)
  hoop(crate,light,0,2.139,0,.55,.033)
  cyl(crate,'+#199bee',0,2.127,0,.47,.012,.47,48)
  glow(crate,0,2.26,0,0x1bcaff,2.25)
  // A translucent column fades out above the lock.
  const beam=new T.Mesh(new T.CylinderGeometry(.64,.48,1.16,40,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      void main(){
        float bands=.17+.23*pow(abs(cos(st.x*94.248)),16.);
        gl_FragColor=vec4(.04,.72,1.,bands*pow(1.-st.y,1.65));
      }`
  }))
  beam.position.y=2.72
  crate.add(beam)
  for(let i=0;i<14;i++) {
    const a=tau*i/14
    box(crate,light,Math.sin(a)*.45,2.32+.64*((i*7)%13)/13,Math.cos(a)*.45,.012,.045,.012)
  }
}
