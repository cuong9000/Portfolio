import * as T from 'three'

// Orthographic ribbons: one pass for the core, soft halo and travelling lights.
function ribbon(curve, radius, strength, phase) {
  const positions = [], uvs = [], indices = []
  const steps = 192
  for (let i=0; i<=steps; i++) {
    const t = i/steps
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const normal = new T.Vector3(-tangent.y,tangent.x,0).setLength(radius)
    for (const sign of [-1,1]) {
      positions.push(...point.clone().addScaledVector(normal,sign).toArray())
      uvs.push(t,sign)
    }
    const j = i*2
    if (i<steps) indices.push(j,j+2,j+1,j+1,j+2,j+3)
  }
  const geometry = new T.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  const material = new T.ShaderMaterial({
    uniforms:{phase,strength:{value:strength}},
    transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float phase, strength;
      void main(){
        float d=abs(v.y);
        float width=max(.032,fwidth(v.y)*.48);
        float core=1.-smoothstep(.0,width*1.6,d);
        float halo=exp(-5.*d);
        float spark=abs(fract(36.*v.x-phase*2.)-.5);
        float pulse=pow(.5+.5*cos(6.283185*(3.*v.x-phase)),8.);
        float glow=exp(-95.*spark*spark)*pulse;
        vec3 blue=vec3(.013,.30,1.)*(halo*.54+core*.72);
        vec3 light=vec3(.55,1.,1.)*(glow*exp(-26.*d*d)+pulse*core*.6);
        gl_FragColor=vec4(blue+light,strength*(.72+.28*pulse));
      }`
  })
  material.forceSinglePass = true
  return new T.Mesh(geometry,material)
}

export function buildEffects() {
  const group = new T.Group()
  group.name = 'neonOrbitGroup'
  const phase = {value:0}
  // The front span follows the streak in the portrait. The return passes
  // behind the shoulders and tablet, in front of the design workspace.
  const knots = [
    [445,485,.56],[555,451,.56],[706,401,.56],[810,334,.4],
    [847,268,-.2],[790,212,-1],[685,195,-1.4],[480,249,-1.4],
    [417,318,-1.2],[470,393,-1],[708,463,-1],[813,523,-1],
    [757,583,-1.2],[560,607,-1.4],[436,551,-.6],[419,511,.25]
  ]
  const orbit = new T.CatmullRomCurve3(knots.map(([x,y,z])=>
    new T.Vector3((x-583)/100,(482.5-y)/100,z)),true)
  const floor = new T.CatmullRomCurve3(Array.from({length:32},(_,i)=>{
    const a = i*Math.PI/16
    return new T.Vector3(3.98*Math.cos(a),-2.26+.77*Math.sin(a),-2-1.5*Math.sin(a))
  }),true)
  group.add(ribbon(orbit,.18,1,phase),ribbon(floor,.09,.34,phase))

  const points = []
  for (let i=1; i<=120; i++) {
    points.push(5.25*Math.sin(i*23.7),4.15*Math.cos(i*17.3),-2.1+Math.sin(i))
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const dust = new T.Points(geometry,new T.PointsMaterial({
    color:0x63bdff,size:1.45,sizeAttenuation:false,transparent:true,
    opacity:.55,blending:T.AdditiveBlending,depthWrite:false
  }))
  group.add(dust)
  group.userData.update = (seconds,tier)=>{
    phase.value = seconds*.26
    dust.visible = tier!=='low'
    geometry.setDrawRange(0,tier==='high'?120:48)
    dust.position.y = .11*Math.sin(seconds*.36)
    dust.material.opacity = .47+.13*Math.sin(seconds*.83)
  }
  return group
}

// One additive pass per active tool. Keep sparks behind the portrait but
// ahead of the cube face, with a clear centre for the tool mark.
export function createBurst(id) {
  const colors = {
    illustrator:[1,.31,.025], photoshop:[.025,.43,1], figma:[.08,1,.72]
  }
  const size = id==='photoshop' ? 5.4 : 4.9
  const material = new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    uniforms:{
      tint:{value:new T.Vector3(...colors[id])},
      age:{value:0}, power:{value:0}, seat:{value:id==='photoshop'?1:0}
    },
    vertexShader:`
      varying vec2 point;
      void main(){
        point = uv*2.-1.;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 point;
      uniform vec3 tint;
      uniform float age, power, seat;
      float hash(float n){ return fract(sin(n*41.13)*4375.35); }
      void main(){
        float radius=length(point);
        float angle=atan(point.y,point.x);
        float start=mix(.31,.47,seat);
        float t=clamp(age/.76,0.,1.);
        float travel=1.-pow(1.-t,3.);
        float front=mix(start,.94,travel);
        float d=abs(radius-front);
        float ring=exp(-d*145.)+.42*exp(-d*28.);
        float corona=exp(-abs(radius-start*1.2)*10.)*(.38+.11*sin(age*6.));
        float segment=(angle/6.283185+.5)*72.;
        float seed=floor(segment);
        float speed=hash(seed);
        float end=mix(start,.64+.35*speed,travel);
        float lane=abs(fract(segment)-.5);
        float streak=exp(-lane*(9.+hash(seed+21.)*23.))
                    *exp(-abs(radius-end)*(radius>end?150.:13.+speed*18.));
        float spark=exp(-lane*12.-abs(radius-end)*135.);
        float fade=(1.-smoothstep(.16,1.,t))*smoothstep(start*.8,start,radius);
        float flare=exp(-abs(point.y)*65.-abs(point.x)*2.)*exp(-age*6.);
        float alpha=power*(1.-smoothstep(.89,1.,radius))*smoothstep(.16,start,radius);
        vec3 color=tint*(corona+fade*(ring+2.7*streak)+flare);
        color+=vec3(1.)*fade*(spark+.38*exp(-d*190.));
        gl_FragColor=vec4(color,alpha);
      }`
  })
  const burst=new T.Mesh(new T.PlaneGeometry(size,size),material)
  burst.position.z=.36
  burst.visible=false
  burst.renderOrder=3
  return burst
}
