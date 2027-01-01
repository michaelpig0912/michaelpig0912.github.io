/* 只接受目前目錄提供的任務。挑戰和自由探索各有位置。 */
(function (root) {
  'use strict';
  const missions=root.Arcade?.bio?.games.flatMap(g=>g.missions.map(m=>m.id)) || ['A02a','A02b','A02c','A02d','B14a','B14b','B14c','B14d','A15a','A15b','A15c'];
  const slots=missions.flatMap(id=>[id,id+'/free']);
  const flags=['feeding','precise','calm','branch','corners','B14c'];
  const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
  const bool=v=>typeof v==='boolean';
  const list=(a,max,ok,min=0)=>Array.isArray(a)&&a.length>=min&&a.length<=max&&a.every(ok);
  const indices=(a,max,last=2)=>list(a,max,i=>int(i,0,last));
  const dir=v=>int(v,-1,1);
  const path=a=>list(a,14,v=>v&&int(v.x,-5,5)&&dir(v.lag)&&dir(v.light)&&int(v.changes,0,14),1);
  const days=(a,min)=>list(a,31,d=>d&&dir(d.change)&&list(d.v,3,v=>num(v,0,160),3),min);
  // 其他遊戲的巢狀棋盤、步驟與量測記錄只能是有界的普通資料。
  function safe(value,depth=0) {
    if (depth>12) return false;
    if (value==null || bool(value) || Number.isFinite(value)) return true;
    if (typeof value==='string') return value.length<=2000;
    if (Array.isArray(value)) return value.length<=2048 && value.every(v=>safe(v,depth+1));
    return typeof value==='object' && Object.keys(value).every(key=>
      !['prototype','constructor','__proto__'].includes(key) && key.length<100 && safe(value[key],depth+1));
  }
  function model(id,s) {
    if(s===null)return true;
    if(!s||typeof s!=='object'||Array.isArray(s))return false;
    switch(id) {
      case 'A02a': case 'A02b': case 'A02d':
        return num(s.x,-165,165)&&num(s.y,-155,155)&&int(s.power,0,2)&&int(s.scope,0,2)
          &&num(s.focus,0,100)&&num(s.light,0,100)&&int(s.shots,0,1000000)
          &&indices(s.draw,5,4)&&bool(s.captured)&&bool(s.help);
      case 'A02c':return num(s.a,-135,5)&&num(s.b,-135,5)&&bool(s.match);
      case 'B14a':return int(s.t,0,59)&&int(s.slot,0,1)&&list(s.shots,2,bool,2)
          &&bool(s.auto)&&bool(s.slow)&&indices(s.trail,4);
      case 'B14b':case 'B14c':
        return days(s.days,1)&&days(s.ghost,0)&&bool(s.auto)&&bool(s.fast)&&int(s.at,0,s.days.length-1);
      case 'B14d':
        return int(s.i,0,4)&&bool(s.resource)&&bool(s.mix)&&bool(s.before)&&bool(s.after)
          &&list(s.notes,2,i=>int(i,-1,4),2)&&indices(s.done,5,4);
      case 'A15a':return path(s.buds)&&path(s.old)&&dir(s.aim)&&dir(s.test)&&num(s.power,0,100)&&bool(s.auto);
      case 'A15b':return int(s.kind,0,2)&&int(s.interval,0,3)&&bool(s.on)&&int(s.shots,0,6)&&indices(s.done,3)&&bool(s.ref);
      case 'A15c':return [s.cover,s.water,s.sun].every(i=>int(i,0,2))&&int(s.old,-1,2)&&indices(s.visits,4)
          &&indices(s.route,12)&&list(s.history,32,row=>indices(row,12))&&bool(s.auto);
      default:return missions.includes(id) && safe(s) && JSON.stringify(s).length<96000;
    }
  }
  function validSave(slot,s){
    if(!slots.includes(slot)||!s||s.v!==1||!int(s.seed,1,99999)||typeof s.result!=='string'||s.result.length>500)return false;
    const id=slot.split('/')[0];
    const frame=f=>f&&(f.moving===undefined||bool(f.moving))&&model(id,f.state)&&f.notice&&typeof f.notice.text==='string'&&f.notice.text.length<=500&&
      ['ok','tip','miss'].includes(f.notice.tone);
    return frame(s.frame)&&(s.marker===null||(frame(s.marker)&&
      (s.marker.result===undefined||typeof s.marker.result==='string'&&s.marker.result.length<=500)))&&
      (s.credited===undefined||bool(s.credited))&&bool(s.paused);
  }
  function discoveries(summary){
    const won=id=>summary(id).plays>0;
    const photo=won('A02d'),feeding=won('B14a')||summary('B14a').found.includes('feeding');
    return {photo,feeding,reunion:photo&&feeding};
  }
  const api={missions,slots,flags,validSave,discoveries};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Arcade.bioState=api;
})(globalThis);
