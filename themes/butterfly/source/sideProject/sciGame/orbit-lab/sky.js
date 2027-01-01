import { cover } from './model.js'
import {resource} from './resources.js'

const pi = Math.PI, tau = pi * 2
const unit = x => Math.max(0, Math.min(1, x))
const mix = (a, b, t) => a + (b - a) * t
function smooth(a, b, v) {
  const f = unit((v - a) / (b - a))
  return f * f * (3 - 2 * f)
}

function surface(canvas) {
  const dpr = window.devicePixelRatio || 1
  const bounds = canvas.getBoundingClientRect()
  const width = Math.round(bounds.width * dpr)
  const height = Math.round(bounds.height * dpr)
  if (!width || !height) return null
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  return canvas.getContext('2d')
}

function layer(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')
}

// Decode once. Only the last requested frame of each canvas needs a repaint.
const waiting = new Map(), discs = new Map()
let texture, loading = true
const moonMap = new Image()
moonMap.onload = moonMap.onerror = () => {
  loading = false
  if (moonMap.naturalWidth) {
    // A filtered source avoids flickering craters in the small phase buttons.
    const map = layer(512, 256)
    map.imageSmoothingQuality = 'high'
    map.drawImage(moonMap, 0, 0, 512, 256)
    try { texture = map.getImageData(0, 0, 512, 256).data } catch { /* use the plain sphere */ }
  }
  discs.clear()
  for (const paint of waiting.values()) paint()
  waiting.clear()
}
moonMap.src = resource('assets/2k_moon.jpg')

// Orthographic view, with selenographic longitude zero at the centre of the disc.
// Cache the sphere normals and map samples separately from the changing light.
function moonDisc(size) {
  if (discs.has(size)) return discs.get(size)
  const ctx = layer(size, size)
  const image = ctx.createImageData(size, size)
  const pixels = new Float32Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = (2 * (i % size) + 1) / size - 1
    const y = (2 * Math.floor(i / size) + 1) / size - 1
    const radius = Math.hypot(x, y)
    const edge = unit((1 - radius) * size / 2 + .5)
    if (!edge) continue
    const z = Math.sqrt(Math.max(0, 1 - radius * radius))
    const u = Math.floor(256 + Math.atan2(x, z) / tau * 512)
    const v = Math.min(255,Math.floor(128 + Math.asin(y) / pi * 256))
    const grey = texture ? texture[(v * 512 + u) * 4] : 169
    pixels[4*i] = x
    pixels[4*i+1] = z
    pixels[4*i+2] = Math.max(.34, Math.min(1.09, (grey + 5) / 192))
    pixels[4*i+3] = edge
  }
  const disc = { ctx, image, pixels }
  if (discs.size >= 8) discs.delete(discs.keys().next().value)
  discs.set(size, disc)
  return disc
}

function moonImage(diameter, phase, shadow, daylight = 0) {
  const size = Math.min(512, Math.max(24, Math.round(diameter)))
  const disc = moonDisc(size)
  const key = [phase, shadow?.x, shadow?.r, shadow?.soft, daylight].join(':')
  if (key === disc.key) return disc.ctx.canvas
  const { ctx, image, pixels } = disc
  const { data } = image, sx = Math.sin(phase), sz = -Math.cos(phase)
  const blur = Math.max(.001, shadow?.soft ?? .18)
  for (let i = 0; i < data.length; i += 4) {
    const edge = pixels[i+3]
    if (!edge) continue
    const x = pixels[i], z = pixels[i+1], albedo = pixels[i+2]
    const dot = x*sx + z*sz
    const sunlit = smooth(-1/size, 1/size, dot)
    // The lunar surface has a much flatter response at full phase than a diffuse sphere.
    const radiance = Math.sqrt(2 * Math.max(dot, 0) / (Math.max(dot, 0) + z + .001))
    const light = sunlit * (.22 + .78 * radiance) * (.83 + .17*z)
    let eclipse = 0
    if (shadow) {
      const y = (2 * Math.floor(i / (size*4)) + 1) / size - 1
      eclipse = cover(Math.hypot(x-shadow.x, y) / blur, shadow.r / blur)
    }
    const umbra = eclipse * eclipse * light
    const lit = light * (1 - eclipse)
    const dark = (1 - sunlit) * (.65 + z * .35)
    data[i]   = albedo * (258*lit + 158*umbra + 35*dark)
    data[i+1] = albedo * (253*lit +  60*umbra + 49*dark)
    data[i+2] = albedo * (238*lit +  38*umbra + 74*dark)
    data[i+3] = 255 * edge * (1 - daylight * (1 - sunlit))
  }
  ctx.putImageData(image, 0, 0)
  disc.key = key
  return ctx.canvas
}

