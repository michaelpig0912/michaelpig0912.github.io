'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const games=require('../biology/src/games.json');
const rules=require('../pilot/js/rules.js');
const {wire:W,malt:M}=rules;
const Bio=require('../pilot/js/bio-state.js');
const S=require('../pilot/js/storage.js');
const H=require('../pilot/js/hub.js');
function setup(){
  const data=new Map();let locked=false;
  const disk={getItem:k=>data.get(k),setItem:(k,v)=>{if(locked)throw Error('full');data.set(k,v);}};
  const load=()=>S.open(()=>disk);
  return {load,data,block:flag=>{locked=flag;},db:load()};
}
const sample=(state=null,result='')=>({v:1,frame:{state,notice:{text:result,tone:'tip'}},seed:1,paused:false,result,marker:null});
const scope={x:-13,y:15,power:1,scope:1,focus:61,light:66,shots:2,draw:[0,2],captured:false,help:true};
const bud={x:0,lag:0,light:0,changes:0};
const pond={days:[{v:[55,14,86],change:0},{v:[61.12,11.8,52.7],change:-1}],
  ghost:[{v:[55,14,86],change:0}],auto:false,fast:false,at:1};
const models={
  A02a:scope,A02b:{...scope,help:false},A02c:{a:-135,b:5,match:true},A02d:{...scope,captured:true},
  B14a:{t:21,slot:1,shots:[true,false],auto:true,slow:false,trail:[1,2]},
  B14b:pond,B14c:{...pond,auto:true},B14d:{i:4,resource:true,mix:true,before:true,after:true,notes:[-1,2],done:[1]},
  A15a:{buds:[bud,{...bud,lag:-1,light:-1,changes:1}],old:[bud],aim:1,test:0,power:48,auto:false},
  A15b:{kind:1,interval:3,on:true,shots:3,done:[0,2],ref:false},
  A15c:{cover:0,water:1,sun:2,visits:[1,1],old:-1,route:[1,2],history:[[1,2],[1]],auto:true}
};
const maltSave=()=>({round:0,scores:[],phase:'ready',mark:null,last:null});
test('五款遊戲所有選項都能直接啟動，29 個位置各自獨立',()=>{
  const {db}=setup(),hub=H.create(games,rules,db);
  assert.equal(hub.order.length,5);
  assert.equal(new Set([...hub.routes.values()].map(r=>r.slot)).size,29);
  assert.deepEqual(new Set(hub.routes.keys()),new Set(S.slots));
  assert.equal(hub.routes.size,S.slots.length);
  assert.deepEqual(Bio.missions,games.flatMap(g=>g.missions.map(m=>m.id)));
  for(const key of S.slots)assert.equal(hub.route(key),key);
  for(const key of ['hall','__proto__','constructor','toString','B14e','malt/foo','A15a/free/','wire/'])assert.equal(hub.route(key),null);
  assert.equal(hub.route('A02'),'A02a');
  assert.equal(hub.route('B14'),'B14a');
  assert.equal(hub.route('A15'),'A15a');
  const trial=H.create(games,rules,db,{trial:true,first:'wire'});
  assert.deepEqual(trial.order,['wire','malt']);
  assert.deepEqual([...trial.routes.keys()],['wire','malt']);
  assert.equal(trial.route('B14a'),null);
  assert.equal(trial.route('wire/lamp'),null);
});
test('所有生物任務、自由探索、記號、提示和中途狀態都能重開',()=>{
  const {db,load}=setup(),expect=new Map();
  for(const [i,slot] of Bio.slots.entries()){
    const s=sample(models[slot.slice(0,4)]);
    s.seed=i+3;s.marker=sample().frame;s.paused=i%2===0;s.frame.notice.text=slot;
    db.saveBio(slot,s);expect.set(slot,structuredClone(s));
    s.seed=9999;s.marker=null;
  }
  const restored=load();
  for(const [slot,value] of expect){
    assert.deepEqual(restored.record(slot).save,value);
    assert.equal(restored.summary(slot).plays,0);
    const copy=restored.record(slot).save;
    copy.frame.state=null;
    assert.deepEqual(restored.record(slot).save,value);
  }
});
test('大廳能接回進行中的關卡，切換情境或重來只影響指定位置',()=>{
  const {db,load}=setup();
  db.saveBio('B14c',sample(models.B14c));
  db.saveBio('B14a/free',sample(models.B14a));
  db.saveBio('B14b',sample(pond,'完成'),{won:true,found:['branch','B14c']});
  db.saveBio('A15a',sample(models.A15a));
  const next=load(),hub=H.create(games,rules,next);
  assert.equal(hub.recent(),'A15');
  assert.equal(hub.latest('B14').slot,'B14a/free');
  assert.ok(hub.cleared('B14c'));
  assert.equal(next.summary('B14c').plays,0);
  next.checkpoint('B14a/free',null);
  assert.equal(hub.latest('B14').slot,'B14c');
  assert.deepEqual(next.record('B14c').save.frame.state,models.B14c);
  assert.deepEqual(next.record('A15a').save.frame.state,models.A15a);
});
test('兩種水蚤發現可顛倒順序；重載、自由探索、重玩與保留收藏',()=>{
  for(const reverse of [false,true]){
    const {load,db}=setup();
    const photo=id=>db.saveBio(id,sample(models.A02d,'拍到全身'),{won:true});
    const eat=id=>db.saveBio(id,sample(models.B14a),{found:['feeding','unknown']});
    photo('A02d/free');eat('B14a/free');
    assert.deepEqual(db.discoveries(),{photo:false,feeding:false,reunion:false});
    if(reverse)photo('A02d');else eat('B14a');
    assert.equal(db.discoveries().reunion,false);
    if(reverse)eat('B14a');else photo('A02d');
    photo('A02d');
    const again=load();
    assert.deepEqual(again.discoveries(),{photo:true,feeding:true,reunion:true});
    assert.deepEqual(again.summary('B14a').found,['feeding']);
    assert.equal(again.summary('A02d').plays,1);
    again.checkpoint('A02d',null);
    assert.ok(load().discoveries().reunion);
    again.saveBio('A02d',sample(models.A02d,'再來'),{won:true});
    assert.equal(load().summary('A02d').plays,2);
  }
});
test('原味和小葫蘆重播各自的按住事件，整局成績與標記不變',()=>{
  const {db,load}=setup();
  db.complete('malt',82);db.checkpoint('malt',{...maltSave(),round:1,scores:[69],mark:3.3});
  for(const [i,mold] of ['classic','gourd'].entries()){
    const active=M.fresh(mold);M.input(active,true);
    for(let f=0;f<48*(i+1);f++)M.tick(active);
    const frozen={frames:active.frames,events:[...active.events,[active.frames,-1]]};
    db.checkpoint('malt/'+mold,{...maltSave(),phase:'paused',mark:i+1,frozen});
    M.input(active,false,true);
    assert.deepEqual(M.thaw(mold,load().record('malt/'+mold).save.frozen),active);
  }
  const again=load();
  assert.equal(again.record('malt').best,82);
  assert.equal(again.record('malt').save.mark,3.3);
  assert.equal(again.record('malt/classic').save.mark,1);
  assert.equal(again.record('malt/gourd').save.mark,2);
  const active=M.fresh('gourd');M.input(active,true);
  while(active.status==='pulling')M.tick(active);
  const broken={...maltSave(),phase:'review',result:M.report(active,null)};
  assert.ok(S.validSave('malt/gourd',broken));
  assert.ok(!S.validSave('malt/classic',broken));
  assert.ok(!S.validSave('malt/gourd',{...maltSave(),round:1,scores:[68]}));
});
test('單張工單不能串錯，練習完成時保留另外兩張和整局進度',()=>{
  const {db,load}=setup(),journey=W.beginJobs(2);
  W.connect(journey,2);W.grade(journey);W.nextJob(journey);db.checkpoint('wire',journey);
  for(const [i,job] of W.jobs.entries()){
    const run=W.beginJobs(i);W.testPair(run,i+1);
    db.checkpoint('wire/'+job.id,run);
    assert.throws(()=>db.checkpoint('wire/'+job.id,W.beginJobs((i+1)%3)));
  }
  db.complete('wire/lamp',70);
  const again=load();
  assert.deepEqual(again.record('wire').save,journey);
  assert.equal(again.record('wire/bell').save.pair,1);
  assert.equal(again.record('wire/safe').save.pair,2);
  assert.deepEqual(again.record('wire/lamp'),{plays:1,last:70,best:70,save:null});
});
test('舊雙款存檔原樣保留，損壞的生物狀態不影響其他關卡或完成紀錄',()=>{
  const {data,load}=setup();
  const old={best:72,last:61,plays:9,save:maltSave()};
  data.set(S.prefix+'malt',JSON.stringify(old));
  data.set(S.prefix+'B14b',JSON.stringify({plays:3,save:sample({...pond,days:[]})}));
  data.set(S.prefix+'A02c','{壞掉');
  data.set(S.prefix+'B14a',JSON.stringify({save:sample(models.B14a)}));
  const db=load();
  assert.deepEqual(db.record('malt'),old);
  assert.equal(db.record('B14b').save,null);
  assert.equal(db.summary('B14b').plays,3);
  assert.equal(db.record('A02c').save,null);
  assert.deepEqual(db.record('B14a').save.frame.state,models.B14a);
  for(const slot of Bio.slots){
    assert.throws(()=>db.saveBio(slot,sample({bad:true})));
    assert.throws(()=>db.saveBio(slot,{...sample(),marker:'broken'}));
    assert.throws(()=>db.saveBio(slot,{...sample(),seed:0}));
  }
  assert.throws(()=>db.checkpoint('__proto__',null));
  assert.throws(()=>db.complete('A02b',99));
});
test('瀏覽器暫時禁止寫入時保留五款進度，恢復後一次補寫',()=>{
  const {db,block,load}=setup();
  block(true);
  db.checkpoint('malt',maltSave());db.checkpoint('wire',W.beginJobs(1));
  for(const id of ['A02d','A15c','B14b'])db.saveBio(id,sample(models[id]));
  assert.equal(db.writable,false);
  assert.equal(db.flush(),false);
  block(false);assert.equal(db.flush(),true);
  const reread=load();
  for(const id of ['malt','wire','A02d','A15c','B14b'])assert.deepEqual(db.record(id),reread.record(id));
});
test('其他分頁的紀錄能更新大廳，避免蓋掉當前進行中的畫面',()=>{
  const {db,load}=setup(),other=load();
  other.checkpoint('wire',W.beginJobs());
  assert.equal(db.refresh(S.prefix+'wire','wire'),false);
  assert.equal(db.refresh(S.prefix+'wire','malt'),true);
  assert.deepEqual(db.record('wire').save,W.beginJobs());
  assert.equal(db.refresh('other',null),false);
});

