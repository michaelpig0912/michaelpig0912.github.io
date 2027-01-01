'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {wire:W,malt:M,mean}=require('../pilot/js/rules.js');
const S=require('../pilot/js/storage.js');
const targets=[[0,1,1,1],[0,0,0,1],[0,1,1,0]];
const key=[1,0,2];
const fresh=()=>({round:0,scores:[],phase:'ready',mark:null,last:null});
function memory() {
  const map=new Map([['original','不變動']]);
  let block=false;
  return {
    map,block(v){block=v;},
    getItem(k){return map.get(k)??null;},
    setItem(k,v){if(block)throw new Error('blocked');map.set(k,v);}
  };
}
test('三張工單 × 三種接法 × 四種輸入逐一核對，錯誤指向第一個反例',()=>{
  let combos=0;
  for(let job=0;job<3;job++)for(let circuit=0;circuit<3;circuit++){
    const rows=W.inspect(job,circuit);
    const actual=targets[key.indexOf(circuit)];
    const first=targets[job].findIndex((v,i)=>v!==actual[i]);
    for(let pair=0;pair<4;pair++){
      const need=targets[job][pair];
      assert.deepEqual(rows[pair],{pair,need,actual:actual[pair],ok:need===actual[pair]});
      combos++;
    }
    const s=W.beginJobs(job);
    W.connect(s,circuit);
    assert.equal(W.grade(s),first<0?'clear':'retry');
    if(first>=0)assert.equal(s.pair,first);
    assert.equal(s.seen,15);
    assert.ok(S.validSave('wire',s));
    assert.equal(W.grade(s),null);
    assert.equal(s.failures[0],first<0?0:1);
  }
  assert.equal(combos,36);
});

test('自由扳開關不扣分，改接線清除舊狀態，不變的接法不能連續扣分',()=>{
  const s=W.beginJobs();
  for(let i=0;i<100;i++)W.testPair(s,i%4);
  assert.equal(s.seen,15);
  assert.deepEqual(s.failures,[0,0,0]);
  assert.equal(W.nextJob(s),false);
  assert.equal(W.grade(s),'retry');
  W.testPair(s,0);assert.equal(W.grade(s),null);
  W.connect(s,1);assert.equal(s.seen,0);
  W.connect(s,0);assert.equal(W.grade(s),null);
  for(let i=0;i<5;i++){
    W.connect(s,i%2?0:2); assert.equal(W.grade(s),'retry');
  }
  assert.equal(W.points(s.failures[0]),20);
  W.connect(s,1);assert.equal(W.grade(s),'clear');
  assert.equal(W.connect(s,2),false);
  assert.ok(W.nextJob(s));assert.equal(s.round,1);
});

test('三種起始順序皆能完成，平均正確，最後一張不能重複交件',()=>{
  for(let plays=0;plays<6;plays++) {
    const s=W.beginJobs(plays);
    assert.equal(s.order[0],plays%3);
    for(let i=0;i<3;i++){
      assert.notEqual(s.wire,key[s.order[i]]);
      for(let n=0;n<i;n++){
        assert.equal(W.grade(s),'retry');
        if(n+1<i)W.connect(s,[0,1,2].find(k=>k!==s.rejected&&k!==key[s.order[i]]));
      }
      W.connect(s,key[s.order[i]]);
      assert.equal(W.grade(s),i<2?'clear':'complete');
      assert.equal(W.nextJob(s),i<2);
    }
    assert.equal(mean(s.failures.map(W.points)),70);
    assert.equal(W.grade(s),null);assert.equal(W.nextJob(s),false);
    assert.equal(S.validSave('wire',s),false);
  }
});

