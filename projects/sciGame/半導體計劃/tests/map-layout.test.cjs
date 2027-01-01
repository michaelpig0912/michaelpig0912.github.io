'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Arcade={};
for(const name of ['pixel','places','street']){
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../pilot/js/'+name+'.js'),'utf8'),{Arcade});
}
const order=['malt','wire','A02','B14','A15'];
test('大廳的五處地點皆可點，小手機上後排招牌下方保留下一排屋頂的位置',()=>{
  for(const [w,h] of [[320,414],[360,490],[390,700],[414,745],[740,290],[568,250],[768,900],[1280,610],[1440,790],[1920,970],[2560,900]]){
    const layout=Arcade.street.layout(w,h,order);
    assert.equal(layout.points.length,5);
    const scale=w/layout.width;
    for(const pt of layout.points){
      assert.ok(pt.x>=57&&pt.x<=layout.width-57,pt.id+' horizontal');
      assert.ok(pt.y>97&&pt.y<layout.height-26,pt.id+' vertical');
      assert.ok(114*scale>=44&&68*scale>=44);
      for(const other of layout.points){
        if(pt.y>=other.y||Math.abs(pt.x-other.x)>=96)continue;
        if(layout.tall&&other.id!=='B14'){
          const sign= Math.min(24,Math.max(16,.044*w))*1.83+6;
          assert.ok((other.y-88-pt.y-7)*scale>sign,'招牌不能遮住屋頂 '+w);
        }
      }
    }
  }
});
test('兩款觀察版在橫放與直放時都維持指定的優先順序',()=>{
  for(const dims of [[320,414],[390,704],[740,290],[1280,620]]){
    for(const group of [['wire','malt'],['malt','wire']]){
      const n=Arcade.street.layout(...dims,group);
      assert.deepEqual(Array.from(n.points,p=>p.id),group);
      assert.ok(n.points[0].x<n.points[1].x);
      if(n.tall)assert.ok(n.points[0].y<n.points[1].y);
    }
  }
});

test('選中及懸停的招牌保留完整文字，裁切只用於箭頭',()=>{
  const css=fs.readFileSync(path.resolve(__dirname,'../pilot/hub.css'),'utf8');
  const rules=[...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)];
  for(const [,selectors,body] of rules){
    if(!body.includes('clip-path:')||!selectors.includes('.sign'))continue;
    for(const selector of selectors.split(','))assert.ok(selector.trim().endsWith('::before'));
  }
  const chosen=rules.find(([,selector])=>selector.split(',').some(s=>s.trim()==='.chosen .sign'));
  assert.match(chosen[2],/background:#ffcf52/);
});