test('舊分頁的接線、重開或較低分數，不會沖掉另一分頁已完成的 100 分',()=>{
  const {db,load}=setup(),b=load(),c=load();
  db.complete('wire',100);
  const job=W.beginJobs();
  W.testPair(job,2);
  assert.equal(b.checkpoint('wire',job),false);
  assert.equal(b.conflicted('wire'),true);
  assert.equal(b.checkpoint('wire',null),false);
  assert.equal(c.complete('wire',40),false);
  b.soundOn(false);b.flush();c.flush();
  assert.deepEqual(load().record('wire'),{plays:1,best:100,last:100,save:null});
  b.accept('wire');
  assert.equal(b.conflicted('wire'),false);
  assert.equal(b.checkpoint('wire',job),true);
  assert.equal(load().record('wire').best,100);
  assert.equal(load().record('wire').save.pair,2);
});
test('同關並行時不覆蓋新發現，不同關互不干擾，斷寫後也檢查版本',()=>{
  const {db,block,load}=setup(),b=load(),c=load();
  db.saveBio('A02d',sample(models.A02d,'已拍到'),{won:true});
  assert.equal(b.refresh(S.prefix+'A02d','A02d'),false);
  assert.equal(b.conflicted('A02d'),true);
  assert.equal(b.saveBio('A02d',sample(scope)),false);
  b.saveBio('B14a',sample(models.B14a),{found:['feeding']});
  b.accept('A02d');
  assert.equal(b.discoveries().reunion,true);
  assert.equal(load().discoveries().reunion,true);
  block(true);c.checkpoint('malt',maltSave());block(false);
  db.complete('malt',87);
  c.flush();
  assert.ok(c.conflicted('malt'));
  assert.equal(load().record('malt').best,87);
});
test('完成的單關不會代替整局起點，有未完成進度則優先接續',()=>{
  const {db}=setup(),hub=H.create(games,rules,db);
  db.complete('wire/safe',100);
  assert.equal(hub.latest('wire').slot,'wire');
  assert.equal(hub.recent(),'wire');
  db.complete('malt/gourd',88);
  assert.equal(hub.latest('malt').slot,'malt');
  db.checkpoint('wire/lamp',W.beginJobs(2));
  assert.equal(hub.latest('wire').slot,'wire/lamp');
  db.checkpoint('wire',W.beginJobs(1));
  assert.equal(hub.latest('wire').slot,'wire');
  db.complete('wire',80);
  assert.equal(hub.latest('wire').slot,'wire/lamp');
});
test('通關前的記號和舊的通關結果分開保存，回到記號後保留收藏',()=>{
  const {db,load}=setup(),s=sample(models.A02d,'拍照完成');
  s.marker={...sample(scope).frame,result:''};
  s.credited=true;
  db.saveBio('A02d',s,{won:true});
  const earlier={...s,result:s.marker.result,frame:s.marker};
  db.saveBio('A02d',earlier);
  const again=load();
  assert.equal(again.record('A02d').save.result,'');
  assert.equal(again.discoveries().photo,true);
  assert.equal(again.summary('A02d').plays,1);
  assert.ok(!Bio.validSave('A02d',{...s,marker:{...s.marker,result:{}}}));
  assert.ok(!Bio.validSave('A02d',{...s,credited:'yes'}));
});

test('已清空的測試局不會蓋過接續中的遊戲或新訪客的預設起點',()=>{
  const {db}=setup(),hub=H.create(games,rules,db);
  db.checkpoint('A02a',null);assert.equal(hub.recent(),'malt');
  db.checkpoint('wire',W.beginJobs(1));
  db.checkpoint('B14d',null);assert.equal(hub.recent(),'wire');
});
