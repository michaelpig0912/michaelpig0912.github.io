// Screen coordinates: +x right, +y down. All lengths are CSS pixels.
// The classroom model uses parallel central rays and a finite solar disc.
export const tau = 2 * Math.PI
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export const wrap = a => (a % tau + tau) % tau
export const names = { sun: '太陽', earth: '地球', moon: '月球' }
export const phases = ['新月', '眉月', '上弦月', '盈凸月', '滿月', '虧凸月', '下弦月', '殘月']
export const dir = a => ({ x: Math.cos(a), y: Math.sin(a) })
export const delta = (a, b) => ({ x: a.x-b.x, y: a.y-b.y })
export const dot = (a, b) => a.x*b.x+a.y*b.y
export const length = v => Math.hypot(v.x,v.y)
export const distance = (a,b) => length(delta(a,b))
export const at = (p,a,r) => ({ x:p.x+Math.cos(a)*r, y:p.y+Math.sin(a)*r })
export const bearing = (a,b) => Math.atan2(b.y-a.y,b.x-a.x)
export const solarSlope = .048

// Area of the unit source disc hidden by a circular occultor.
export function cover(d,r) {
  d=Math.abs(d)
  if (d>=1+r) return 0
  if (d<=Math.abs(1-r)) return Math.min(1,r*r)
  const u=clamp((d*d+1-r*r)/(2*d),-1,1)
  const v=clamp((d-u)/r,-1,1)
  return clamp((Math.acos(u)+r*r*Math.acos(v)-d*Math.sqrt(1-u*u))/Math.PI,0,1)
}

export function phaseIndex(phase) {
  const n=wrap(phase)*8/tau, q=Math.round(n/2)*2
  // Only call it full, new or a quarter within about 5° of exact alignment.
  return Math.abs(n-q)<.115 ? q%8 : 2*Math.floor(n/2)+1
}

export function calculate({sun,earth,moon,angle}, mode) {
  const a=bearing(earth,sun), b=bearing(earth,moon)
  const phase=wrap(a-b)
  const light=dir(a), axis={x:-light.x,y:-light.y}
  const across={x:-axis.y,y:axis.x}
  const observer=at(earth,angle,earth.r)
  const alt = v=>{
    const value=Math.cos(v-angle)
    return Math.abs(value)<1e-8 ? 0 : Math.asin(clamp(value,-1,1))
  }
  const side = v=>Math.sin(v-angle)>=0 ? 1 : -1
  const sunAlt=alt(a), moonAlt=alt(b)
  const state={a,b,axis,across,observer,phase,phaseName:phases[phaseIndex(phase)],sunAlt,moonAlt,
    sunSide:side(a),moonSide:side(b),fraction:(1-Math.cos(phase))/2,
    solar:null,lunar:null,solarCover:0,event:'',caster:null,target:null}
  if (mode!=='eclipse') return state
  // Project the eclipse cone on a plane perpendicular to the incoming sunlight.
  const offset=delta(moon,earth), along=dot(offset,axis), lateral=dot(offset,across)
  if (along<0 && distance(earth,sun)+along>0 && Math.abs(lateral)<earth.r+moon.r-along*solarSlope) {
    state.event='日食'
    state.caster=moon
    state.target=earth
    const v=delta(observer,moon), penumbra=dot(v,axis)*solarSlope
    if (sunAlt>1e-6 && penumbra>0) {
      const x=dot(v,across)/penumbra,r=moon.r/penumbra
      state.solarCover=cover(x,r)
      if (state.solarCover>0) state.solar={x,r}
    }
  } else if (along>0 && Math.abs(lateral)<earth.r+moon.r+along*solarSlope) {
    state.event='月食'
    state.caster=earth
    state.target=moon
    state.lunar={x:-lateral/moon.r,r:earth.r/moon.r,soft:along*solarSlope/moon.r}
  }
  return state
}

export function videoRect(w,h,vw,vh) {
  const scale=Math.min(w/vw,h/vh)
  return {x:(w-vw*scale)/2,y:(h-vh*scale)/2,w:vw*scale,h:vh*scale}
}
export function cameraBodies(marks,rect) {
  const out={angle:marks.earth?.angle ?? 0}
  for (const id in names) {
    const mark=marks[id]
    if (!mark) continue
    const radius={sun:.83,earth:.66,moon:.36}[id]*mark.size*rect.w
    out[id]={x:rect.x+mark.x*rect.w,y:rect.y+mark.y*rect.h,r:radius}
  }
  return out
}

export function layout(w,h) {
  const r=Math.min(.084*w,.146*h), orbit=Math.min(.257*w,.353*h)
  const earth={x:w*.58,y:h*.498,r}
  const sun={x:w*.16,y:earth.y,r:1.37*r}
  const angle=-Math.PI/4
  const moon={...at(earth,angle,orbit),r:r*.466}
  return {sun,earth,moon,angle}
}
