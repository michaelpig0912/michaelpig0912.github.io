'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {units,games,pilot,pairs,codeMap,integration}=require('../規劃/自然科課程對照.json');
const missions=games.flatMap(g=>g.missions);
const ids=items=>items.map(i=>i.id);
function unique(list) {
  assert.equal(new Set(list).size,list.length,'編號不可重複');
  return new Set(list);
}

test('六學期的主題和國一任務保留原編號',()=>{
  unique(ids(units));
  for(const term of ['七上','七下','八上','八下','九上','九下','跨年級']){
    assert.equal(units.filter(u=>u.term===term).length,term==='跨年級'?3:6);
  }
  for(const [prefix,n,m] of [['A',18,51],['B',20,56]]){
    const list=games.filter(g=>g.id.startsWith(prefix));
    assert.deepEqual(ids(list),Array.from({length:n},(_,i)=>prefix+String(i+1).padStart(2,'0')));
    assert.equal(list.flatMap(g=>g.missions).length,m);
  }
  for(const g of games){
    assert.ok(units.some(u=>u.id===g.unit&&u.id[0]===g.id[0]));
    assert.ok(g.missions.length&&g.missions.every(m=>m.id.slice(0,3)===g.id&&m.move&&m.check));
  }
  unique(ids(missions));
});

test('領綱代碼去重，分開核對既有任務和待設計主題',()=>{
  assert.equal(unique(ids(codeMap)).size,226);
  const counts={'生物':54,'物理':58,'化學':60,'地球科學':40,'跨科':20};
  for(const [field,count] of Object.entries(counts)){
    assert.equal(codeMap.filter(c=>c.fields.includes(field)).length,count,field);
  }
  assert.deepEqual(ids(codeMap.filter(c=>c.fields.length>1)),['Ma-Ⅳ-5','Mb-Ⅳ-2']);
  const planned=units.filter(u=>u.codes);
  const pending=unique(planned.flatMap(u=>u.codes));
  assert.equal(pending.size,172);
  assert.equal(missions.filter(m=>m.codes.length).length,96);
  for(const m of missions)for(const c of m.codes){
    assert.ok(codeMap.some(i=>i.id===c&&i.missions?.includes(m.id)),m.id+' '+c);
  }
  for(const c of codeMap){
    assert.ok(c.title&&c.units.length&&c.fields.length&&c.page>=26&&c.page<=35,c.id);
    if(c.missions){
      assert.ok(c.evidence&&c.missions.length&&!pending.has(c.id),c.id);
      const matching=missions.filter(m=>m.codes.includes(c.id));
      assert.deepEqual(ids(matching).sort(),[...c.missions].sort(),c.id);
      const related=games.filter(g=>g.missions.some(m=>c.missions.includes(m.id)));
      assert.deepEqual(new Set(related.map(g=>g.unit)),new Set(c.units),c.id);
    }else{
      assert.deepEqual(c.units,ids(planned.filter(u=>u.codes.includes(c.id))),c.id);
    }
  }
});

test('試玩各連回唯一原站，接入的六個任務、補齊五個和跨年級連結都存在',()=>{
  for(const [journey,total] of [['一粒沙的千層樓',8],['算到盡頭',7]]){
    const list=pairs.filter(p=>p.journey===journey);
    assert.deepEqual(list.map(p=>p.station),Array.from({length:total},(_,i)=>i+1));
  }
  assert.equal(unique(pairs.flatMap(p=>[p.life,p.stage])).size,30);
  assert.deepEqual(pairs.filter(p=>p.pilot).map(p=>p.pilot),ids(pilot));
  assert.deepEqual(integration.pilotGames,ids(pilot));
  assert.deepEqual(pilot.map(p=>p.entry),['index.html#malt','index.html#wire']);
  const first=integration.firstBioMissions,next=integration.nextBioMissions;
  assert.equal(first.length,6);
  assert.equal(next.length,5);
  const batch=games.filter(g=>['A02','B14','A15'].includes(g.id));
  assert.deepEqual(unique([...first,...next]),new Set(ids(batch.flatMap(g=>g.missions))));
  assert.ok(ids(games).includes(integration.classroomGame));
  const known=unique(ids([...units,...missions,...pilot]));
  const targets=[...units,...pilot].flatMap(u=>u.related||[]);
  for(const id of [...targets,...integration.suggestedBridges.flatMap(s=>s.items)]){
    assert.ok(known.has(id),id);
  }
});