export function drawMoon(canvas, phase) {
  const ctx = surface(canvas)
  if (!ctx) return
  if (loading) waiting.set(canvas, () => drawMoon(canvas, phase))
  const { width, height } = canvas
  const d = Math.min(width, height)
  ctx.clearRect(0, 0, width, height)
  // Small crescent icons need more than one sample across their thinnest edge.
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(moonImage(2*d, phase, null), (width-d)/2, (height-d)/2, d, d)
}

function randomSource(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

function glow(ctx, x, y, radius, rgb, opacity, mid = .2) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgba(${rgb},${opacity})`)
  gradient.addColorStop(.45, `rgba(${rgb},${mid*opacity})`)
  gradient.addColorStop(.73, `rgba(${rgb},${mid*opacity*.21})`)
  gradient.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(x-radius, y-radius, radius*2, radius*2)
}

function circle(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}

function stars(ctx, w) {
  const random = randomSource(2844)
  for (let i = 0; i < w * 1.2; i++) {
    const x = random()*w, y = random()*129
    const size = Math.pow(random(), 7)
    ctx.globalAlpha = (.28 + random()*.65) * (1 - smooth(75, 127, y))
    ctx.fillStyle = random() < .15 ? '#ffe4bc' : '#d5eaff'
    circle(ctx, x, y, .29 + size * .66)
  }
  ctx.globalAlpha = 1
  for (const [a,y,r] of [[.12,43,3.3],[.72,23,2.9],[.83,65,3.6],[.37,76,2.1],[.27,16,2.4]]) {
    const x = a*w
    glow(ctx, x, y, r*2.4, '147,204,255', .6)
    ctx.fillStyle = '#ecfaff'
    ctx.beginPath()
    for (let i=0; i<8; i++) {
      const radius = i%2 ? .65 : r
      ctx.lineTo(x + Math.cos(i*pi/4)*radius*.8, y + Math.sin(i*pi/4)*radius)
    }
    ctx.fill()
  }
}

// Each ridge is anchored at the same valley, with finer broken edges in front.
function pine(path, x, y, h, rand) {
  const spread = h * (.13 + rand()*.09)
  const count = Math.ceil(5 + h * .11)
  const halves = []
  for (const side of [-1, 1]) {
    const outline = []
    for (let j=1; j<=count; j++) {
      const t = j/count, dx = side * spread * Math.pow(t, .78) * (.73 + rand()*.44)
      const top = y - h + h*t*.93
      outline.push([x + dx*.48, top - h*.08], [x + dx, top + rand()*.8], [x + dx*.34, top - h*.035])
    }
    outline.push([x+side*h*.024,y])
    halves.push(outline)
  }
  path.moveTo(x,y-h)
  for (const point of halves[0].concat(halves[1].reverse())) path.lineTo(...point)
  path.closePath()
}

function ridges(w) {
  const rand = randomSource(1357)
  const points = [
    [119,115,120,113,124,129,127,131,135,136,131,124,127,117,123,114,117],
    [122,128,122,127,132,134,138,136,140,143,139,134,132,135,127,124,122],
    [131,135,138,134,137,143,145,149,152,149,144,141,138,132,136,129,126],
    [141,146,149,154,152,155,161,162,164,158,157,151,150,147,143,144,140]
  ]
  return points.map((row, i) => {
    const slope = new Path2D()
    const trees = new Path2D()
    slope.moveTo(-1, 176)
    for (let x=-1; x<=w+1; x++) {
      const t=unit(x/w)*(row.length-1), k=Math.min(row.length-2,Math.floor(t))
      const y=mix(row[k],row[k+1],t-k) + (rand()-.5)*2 + 1.25*Math.sin(x*.23+i)
      slope.lineTo(x, y)
      if (i===2 && rand()<.52) pine(trees, x, y+2, 3+rand()*5, rand)
      if (i===3 && rand()<.45) {
        const side=Math.pow(Math.abs(2*x/w-1), 2)
        pine(trees, x, y+2, 4+rand()*(6+side*27),rand)
      }
    }
    if (i===3) {
      for(const [x,y,h] of [[.035,152,48],[.083,153,35],[.912,154,34],[.973,154,54]]) {
        pine(trees, x*w, y, h, rand)
      }
    }
    slope.lineTo(w+1,176)
    slope.closePath()
    return {slope, trees}
  })
}

const landscapes = new WeakMap()
function scenery(canvas, scale, w) {
  let scene = landscapes.get(canvas)
  if (!scene || scene.width !== canvas.width || scene.height !== canvas.height) {
    const layerCtx = layer(canvas.width, canvas.height)
    layerCtx.scale(scale,scale)
    stars(layerCtx,w)
    scene = { width:canvas.width, height:canvas.height, field:layerCtx.canvas, layers:ridges(w) }
    landscapes.set(canvas,scene)
  }
  return scene
}

function atmosphere(ctx,w,scene,day,twilight,sunX) {
  const color = (night, dusk, noon) => {
    const channels = [16,8,0].map(shift => {
      const channel = rgb => (rgb >> shift) & 255
      return Math.round(mix(mix(channel(night),channel(dusk),twilight),channel(noon),day))
    })
    return 'rgb(' + channels.join(',') + ')'
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 147)
  sky.addColorStop(0,   color(0x050e2b,0x132962,0x1964b1))
  sky.addColorStop(.39, color(0x102755,0x665a8e,0x459dde))
  sky.addColorStop(.65, color(0x244477,0xc4818e,0x83c9ee))
  sky.addColorStop(.82, color(0x506389,0xffaf75,0xb1dcf4))
  sky.addColorStop(1,   color(0xd08f80,0xffde96,0xffeed0))
  ctx.fillStyle = sky
  ctx.fillRect(0,0,w,175)
  glow(ctx,w*.46,151,73,'255,163,103',.28*(1-day))
  glow(ctx,sunX,124,118,'255,184,94',twilight*.7*(1-day))
  ctx.globalAlpha = (1-day)*(1-.84*twilight)
  ctx.drawImage(scene.field,0,0,w,175)
  ctx.globalAlpha = 1
  return [
    color(0x394976,0xad6775,0x88aecd), color(0x253663,0x774969,0x577fa5),
    color(0x102246,0x3b3053,0x355b79), color(0x050e22,0x17162e,0x123744)
  ]
}

function sun(ctx, x, y, r, shadow, covered) {
  const total = smooth(.83,1,covered)
  glow(ctx,x,y,r*4.8,'255,214,133',.57*(1-total))
  glow(ctx,x,y,r*2.9,'255,246,197',.74*(1-total))
  if (total) {
    glow(ctx,x,y,r*2.5,'196,232,255',total,.83)
    const random = randomSource(117)
    ctx.save()
    ctx.translate(x,y)
    for (let i=0;i<180;i++) {
      ctx.rotate(tau/180)
      ctx.fillStyle = `rgba(237,247,255,${total*.12*random()})`
      ctx.beginPath()
      ctx.moveTo(r*.93,-2)
      ctx.lineTo(r*(1.12+random()*.77),0)
      ctx.lineTo(r*.93,2)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.save()
  ctx.beginPath()
  ctx.arc(x,y,r,0,tau)
  ctx.clip()
  ctx.fillStyle = '#081527'
  ctx.fillRect(x-r,y-r,2*r,2*r)
  const disc = ctx.createRadialGradient(x,y,0,x,y,r)
  disc.addColorStop(0,'#ffffff')
  disc.addColorStop(.79,'#fff6c4')
  disc.addColorStop(1,'#ffca68')
  ctx.fillStyle=disc
  ctx.beginPath()
  ctx.rect(x-r,y-r,2*r,2*r)
  if (shadow) {
    ctx.moveTo(x+(shadow.x+shadow.r)*r,y)
    ctx.arc(x+shadow.x*r,y,r*shadow.r,0,tau)
  }
  ctx.fill('evenodd')
  ctx.restore()
}

export function drawSky(canvas, state) {
  const ctx = surface(canvas)
  if (!ctx) return
  if (loading) waiting.set(canvas, () => drawSky(canvas, state))
  const scale=canvas.height/175, w=canvas.width/scale
  const scene=scenery(canvas,scale,w)
  const { sunAlt, sunSide=1, moonAlt, moonSide=1, phase, solar, lunar } = state
  const covered = solar && sunAlt>0 ? state.solarCover ?? cover(solar.x, solar.r) : 0
  const light = 1 - smooth(.68, 1, covered)
  const day = smooth(-.045,.36,sunAlt)*light
  const twilight = smooth(-.32,-.02,sunAlt)*light
  const position = (angle,side) => ({
    x:w*(.5 + .308*side*Math.cos(Math.max(0,angle))),
    y:108 - 65*angle/(pi/2)
  })
  const s=position(sunAlt,sunSide), m=position(moonAlt,moonSide)
  const r=Math.min(25,w*.115)
  ctx.save()
  ctx.scale(scale,scale)
  const colors=atmosphere(ctx,w,scene,day,twilight,s.x)
  if (moonAlt>0 && !(solar && sunAlt>0)) {
    const amount=(1-Math.cos(phase))/2
    const umbra=lunar ? cover(Math.abs(lunar.x),lunar.r) : 0
    const strength=amount*(1-umbra*.8)*(1-day*.88)
    glow(ctx,m.x,m.y,r*4,'117,183,255',.44*strength)
    glow(ctx,m.x,m.y,r*1.95,'219,235,255',.79*strength,.69)
    const d=2*r
    ctx.drawImage(moonImage(d*scale,phase,lunar,twilight),m.x-r,m.y-r,d,d)
  }
  // Only an explicit solar event may cover the sun, even at new moon.
  if (sunAlt>0) sun(ctx,s.x,s.y,r,solar,covered)
  scene.layers.forEach(({slope,trees},i) => {
    ctx.fillStyle = colors[i]
    ctx.fill(slope)
    ctx.fill(trees)
  })
  ctx.restore()
}
