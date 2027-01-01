import assert from 'node:assert/strict'
import {defaultOptions,fresh,readSave} from '../src/log'
import {Sim} from '../src/sim'
import {inMoon,inShade,project,sluices,shells,walkable,crabRoutes,fork} from '../src/world'
import {pt,dist} from '../src/math'
import {Duet,readScore} from '../src/duet'
const idle={dx:0,dy:0,spin:0,slow:false}
function newGame(at=0){
  const s=fresh();s.area=at;s.memory=at
  let f=-1,panel=''
  const state=new Sim(s,defaultOptions(),{fade:id=>f=id,panel:id=>panel=id,sound(){},record(){}})
  function run(t:number,i=idle){
    for(let k=0;k<t*60;k++){
      state.tick(1/60,i)
      assert(Number.isFinite(state.p.x+state.p.y+state.crab.x+state.ball.x))
    }
  }
  return {state,s,run,f:()=>f,panel:()=>panel}
}
{
  const {state:g,s,run}=newGame()
  run(3)
  assert(!g.seen('crab')&&!g.seen('friend'),'the journal must wait for an observation')
  g.toggle();run(1)
  assert(!s.seen.includes('crab'))
  run(1,{...idle,dx:1});assert(g.seen('crab'))
  g.toggle();run(.85)
  assert(g.seen('fold'))
  g.reset(0)
  g.toggle();run(.27);g.toggle();run(.15);g.toggle();run(.4);g.toggle();run(.5);g.toggle()
  assert.equal(s.beat.length,2)
  assert(s.beat[0]<s.beat[1])
}
for(const pose of [pt(444,333),pt(444,283)]){
  const {state:g,s,run}=newGame(2)
  s.ball=2;g.reset(2)
  g.p=pose;g.rotate(pose.y===333?Math.PI/2:0)
  run(1)
  assert.equal(g.ballMode,'go','Lit crescent and canopy-edge solutions must both work')
  assert.equal(inMoon(g.u,g.blooms[5]),pose.y===333)
  run(.68);assert(g.bounced)
  run(7);assert.equal(s.ball,3)
}
for(const angle of [-Math.PI/2,0,2,Math.PI,5.12]){
  const u=project(pt(0,0),angle,1)
  assert.ok(inShade(u,u)&&inMoon(u,u.lit)&&!inShade(u,u.lit))
}
for(let i=0;i<3;i++){
  const {state:g,run}=newGame(i)
  const spot=pt(shells[i].x-96,shells[i].y-96)
  assert(dist(spot,walkable(i,spot))<=4)
  g.p=spot;g.rotate(Math.PI/2)
  run(.9);assert(g.hasShell,'missing shell '+i)
}
{
  const {state:g,s,run,f}=newGame()
  g.toggle();run(1)
  assert(g.spotted)
  g.point(1200,348);run(7)
  assert.equal(f(),1)
  assert(s.seen.includes('open'))
}
for(let r of [1,2]){
  const {state:g,s,run}=newGame(1)
  run(3)
  assert(s.stage===3)
  g.p=pt(211,fork.y-50+(r===1?-42:45))
  run(1)
  assert.equal(g.route,r)
  for(let k=0;k<1500&&s.stage<4;k++){
    const pos=crabRoutes[r].point(g.crabDist+35)
    g.p=walkable(1,pt(pos.x-96,pos.y-50))
    run(1/60)
  }
  assert.equal(s.stage,4,'escort '+r+' stalled at '+g.crabDist+' '+JSON.stringify(g.crab))
}
{
  const {state:g,s,run}=newGame(2)
  for(let i=0;i<3;i++){
    const gate=sluices[i]
    if(i>0){
      g.p=i===1?pt(674,213):pt(444,380);g.angle=i===1?0:-Math.PI/2;g.open=true
      run(1.2);assert.equal(g.ballMode,'loop','gate '+i+' '+g.ballMode+' '+g.blooms.map(b=>b.closed))
      g.open=false;run(6);assert.equal(g.ballMode,'idle');assert.equal(s.ball,i)
    }
    g.p={...gate.pose};g.rotate(gate.angle)
    run(1.3);assert.equal(g.ballMode,'go','gate '+i)
    run(6);assert.equal(s.ball,i+1)
    const reload=readSave(JSON.stringify(s))!
    assert.equal(reload.ball,s.ball)
  }
  assert.equal(g.ballMode,'gone')
}
{
 const {state:g,s,run,panel}=newGame(3)
 g.p=pt(230,503);g.action();assert.equal(s.chart,1)
 g.adjustMap(112,-74,18);assert.equal(s.chart,2)
 g.markIsland(false);assert.equal(s.chart,2)
 g.markIsland(true);assert.equal(s.chart,3)
 g.p=pt(620,510);g.action();run(11)
 assert(s.done&&panel()==='finish')
}
assert.equal(readSave('broken'),null)
{
  const {state:g,run}=newGame()
  g.toggle();run(1.5)
  assert(g.seen('moon'),'a flower stays in the first shaft of light')
  g.rotate(3.02);run(.82)
  assert(g.teased===1)
  g.rotate(.95);run(1.8)
  g.rotate(3.02);run(.7)
  assert(g.seen('crabhat')&&g.hat>0,'the crab remembered the light')
}
{
  const {state:g,run}=newGame(1)
  run(3)
  g.p=pt(1230,348)
  run(2.1);assert(g.lost)
  assert(g.action());run(8);assert(!g.lost,JSON.stringify({actor:g.p,target:g.target,crab:g.crab,route:g.route,goal:g.goal}))
  assert.equal(g.route,0,'an assisted return must not silently pick a path')
}
{
  const {state:g,s,run}=newGame(3)
  s.done=true;s.chart=3;s.seen.push('choir')
  g.listen();assert(g.concert)
  g.perform(0);run(.33);g.perform(1);run(.51);g.perform(2);run(4)
  assert(g.seen('duet'));assert.equal(s.score.length,3)
  const restored=readSave(JSON.stringify(s))!
  assert.deepEqual(restored.score,s.score)
  const d=new Duet()
  const heard:string[]=[]
  d.replay(restored.score,0)
  d.advance(10,({from,n})=>heard.push(from+n))
  assert.deepEqual(heard,['hand0','hand1','hand2','sea0','sea1','sea2','last2'])
  assert.deepEqual(readScore([{n:123,t:0}]),[])
  assert.deepEqual(readScore([{n:0,t:0},{n:1,t:2.8}]),[{n:0,t:0}])
  g.listen();assert(!g.concert)
}
{
  const s=readSave(JSON.stringify({area:0,seen:['rain','rain','__proto__'],circled:['rain','unknown'],beat:[.32,'42',-2],stage:17}))!
  assert.deepEqual(s.seen,['rain']);assert.deepEqual(s.circled,['rain'])
  assert.deepEqual(s.beat,[.32]);assert.equal(s.stage,0)
}
console.log('Passed: mask, hidden shells, both crossing routes, every gate, failure recovery, map, ending and save.')
