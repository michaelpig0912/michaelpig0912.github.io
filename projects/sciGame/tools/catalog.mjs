import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = file=>JSON.parse(readFileSync(new URL('../半導體計劃/'+file,import.meta.url),'utf8'))
const life=read("biology/src/content/catalog.json")
const plan=read("規劃/自然科課程對照.json")
const science=read('biology/src/science/catalog.json').games
assert.equal(science.length,27)
assert.equal(life.games.length,38)
for(const g of science)assert.equal(g.name,plan.units.find(u=>u.id===g.id)?.challenge)
const units = new Map(plan.units.map(u=>[u.id,u]))
const byName = Object.fromEntries(life.units.map(u=>[u.id,u.short]))
const termLabel = {A:'grade7',B:'grade7',C:'grade8',D:'grade8',E:'grade9',F:'grade9',X:'cross'}
const ids = new Set()
export const courses = [...life.games,...science].map(g=>{
  const letter=g.unit[0],u=units.get(g.unit)
  assert(u && termLabel[letter] && !ids.has(g.id),g.id)
  ids.add(g.id)
  const missions = g.missions.map(m=>{
    assert(m.id.slice(0,-1)===g.id && !ids.has(m.id),m.id)
    ids.add(m.id)
    return m.id
  })
  return {id:g.id,course:termLabel[letter],term:letter==='X'?'':'ACE'.includes(letter)?'上學期':'下學期',
    group:g.unit,chapter:byName[g.unit]||u.name,unit:u.name,
    title:g.name,topic:g.tag,hint:g.tease,missions}
})
assert.equal(new Set(courses.map(c=>c.group)).size,plan.units.length)
assert.equal(courses.flatMap(c=>c.missions).length,188)
// Keep every short-edition URL, but list a second edition only once in the gallery.
const classroom=JSON.parse(readFileSync(new URL('../science/src/content/catalog.json',import.meta.url),'utf8'))
const older=new Map(courses.map(game=>[game.title,game]))
export const extra=[]
export const pairs={}
for(const g of classroom.games){
  const u=units.get(g.unit)
  assert(u && termLabel[g.id[0]],g.id)
  const old=older.get(g.name)
  if(old) {
    assert.equal(old.group,g.unit,g.name)
    if(g.id!==old.id)pairs[g.id]=old.id
    continue
  }
  assert(!ids.has(g.id),g.id)
  const ref=courses.find(game=>game.group===g.unit)
  assert(ref,g.unit)
  const missions=g.missions.map(m=>m.id)
  extra.push({...ref,id:g.id,title:g.name,topic:g.tag,hint:g.tease,missions,extended:true})
}
assert.equal(extra.length,27)
assert.equal(Object.keys(pairs).length,27)
export const rows=[...courses,...extra]
for(const g of classroom.games){
 const row=rows.find(c=>c.id===(pairs[g.id]||g.id))
 row.island=g.id
 row.long=g.missions.map(m=>m.id)
 if(g.id[0]==='A'||g.id[0]==='B')assert.deepEqual(row.missions,row.long)
}
assert.equal(new Set(rows.map(g=>g.title)).size,92)
assert.equal(new Set(rows.flatMap(g=>[...g.missions,...g.long])).size,350)
export const directory = 'Arcade.lessons='+JSON.stringify(rows).replaceAll('<','\\u003c')
