'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {malt:M,mean}=require('../pilot/js/rules.js');
const store=require('../pilot/js/storage.js');

function make(mold='classic') {
  const s=M.fresh(mold);
  M.input(s,true);
  return s;
}
function advance(s,n) {
  for(let i=0;i<n;i++)M.tick(s);
  return s;
}
function pull(fn,mold='classic',mark=null) {
  const s=make(mold);
  while(s.status==='pulling'&&s.frames<=3901) {
    M.input(s,fn(s.frames,s));
    M.tick(s);
  }
  const r=M.report(s,mark);
  assert.equal(r.fit,M.score(s));
  assert.ok(store.validTrace(r));
  return r;
}
const steady=f=>f<120||f>=180&&(f-180)%60<27;

test('待機不會自己拉，結束後不再接收按鍵或重複鬆手',()=>{
  const s=M.fresh('classic');
  advance(s,30); assert.equal(s.frames,0);
  M.input(s,true); advance(s,145);const trace=M.report(s);
  M.input(s,false);M.input(s,true);advance(s,45);
  assert.deepEqual(M.report(s),trace);
  assert.equal(trace.time,2.233);assert.equal(trace.fit,10);
  assert.equal(trace.releases.length,0);assert.equal(trace.endAction,'hold');
  assert.doesNotMatch(M.feedback(trace)[0],/鬆手後/);
});

test('第 132 幀鬆手，第 134 幀才拉斷。鬆手點早於斷點',()=>{
  const trace=pull(f=>f<132);
  assert.ok(trace.broke);
  assert.equal(trace.time,2.233);
  assert.equal(trace.releases.length,1);
  assert.ok(trace.releases[0]<trace.z);
  assert.match(M.feedback(trace)[0],/鬆手後/);
  assert.equal(trace.endAction,'release');
});

test('放掉又按下，或因暫停中斷，不當成玩家放開後斷糖',()=>{
  const held=pull(f=>f<126||f>=132);
  assert.ok(held.broke); assert.equal(held.endAction,'hold');
  assert.doesNotMatch(M.feedback(held)[0],/鬆手後/);
  const s=advance(make(),132);
  M.input(s,false,true);advance(s,6);
  const interrupted=M.report(s);
  assert.equal(interrupted.releases.length,0);
  assert.equal(interrupted.interrupted.length,1);
  assert.match(M.feedback(interrupted)[0],/中斷/);
});

test('留下、移動、略過記號都不會改變物理與分數',()=>{
  for(const mold of ['classic','gourd']) {
    const base=pull(steady,mold);assert.equal(base.broke,false);
    assert.equal(base.samples.length,261);
    for(const mark of [0,.86,2.3,4.15,5.2]){
      assert.deepEqual(pull(steady,mold,mark),{...base,intent:mark});
    }
  }
});

test('結算只並列記號前後的鬆手點，不猜測最接近的一次就是玩家的意圖',()=>{
  const releases=[.8,.9,1.2,2.2,3.2,3.4,3.6,4.1,4.5];
  assert.deepEqual(M.around(releases,.85),[.8,.9]);
  assert.deepEqual(M.around(releases,0),[.8]);
  assert.deepEqual(M.around(releases,5.2),[4.5]);
  assert.deepEqual(M.around(releases,.9),[.9]);
  assert.deepEqual(M.around(releases,null),[]);
  assert.deepEqual(M.around([],1),[]);
  assert.equal(M.position(2.6),'50%');
  const trace=pull(f=>f<132);
  assert.notEqual(M.position(trace.releases.at(-1)),M.position(trace.z));
});

test('小葫蘆與原味共用開頭，收腰後回到相同半徑，輪廓變化連續',()=>{
  assert.deepEqual(M.molds,['classic','classic','gourd']);
  for(const z of [0,.9,1.35,1.9,2.05,4.25,5.2]){
    assert.equal(M.target(z,'classic'),M.target(z,'gourd'));
    if(z)assert.ok(Math.abs(M.target(z,'gourd')-M.target(z-1e-5,'gourd'))<1e-5);
  }
  assert.equal(M.target(3.15,'gourd'),.32);
  assert.equal(M.target(3.15,'classic'),.62);
  const classic=pull(steady),gourd=pull(steady,'gourd');
  assert.deepEqual(classic.samples,gourd.samples);
  assert.notEqual(classic.fit,gourd.fit);
  assert.ok(gourd.miss.z>=2.05&&gourd.miss.z<4.25);
});

test('玩家看見的粗細判定與計分容差一致',()=>{
  for(const z of [.1,.89,.91,1.7,2.8,4.1]){
    for(const mold of ['classic','gourd'])for(const sign of [-1,1]) {
      const target=M.target(z,mold);
      const tol=z<.9?.09:.07;
      assert.equal(M.fit({mold,z,radius:target+sign*(tol-.0001)}),0);
      assert.equal(M.fit({mold,z,radius:target+sign*(tol+.0001)}),sign);
    }
  }
});

test('在 0 幀、拉到一半、放開和多次暫停後都能精準還原',()=>{
  for(const mold of ['classic','gourd']){
    for(const frame of [0,1,80,122,295,681]){
      let live=make(mold);
      for(let i=0;i<frame;i++){M.input(live,steady(i)); M.tick(live);}
      M.input(live,false,true);
      const resume=M.thaw(mold,JSON.parse(JSON.stringify(M.freeze(live))));
      assert.deepEqual(resume,live);
      assert.equal(resume.held,false);
      while(live.status==='pulling'){
        for(const s of [live,resume]) {
          M.input(s,steady(s.frames));
          if(s.frames%113===29)M.input(s,false,true);
          M.tick(s);
        }
      }
      assert.deepEqual(M.report(live),M.report(resume));
    }
  }
  assert.equal(M.thaw('classic',{frames:3900,events:[[0,1],[135,0]]}),null);
});

test('參考操作拉三根的總遊戲時間在 1 到 3 分鐘之間',()=>{
  const r=M.molds.map(m=>pull(steady,m));
  const total=r.reduce((n,item)=>n+item.time,0);
  assert.ok(total>=60 && total<=180);
  assert.equal(mean(r.map(x=>x.fit)),34);
  // 空白點一下幾乎不拉的對照組，不拿來估計真實學生的完成時間。
  assert.ok(pull(f=>f<1).time<66);
});

test('不同的連續短按在所有模子上都會終止，且中途任一決策點可回放',()=>{
  let seed=25;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let j=0;j<100;j++) {
    const s=make(j%2?'gourd':'classic');
    for(let f=0;s.status==='pulling'&&f<3902;f++){
      if(random()<.055)M.input(s,!s.held);
      if(f===97||f===600){
        M.input(s,false,true);
        assert.deepEqual(M.thaw(s.mold,M.freeze(s)),s);
      }
      M.tick(s);
    }
    const report=M.report(s,random()*5.2);
    assert.ok(store.validTrace(report));assert.ok(report.longest<=report.fit);
    assert.ok(report.releases.every((v,i,a)=>v>=0 && v<=report.z && (!i||v>=a[i-1])));
  }
});
