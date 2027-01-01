import {solarSlope, names} from './model.js'
import {resource} from './resources.js'
import {displayScale} from './overlay.js'

// Orthographic, top-down table. World-space rays and the local observer use
// the same 2D axis. Positive Z points out of the table toward the camera.
const vertexShader = `
varying vec3 vN;
void main(){
  vN=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying vec3 vN;
uniform sampler2D albedo, cloud, lights;
uniform vec2 light, offset;
uniform float spin, radius, occRadius, slope;
uniform int kind;
const float PI=3.14159265;
float area(float d, float r) {
  if (d>=1.+r) return 0.;
  if (d<=abs(1.-r)) return min(1.,r*r);
  float a=clamp((d*d+1.-r*r)/(2.*d),-1.,1.);
  float b=clamp((d-a)/r,-1.,1.);
  return clamp((acos(a)+r*r*acos(b)-d*sqrt(max(0.,1.-a*a)))/PI,0.,1.);
}
float shadow(vec3 n){
  if(occRadius<=0.)return 0.;
  vec2 v=offset+n.xy*radius;
  float depth=dot(v,-light);
  if(depth<=0.)return 0.;
  float lateral=length(vec2(dot(v,vec2(light.y,-light.x)),n.z*radius));
  float pen=max(depth*slope,.001);
  return area(lateral/pen,occRadius/pen);
}
void main(){
  vec3 n=normalize(vN),q=n;
  if(kind==1){
    float c=cos(spin),s=sin(spin);
    q.xy=mat2(c,s,-s,c)*q.xy;
    // Oblique cartographic view. Geographic detail rotates under a fixed light.
    q.yz=mat2(.891,-.454,.454,.891)*q.yz;
  }
  vec2 uv=vec2(fract(atan(q.x,q.z)/(2.*PI)+(kind==1?.81:.5)),asin(clamp(q.y,-1.,1.))/PI+.5);
  vec3 base=texture2D(albedo,uv).rgb;
  float rim=1.-max(0.,n.z);
  vec3 col;
  if (kind==0) {
    vec3 plasma=texture2D(albedo,fract(uv*3.74)).rgb;
    col=base*vec3(1.21,1.02,.87)+vec3(.12,.088,.026)+.23*(plasma-.45);
    col+=vec3(.24,.27,.18)*pow(rim,4.);
  } else {
    float shade=shadow(n);
    float lambert=dot(n.xy,light);
    float day=pow(max(lambert,0.),.56);
    if(kind==1){
      vec3 night=texture2D(lights,uv).rgb;
      float mist=texture2D(cloud,uv).r;
      vec3 surface=mix(base*vec3(1.02,1.14,1.30),vec3(1.),mist*.92);
      vec3 lit=surface*(.48+.74*day)+vec3(.01,.04,.06);
      vec3 dark=vec3(.012,.045,.096)+surface*.13+night*.93;
      col=mix(dark,lit,smoothstep(-.15,.18,lambert));
      col+=vec3(.16,.55,.94)*pow(rim,3.)*(.40+.6*smoothstep(-.28,.26,lambert));
      col+=vec3(.42,.68,.96)*pow(rim,12.)*(.21+.79*day);
      col*=1.-.94*shade;
    }else{
      vec3 lit=base*vec3(1.36,1.33,1.3)*(.48+.67*day);
      col=mix(base*vec3(.18,.23,.32),lit,smoothstep(-.09,.12,lambert));
      col=mix(col,col*vec3(.42,.09,.036),shade)+vec3(.028,.032,.045)*pow(rim,3.);
    }
  }
  gl_FragColor=vec4(col,1.);
}`

export function makeRenderer(canvas,request) {
  const T=window.THREE
  let gl
  try {
    gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  } catch {
    return null
  }
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(0,1,1,0,.1,3000)
  camera.position.z=1500
  const mesh=new T.SphereGeometry(1,96,64)
  const loader=new T.TextureLoader()
  const load=name=>{
    const tex=loader.load(resource('assets/2k_'+name+'.jpg'),request,undefined,()=>console.warn('貼圖讀取失敗',name))
    tex.wrapS=T.RepeatWrapping
    return tex
  }
  const cloud=load('earth_clouds'),lights=load('earth_nightmap')
  const objects={}
  for(const [kind,id] of Object.keys(names).entries()){
    const uniforms={
      kind:{value:kind},albedo:{value:load(id==='earth'?'earth_daymap':id)},
      cloud:{value:cloud},lights:{value:lights},spin:{value:0},radius:{value:0},
      slope:{value:solarSlope},occRadius:{value:0},
      light:{value:new T.Vector2(-1,0)},offset:{value:new T.Vector2()}
    }
    objects[id]=new T.Mesh(mesh,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms}))
    scene.add(objects[id])
  }
  canvas.addEventListener('webglcontextrestored',request)
  let old=''
  return function paint(w,h,bodies,state){
    const dpr=displayScale(w,h)
    const size=[w,h,dpr].join('/')
    if(old!==size){
      gl.setPixelRatio(dpr)
      gl.setSize(w,h,false)
      camera.right=w;camera.top=h;camera.updateProjectionMatrix();old=size
    }
    for(const [id,obj] of Object.entries(objects)){
      const p=bodies[id]
      obj.visible=!!p
      if(!p)continue
      obj.position.set(p.x,h-p.y,0)
      obj.scale.setScalar(p.r)
      const u=obj.material.uniforms
      u.spin.value=bodies.angle+Math.PI/4
      u.radius.value=p.r
      u.light.value.set(-state.axis.x,state.axis.y)
      u.occRadius.value=0
      if(p===state.target){
        const c=state.caster
        u.offset.value.set(p.x-c.x,c.y-p.y)
        u.occRadius.value=c.r
      }
    }
    gl.render(scene,camera)
  }
}
