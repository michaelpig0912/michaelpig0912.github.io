import assert from 'node:assert/strict'
import {rows as courses} from '../tools/catalog.mjs'
const names=(prefix,n,digits=1)=>Array.from({length:n},(_,i)=>prefix+String(i+1).padStart(digits,'0'))
const lessons=(letter,n=6)=>names(letter,n).flatMap((id,i)=>[id,letter+String((i+1)*2).padStart(2,'0')])
export const byTerm={
 'grade7-A':names('A',18,2),
 'grade7-B':names('B',20,2),
 grade8:['malt',...lessons('C')],
 'grade8-D':lessons('D'),
 grade9:['E1','E02','E2','E04','wire','E3','E06','E4','E08','E5','E10','orbit','E6','E12'],
 'grade9-F':lessons('F'),
 cross:['tide','fab','compute',...lessons('X',3)]
}
export const shelves={grade7:['A01','A02'],grade8:byTerm.grade8,grade9:byTerm.grade9,cross:byTerm.cross}
export const totals={grade7:38,grade8:25,grade9:26,cross:9}
const name={grade7:'國一',grade8:'國二',grade9:'國三'}
export const named=Object.fromEntries(courses.map(g=>[g.id,g]))
const unit={A02:'1-3 進入實驗室',A15:'5-4 行為與感應',B14:'4-3 生態系',
 malt:'1-1 長度與體積的測量',wire:'4-2 電流',orbit:'7-3 日地月的相對運動'}
export const units=id=>unit[id]||named[id]?.unit
export const termFor=id=>Object.keys(byTerm).find(k=>byTerm[k].includes(id))
export const courseFor=id=>termFor(id).split('-')[0]
export const school=id=>name[courseFor(id)]?name[courseFor(id)]+(/^[BDF]/.test(id)?'下學期':'上學期'):'不分學期'
export const studentGames=Object.values(byTerm).flat()
assert.equal(studentGames.length,98)
assert.equal(new Set(studentGames).size,studentGames.length)
assert.equal(courses.flatMap(g=>g.missions).length,269)
for(const id of studentGames){
 if(!named[id])continue
 assert.equal(named[id].course,courseFor(id))
 assert.equal(named[id].group[0],id[0])
 assert.equal((name[courseFor(id)]||'')+named[id].term||'不分學期',school(id))
}
export const hrefs=p=>p.locator('.launch').evaluateAll(links=>links.map(a=>a.hash.slice(1)))
export async function switchTo(p,term){
 const [grade,target]=term.split('-')
 if(target!==undefined){
   const code=target[0]
   await p.locator('[data-half="'+Number('BDF'.includes(code))+'"]').click()
   await p.locator('#unit').selectOption(target)
 }
 assert.equal(new URL(p.url()).hash,'#'+term)
 assert.equal(await p.locator('#games').getAttribute('data-list'),grade)
 assert.deepEqual(await hrefs(p),byTerm[term])
}