test('跨遊戲、重新開啟、重拉最後一根與整局重來各自保留紀錄',()=>{
  const disk=memory();let db=S.open(()=>disk);
  const data=fresh(),run=M.fresh('classic');
  M.input(run,true);for(let i=0;i<131;i++)M.tick(run);
  M.input(run,false,true);
  data.phase='paused';data.frozen=M.freeze(run);
  db.checkpoint('malt',data);
  const s=W.beginJobs();W.grade(s);db.checkpoint('wire',s);
  db.soundOn(false);
  s.pair=3; data.frozen.events=[];
  db=S.open(()=>disk);
  assert.equal(db.sound,false);
  assert.equal(db.record('wire').save.pair,1);
  assert.deepEqual(M.thaw('classic',db.record('malt').save.frozen),run);
  const resume=db.record('wire').save;
  W.connect(resume,1);W.grade(resume);
  db.checkpoint('wire',resume);
  db=S.open(()=>disk);
  assert.equal(db.record('wire').save.phase,'clear');
  db.checkpoint('malt',null);
  assert.equal(db.record('wire').save.phase,'clear');
  assert.equal(db.complete('malt',52),true);
  assert.equal(db.complete('malt',62,true),true);
  assert.equal(db.complete('malt',47,true),false);
  assert.equal(db.complete('wire',100),true);
  db.checkpoint('wire',W.beginJobs(1));
  db.checkpoint('wire',null);
  db=S.open(()=>disk);
  assert.deepEqual(db.record('malt'),{best:62,last:47,plays:1,save:null});
  assert.deepEqual(db.record('wire'),{best:100,last:100,plays:1,save:null});
  assert.equal(disk.map.get('original'),'不變動');
  assert.ok([...disk.map.keys()].every(k=>k==='original'||k.startsWith(S.prefix)));
});

test('拉斷時記號、鬆手點、重試與前兩根成績在重開後完整',()=>{
  const disk=memory();let db=S.open(()=>disk);
  const state=M.fresh('gourd');M.input(state,true);
  for(let i=0;i<132;i++)M.tick(state);M.input(state,false);
  for(let i=0;i<3;i++)M.tick(state);
  const result=M.report(state,.85);
  const save={round:2,scores:[33,67],phase:'review',last:null,result,mark:.76};
  db.checkpoint('malt',save);db=S.open(()=>disk);
  const resume=db.record('malt').save;
  assert.deepEqual(resume,save);
  assert.ok(resume.result.releases.at(-1)<resume.result.z);
  resume.mark=null;assert.equal(db.record('malt').save.mark,.76);
  db.checkpoint('malt',resume);
  assert.equal(S.open(()=>disk).record('malt').save.mark,null);
});

test('拒絕無效分數、失效模子、亂序事件與錯誤接線，舊存檔不受影響',()=>{
  const disk=memory(); const db=S.open(()=>disk);
  for(const score of [-1,'99',101,NaN,Infinity])assert.throws(()=>db.complete('malt',score));
  for(const overrides of [{round:1},{last:{}},{mark:9},{scores:[1]},{phase:'paused',frozen:{frames:20,events:[[2,1],[1,0]]}},
    {phase:'paused',frozen:{frames:20,events:[[0,1]]}},{phase:'paused',frozen:{frames:999999,events:[]}}]){
    assert.throws(()=>db.checkpoint('malt',{...fresh(),...overrides}));
  }
  for(const overrides of [{order:[1,2,1]},{order:[]},{wire:-1},{pair:5},{round:3},{failures:[0,0,-1]}])
    assert.throws(()=>db.checkpoint('wire',{...W.beginJobs(),...overrides}));
  db.complete('wire',80);
  disk.map.set(S.prefix+'malt','bad JSON');
  const reload=S.open(()=>disk);
  assert.equal(reload.record('malt').save,null);
  assert.equal(reload.record('wire').best,80);
});

test('儲存被拒期間可暫存，恢復後重寫尚未落盤的兩份紀錄',()=>{
  const disk=memory(), db=S.open(()=>disk);
  disk.block(true);db.checkpoint('wire',W.beginJobs());db.complete('malt',55);
  assert.equal(db.writable,false);assert.equal(db.record('malt').last,55);
  disk.block(false);db.soundOn(true);assert.equal(db.writable,true);
  const again=S.open(()=>disk);
  assert.deepEqual(again.record('wire').save,W.beginJobs());
  assert.equal(again.record('malt').best,55);
  const noStorage=S.open(()=>{throw Error('拒絕存取');});
  noStorage.checkpoint('malt',fresh());assert.equal(noStorage.writable,false);
  assert.deepEqual(noStorage.record('malt').save,fresh());
});
