import {clamp, cover, solarSlope, tau} from './model.js'
import {resource} from './resources.js'
import {displayScale} from './overlay.js'

// The fallback only paints the three discs. Cap the texture and sprite sizes
// independently of the camera resolution on devices without WebGL.
const W = 1024, H = W / 2
const layers = ['sun', 'earth', 'moon']
const smooth = (a,b,x) => {
  const t=clamp((x-a)/(b-a),0,1)
  return t*t*(3-2*t)
}


function raster(sprite, n, id, spin, p, axis, caster, maps) {
  const ctx=sprite.getContext('2d')
  const image=ctx.createImageData(n,n), dst=image.data
  const sun=id==='sun', earth=id==='earth'
  // Prefilter the photographic maps, especially for a small rotating Earth.
  // Taking every sample from a 1024px map made coastlines sparkle while dragging.
  const w=n<=48?128:n<=96?256:n<=192?512:W, h=w/2
  const texel=(u,v)=>4*((Math.floor(u*w)&(w-1))+w*clamp(Math.floor((1-v)*h),0,h-1))
  const base=maps[id][w], cloud=maps.earth_clouds?.[w], night=maps.earth_nightmap?.[w]
  const c=Math.cos(spin), s=Math.sin(spin)
  const lx=-axis.x, ly=axis.y
  for(let j=0; j<n; j++){
    // Pixel normals are in the same +Y up space as the WebGL shader.
    const y=1-(2*j+1)/n
    for(let i=0; i<n; i++){
      const x=(2*i+1)/n, nx=x-1, d2=nx*nx+y*y
      if(d2>=1) continue
      const z=Math.sqrt(1-d2), rim=1-z, rim3=rim*rim*rim
      let qx=nx, qy=y, qz=z
      if(earth){
        const t=s*nx+c*y
        qx=c*nx-s*y
        qy=.891*t+.454*z
        qz=.891*z-.454*t
      }
      const u=Math.atan2(qx,qz)/tau+(earth?.81:.5)
      const v=Math.asin(clamp(qy,-1,1))/Math.PI+.5
      const k=texel(u,v), out=(j*n+i)*4
      dst[out+3]=255*Math.min(1,(1-d2)*n*.25)
      if(sun){
        const grain=texel((u%1)*3.74,(v*3.74)%1)
        const edge=rim3*rim
        dst[out]   =base[k]*1.21+.23*base[grain]+255*(.0165+.24*edge)
        dst[out+1] =base[k+1]*1.02+.23*base[grain+1]+255*(-.0155+.27*edge)
        dst[out+2] =base[k+2]*.87+.23*base[grain+2]+255*(-.0775+.18*edge)
        continue
      }
      let shade=0
      if(caster){
        const vx=p.x-caster.x+nx*p.r, vy=caster.y-p.y+y*p.r
        const depth=-(vx*lx+vy*ly)
        if(depth>0){
          const pen=Math.max(.001,depth*solarSlope)
          const side=vx*ly-vy*lx
          const lateral=Math.sqrt(side*side+z*z*p.r*p.r)
          shade=cover(lateral/pen,caster.r/pen)
        }
      }
      const lambert=nx*lx+y*ly, day=Math.pow(Math.max(0,lambert),.56)
      if(earth){
        const mix=smooth(-.15,.18,lambert), light=.48+.74*day
        const mist=cloud[k]*.92/255
        const glow=rim3*(.40+.6*smooth(-.28,.26,lambert))*255
        const air=rim3**4*(.21+.79*day)*255
        for(let channel=0;channel<3;channel++){
          const m=k+channel
          const surface=base[m]*albedo[channel]*(1-mist)+255*mist
          const dark=ambient[channel]*255+surface*.13+night[m]*.93
          const lit=surface*light+dayTint[channel]*255
          dst[out+channel]=(dark+(lit-dark)*mix+haze[channel]*glow+sky[channel]*air)*(1-.94*shade)
        }
      }else{
        const t=smooth(-.09,.12,lambert), light=(.48+.67*day)*t
        dst[out]   =base[k]  *(.18*(1-t)+1.36*light)*(1-.58*shade)+7.14*rim3
        dst[out+1] =base[k+1]*(.23*(1-t)+1.33*light)*(1-.91*shade)+8.16*rim3
        dst[out+2] =base[k+2]*(.32*(1-t)+1.30*light)*(1-.964*shade)+11.48*rim3
      }
    }
  }
  ctx.putImageData(image,0,0)
}

const albedo=[1.02,1.14,1.30], ambient=[.012,.045,.096], dayTint=[.01,.04,.06]
const haze=[.16,.55,.94], sky=[.42,.68,.96]

export function makeFallback(canvas,request) {
  const ctx=canvas.getContext('2d')
  const maps={}, cache={}
  for(const id of layers) cache[id]={sprite:document.createElement('canvas')}
  const reader=document.createElement('canvas')
  reader.width=W;reader.height=H
  const source=reader.getContext('2d',{willReadFrequently:true})
  for(const name of [...layers,'earth_clouds','earth_nightmap']){
    const img=new Image()
    img.onload=()=>{
      const levels={}
      source.imageSmoothingQuality='high'
      for(const w of [128,256,512,W]){
        source.drawImage(img,0,0,w,w/2)
        levels[w]=source.getImageData(0,0,w,w/2).data
      }
      maps[name]=levels
      request()
    }
    img.src=resource('assets/2k_'+(name==='earth'?'earth_daymap':name)+'.jpg')
  }
  return function paint(w,h,bodies,state){
    const dpr=displayScale(w,h,1.5)
    if(canvas.width!==Math.round(w*dpr)) canvas.width=Math.round(w*dpr)
    if(canvas.height!==Math.round(h*dpr)) canvas.height=Math.round(h*dpr)
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    ctx.clearRect(0,0,w,h)
    for(const id of layers){
      const p=bodies[id]
      if(!p || !(p.r>0)) continue
      if(!maps[id] || (id==='earth' && (!maps.earth_clouds || !maps.earth_nightmap))) continue
      const {sprite}=cache[id]
      const spin=id==='earth'?bodies.angle+Math.PI/4:0
      const caster=p===state.target ? state.caster : null
      const n=clamp(8*Math.ceil(p.r*dpr/4),32,id==='sun'?512:384)
      // Translation alone needs only a blit. Repaint the affected surfaces
      // when the illumination, spin, or shadow geometry changes.
      const key=[n,spin]
      if(id!=='sun') key.push(state.axis.x,state.axis.y)
      if(caster) key.push(p.r,p.x-caster.x,p.y-caster.y,caster.r)
      const signature=key.join('/')
      if(signature!==cache[id].signature){
        if(sprite.width!==n || sprite.height!==n) sprite.width=sprite.height=n
        raster(sprite,n,id,spin,p,state.axis,caster,maps)
        cache[id].signature=signature
      }
      ctx.drawImage(sprite,p.x-p.r,p.y-p.r,p.r*2,p.r*2)
    }
  }
}
