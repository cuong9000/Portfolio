import * as T from 'three'
import { box, cyl, group, hoop, shadow, tau } from './island-kit.js'

// Linear HDR lighting for the sky, warm cloud bank and two large softboxes.
// Pre-filter the panorama once so rough and polished parts reflect the same light.
function studioSky(renderer) {
  const w=256,h=128,data=new Float32Array(w*h*4)
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const latitude=((j+.5)/h-.5)*Math.PI, azimuth=((i+.5)/w-.5)*tau
    const x=Math.cos(latitude)*Math.cos(azimuth), y=Math.sin(latitude)
    const z=Math.cos(latitude)*Math.sin(azimuth)
    const sky=.09+.4*Math.max(0,y)
    const horizon=Math.exp(-Math.abs(y+.04)*12)
    const warm=13*Math.pow(Math.max(0,-.808*x+.48*y+.34*z),64)
    const strip=8*Math.pow(Math.max(0,.86*x+.51*z),95)*Math.exp(-Math.abs(y-.15)*3)
    const softbox=z>0 && y>.36 && y<.58 && Math.abs(x+.26)<.56 ? 3.8 : 0
    const k=4*(j*w+i)
    data[k]=sky*.65+horizon+.52*strip+warm+softbox
    data[k+1]=sky*.9+horizon*.84+.78*strip+.68*warm+softbox
    data[k+2]=sky*1.55+horizon*.9+strip+.39*warm+softbox
    data[k+3]=1
  }
  const texture=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  texture.mapping=T.EquirectangularReflectionMapping
  texture.needsUpdate=true
  const filter=new T.PMREMGenerator(renderer)
  const target=filter.fromEquirectangular(texture)
  filter.dispose()
  texture.dispose()
  return target.texture
}

export function lightStage(renderer,scene) {
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.04
  scene.environment=studioSky(renderer)
  scene.environmentIntensity=.75
  scene.add(new T.HemisphereLight(0xc9ddff,0x7b92ce,.78))
  const sun=new T.DirectionalLight(0xffd3a6,2.7)
  const rim=new T.DirectionalLight(0x9edaff,3.2)
  rim.position.set(4,3,-5)
  scene.add(sun,rim)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  sun.castShadow=true
  const size=matchMedia('(pointer:coarse)').matches ? 1024 : 1536
  sun.shadow.mapSize.set(size,size)
  sun.shadow.bias=-.0003
  sun.shadow.radius=2
  // The orthographic scene uses CSS pixels. Fit the shadow frustum on resize.
  return function fitLights(width,height) {
    const extent=Math.max(width,height)*.68
    sun.position.set(-extent,extent*1.45,extent*.78)
    sun.shadow.normalBias=extent*.0022
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:extent*3})
    sun.shadow.camera.updateProjectionMatrix()
  }
}

// Machined plinth with recessed seams, an illuminated gasket and a service rail.
export function platform(parent,right) {
  const edge=right?'+#df9aff':'+#78eeff'
  const dark='m#344356', steel='m#a1afbb'
  shadow(parent,0,.032,0,6.2,6.2)
  cyl(parent,'r#182236',0,.135,0,2.56,.24,2.65,96)
  cyl(parent,steel,0,.195,0,2.59,.12,2.63,96)
  cyl(parent,dark,0,.31,0,2.52,.15,2.56,96)
  cyl(parent,edge,0,.33,0,2.53,.034,2.54,96)
  cyl(parent,dark,0,.46,0,2.575,.19,2.55,96)
  cyl(parent,'m#ccdbe5',0,.567,0,2.51,.069,2.576,96)
  cyl(parent,'#8796a6',0,.604,0,2.49,.02,2.5,96)
  hoop(parent,'m#17243a',0,.612,0,2.28,.018)
  hoop(parent,edge,0,.614,0,2.22,.009)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    const slot=group(parent,Math.sin(a)*2.55,.456,Math.cos(a)*2.55)
    slot.rotation.y=a
    box(slot,steel,0,0,.021,.60,.135,.028)
    box(slot,dark,0,0,.037,.54,.081,.01)
    box(slot,i%3===0?edge:'r#0c1620',0,0,.044,.385,.036,.009)
    cyl(slot,dark,0,.16,-.165,.034,.01,.034,8)
    box(slot,dark,.306,.16,-.19,.014,.008,.175)
  }
}
