// Exercise the same formula functions that drive the browser, without a second game engine.
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {courses} from '../tools/catalog.mjs'
const {outputFiles}=await build({
 stdin:{contents:courses.filter(g=>!/^[AB]/.test(g.id)).map(g=>'export * from "./'+g.id+'"').join('\n'),
    resolveDir:resolve('半導體計劃/biology/src/science'),loader:'ts'},
 bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',
 define:{'process.env.NODE_ENV':'"production"'}
})
const mod={exports:{}}
Function('require','module','exports',outputFiles[0].text)(createRequire(import.meta.url),mod,mod.exports)
const lab=mod.exports
const same=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' ≠ '+y)
const sum=arr=>arr.reduce((a,b)=>a+b,0)
const different=arr=>new Set(arr).size===arr.length
const range=n=>Array.from({length:n},(_,i)=>i)
const variants=[...range(1000).map(i=>i+1),99997,99998,99999]
for(const seed of variants){
 for(const [index,part] of ['a','b','c'].entries()){
  const samples=lab.metalsAt(seed,index)
  assert.equal(samples.length,index+1)
  assert.ok(different(samples.map(x=>x.material)))
  for(const m of samples){
    same(m.mass/m.volume,[2.7,7.9,8.9][m.material])
    assert(m.start+m.volume<=60&&m.volume>0)
  }
  const echo=lab.mountains(seed,part)
  echo.targets.forEach((target,i)=>{
    same(2*target/echo.v,echo.times[i]/10)
    assert(Number.isInteger(target)&&target>0&&target<=400)
  })
  const f=(index===2?12:10)+2*((seed-1)%3)
  const u=(index===0?2:1.5)*f,v=(index===0?2:3)*f
  assert(u+v<=74)
  assert(lab.optics(f,u,v).clear)
  assert(!lab.optics(f,u,v+1).clear)
  same(1/u+1/v,1/f)
  same(lab.optics(f,u,v).magnification,v/u)
  const weather=1+.1*((seed-1)%3)
  const ice=lab.melt(index===1?1:2,index===0?0:1,12,weather)
  assert(ice.loss<=[60,50,25][index])
  const cups=lab.cupsFor(seed,part)
  assert(different(cups)&&cups.length===(index===2?4:2))
  const [left,right]=lab.timetables(seed,part)
  assert.equal(left+right,index===2?70:60)
  assert(left>0&&right>0)
  const load=120+((seed-1)%3)*40,h=2+(seed-1)%3,n=[1,2,4][index]
  const lift=lab.tackle(load,h,n)
  same(load*h,lift.work)
  same(lift.work,lift.force*lift.length)
  assert(lift.length<=16&&lift.force%10===0)
  const c=lab.faultInfo(part,seed)
  for(let i=0;i<2;i++){
    const [current,lamp,wire]=c.lines[i]
    same(lamp+wire,c.voltage)
    same(current,c.leg===i?0:c.voltage/6)
    if(i===c.leg)same(c.lines[i][c.part],c.voltage)
  }
  const travel=6+2*((seed-1)%3),mass=index===2?2:1
  let motion=lab.advance({x:0,v:0},2,mass)
  for(let j=1;j<travel*mass/2;j++)motion=lab.advance(motion,0,mass)
  assert.deepEqual(lab.advance(motion,-2,mass),{x:travel,v:0})
  const boundary=lab.boundaries(seed,part)
  assert.equal(boundary.answer.filter(x=>x===3).length,index===2?1:0)
  const lunar=lab.phaseAt(part,seed)
  assert(lunar>=0&&lunar<8&&Number.isInteger(lunar))
  const map=lab.radar(seed,part)
  assert.equal(map.frames.at(-1)*2-map.frames.at(-2),map.next)
  assert([...map.frames,map.flood,map.next].every(x=>x>=0&&x<25))
  const tide=lab.tidePlan(seed,part)
  for(const t of [tide.low-1,tide.low+11]){
    assert(t>=0&&t<=22&&tide.peak(t)<tide.rock)
    same(tide.at(t),tide.at(t+2))
  }
  assert(tide.peak(tide.low+5)>=tide.rock)
  const school=lab.storm(part,seed)
  const land=index===2?[1,1,1,1,2,2,3,3]:[1,1,1,1,1,2,index?3:0,index?3:0]
  const campus=lab.retention(land,school.rain)
  assert(campus.costs<=school.budget&&campus.overflow<=2)
  if(index===1)assert(campus.shade>=25)
  if(index===2)assert(campus.emissions<=22)
  const grid=lab.gridPlan(seed,part)
  const water=[0,3,3],gas=grid.net.map((x,j)=>x-water[j])
  assert(gas.every(x=>x>=0&&x<=6))
  if(index===2)assert(sum(water)*3+sum(gas)*2<=grid.priceLimit&&sum(gas)<=grid.carbonLimit)
  assert(grid.need.every((x,j)=>x===grid.sun[j]+gas[j]+water[j]))
 }
 for(const d of [1,1.2])for(let n=0;n<=6;n++){
  const {mass,litres,draft}=lab.waterline(n,d)
  same(mass,litres*d)
  same(draft*5,litres)
  assert(Number.isInteger(draft)&&draft<=48)
 }
 for(const gas of [false,true])for(let x=1;x<=10;x++){
   const energy=lab.conversion(seed,gas,x)
   same(energy.product+energy.loss1+energy.loss2,x)
   same(energy.product,energy.electric*.8)
 }
 const hi=lab.demand(seed,'c',0),lo=lab.demand(seed,'c',1)
 same(hi.budget,lo.budget)
 assert(hi.power[1]+100>hi.cap&&lo.power[1]+100<=lo.cap)
 const years=lab.calendar(seed)
 assert.equal(years.filter(r=>r.gap<0).length,1)
 assert(years.every(r=>r.bird-r.insects===r.gap&&[0,6].some(n=>Math.abs(r.gap-n)<=2)))
}
for(let n=0;n<8;n++){
 const coords=lab.moonFace(n,1).slice(1,-1).split('L').map(p=>p.split(',').map(Number))
 const area=Math.abs(sum(coords.map(([x,y],i)=>{
   const [u,v]=coords[(i+1)%coords.length]
   return x*v-y*u
 })))/2
 assert(Math.abs(area/Math.PI-(1-Math.cos(n*Math.PI/4))/2)<.001)
}
for(const i of [0,1])for(const k of [0,1]){
 assert.equal(lab.direction(i,k),i===k?-1:1)
 assert.equal(lab.direction(i,1-k),-lab.direction(i,k))
}
for(const pack of [0,1,2])for(const shade of [0,1])for(const w of [1,1.1,1.2]){
 let prev=lab.melt(pack,shade,0,w)
 for(let m=1;m<=12;m++){
   const v=lab.melt(pack,shade,m,w)
   assert(v.temp>=prev.temp&&v.loss>=prev.loss)
   assert(v.loss<=100&&v.loss>=0&&(v.loss===0||v.temp===0))
   prev=v
 }
}
for(const seed of [1,2,3,4,5,6,7,8,9,10,11,12]){
 for(const a of ['a','b','c']){
  const tide=lab.tidePlan(seed,a)
  for(let t=0;t<=22;t++)same(tide.peak(t),Math.max(...range(201).map(i=>tide.at(t+i/100))))
 }
}
assert.equal(lab.bondKind('CCO'),lab.bondKind('OCC'))
assert.notEqual(lab.bondKind('COC'),lab.bondKind('OCC'))
console.log('✓ '+variants.length+' 種起始情境，八個月相的照明面積、整段潮窗、能量與力學等模型核對完成。')
