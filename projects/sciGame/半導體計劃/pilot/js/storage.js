/* 大廳每個關卡各一筆。本機前綴沿用雙款試玩版，保留原來的整局紀錄。 */
(function (root) {
  'use strict';
  const biology=typeof module==='object' && module.exports ? require('./bio-state.js') : root.Arcade.bioState;
  const jobs=['bell','safe','lamp'];
  const scored=['malt','wire','malt/classic','malt/gourd',...jobs.map(j=>'wire/'+j)];
  const slots=[...scored,...biology.slots];
  const prefix = 'after-school-arcade.pilot.v1.';
  const range = (v,min,max) => Number.isFinite(v) && v>=min && v<=max;
  const integer = (v, min=0, max=100) => Number.isInteger(v) && range(v,min,max);
  const many = (v, n, test) => Array.isArray(v) && v.length <= n && v.every(x => test(x));
  const validMark = x => x === null || range(x,0,5.2);
  function validFrozen(data) {
    if(!data || !integer(data.frames,0,3900) || !Array.isArray(data.events) ||
        data.events.length<2 || data.events.length>12000)return false;
    let at=0, held=false;
    for(const event of data.events){
      if(!Array.isArray(event)||event.length!==2||!integer(event[0],at,data.frames)||
        !integer(event[1],-1,1)||held===(event[1]===1))return false;
      at=event[0];held=!held;
    }
    return data.events[0][0]===0&&!held;
  }
  function validTrace(s) {
    return !!s && ['classic','gourd'].includes(s.mold) && typeof s.broke==='boolean' &&
      range(s.z,0,5.2) && range(s.radius,0,1) && integer(s.fit) && integer(s.longest) &&
      range(s.time,0,66) && many(s.samples,261,v=>integer(v,0,1000)) && s.samples.length>=1 &&
      many(s.releases,5000,v=>range(v,0,5.2)) && many(s.interrupted,5000,v=>range(v,0,5.2)) &&
      validMark(s.intent) && (s.miss===null || (s.miss && range(s.miss.z,0,5.2) && [-1,1].includes(s.miss.error)));
  }
  const validPoints = x => integer(x);
  function validSave(id, s) {
    if (!s) return false;
    if (!scored.includes(id)) return biology.validSave(id,s);
    const [game,single]=id.split('/');
    if(single && s.round!==0) return false;
    const mold=single||(s.round===2?'gourd':'classic');
    if (game==='malt') return integer(s.round,0,2) && many(s.scores,3,validPoints) &&
      s.scores.length === s.round && validMark(s.mark) && (s.last===null || (validTrace(s.last) &&
        s.last.mold === mold)) &&
      (s.phase==='ready'||(s.phase==='paused'&&validFrozen(s.frozen))||
        (s.phase==='review'&&validTrace(s.result) && ((!single&&s.round<2)||s.result.broke) &&
          s.result.mold === mold)) &&
      (s.finalRetry===undefined||typeof s.finalRetry==='boolean');
    return game==='wire' && many(s.order,3,n=>integer(n,0,2)) && new Set(s.order).size===3 &&
      integer(s.round,0,2) && many(s.failures,3,n=>integer(n,0,9999)) &&
      s.failures.length===3 && integer(s.wire,0,2) && integer(s.pair,0,3) &&
      integer(s.seen,0,15) && integer(s.rejected,-1,2) &&
      (!single||s.order[0]===jobs.indexOf(single)) &&
      (s.phase==='solve'||(!single&&s.phase==='clear'&&s.round<2));
  }
  const blankRecord = () => ({ best:null, last:null, plays:0, save:null, updated:0, found:[] });
  const copy=data=>data && JSON.parse(JSON.stringify(data));
  const validCount=n=>integer(n,0,Number.MAX_SAFE_INTEGER);
  function open(getStore) {
    let writable=true, stamp=0;
    const pending=new Set(), conflicts=new Set(), state=Object.create(null);
    // 以實際讀到的整筆內容比對，不依賴兩分頁是否在同一毫秒寫入。
    const seen=new Map();
    const info=id=>{
      if(!slots.includes(id))throw Error('沒有這個關卡');
      return state[id];
    };
    function read(key) {
      let raw;
      try { raw=getStore().getItem(prefix+key); }
      catch { writable=false;return; }
      seen.set(key,raw);
      if(!raw){ state[key]=key==='sound'?true:blankRecord(); return; }
      try {
        const value=JSON.parse(raw);
        if(key==='sound'){
          if(typeof value==='boolean')state.sound=value;
          return;
        }
        const row=blankRecord();
        if(validPoints(value.best))row.best=value.best;
        if(validPoints(value.last))row.last=value.last;
        if(validCount(value.plays))row.plays=value.plays;
        if(validSave(key,value.save))row.save=value.save;
        if(validCount(value.updated))row.updated=value.updated;
        if(Array.isArray(value.found))row.found=biology.flags.filter(flag=>value.found.includes(flag));
        stamp=Math.max(stamp,row.updated);
        state[key]=row;
      } catch { /* 一筆壞資料不影響其他遊戲 */ }
    }
    state.sound=true;
    read('sound');
    for(const id of slots){state[id]=blankRecord();read(id);}
    function changed(id){
      if(id==='sound')return false;
      if(conflicts.has(id))return true;
      try{
        const raw=getStore().getItem(prefix+id);
        if(raw!==seen.get(id)&&raw!==null){
          conflicts.add(id);
          return true;
        }
      }catch{ /* 暫時不能讀取時，保留原本的分頁狀態。 */ }
      return false;
    }
    function accept(id){
      if(!conflicts.delete(id))return;
      pending.delete(id);
      read(id);
    }
    function flush(){
      for(const key of pending){
        try {
          // 另一個分頁已經有新存檔，即使瀏覽器的 storage 事件尚未送來，也不覆蓋。
          if(changed(key)){pending.delete(key);continue;}
          const raw=JSON.stringify(state[key]);
          getStore().setItem(prefix+key,raw);
          seen.set(key,raw);pending.delete(key);
        }
        catch { /* 暫存本分頁。下一次操作或離開時再試。 */ }
      }
      return writable=pending.size===0;
    }
    function write(key) {
      if(key!=='sound')state[key].updated=stamp=Math.max(Date.now(),stamp+1);
      pending.add(key);
      return flush();
    }
    function summary(id){
      const {best,last,plays,save,updated,found}=info(id);
      return {best,last,plays,updated,found:[...found],hasSave:!!save,
        result:!!save?.result && typeof save.result==='string',round:save?.round??0};
    }
    return {
      get writable(){return writable;},
      get sound(){return state.sound;},
      soundOn(on){state.sound=on;return write('sound');},
      flush(){return pending.size?flush():writable;},
      conflicted(id){return conflicts.has(id);},
      accept,
      refresh(key,active){
        if(typeof key!=='string'||!key.startsWith(prefix))return false;
        const id=key.slice(prefix.length);
        if(!Object.hasOwn(state,id))return false;
        if(id===active){changed(id);return false;}
        if(pending.has(id))return false;
        conflicts.delete(id);
        read(id);return true;
      },
      summary,
      discoveries(){return biology.discoveries(summary);},
      record(id){
        const {best,last,plays,save}=info(id);
        return {best,last,plays,save:copy(save)};
      },
      checkpoint(id,save) {
        const row=info(id);
        if(changed(id))return false;
        if(save!==null&&!validSave(id,save))throw Error('不完整的試玩紀錄');
        row.save=copy(save);return write(id);
      },
      saveBio(id,save,{won=false,found=[]}={}){
        if(!biology.validSave(id,save))throw Error('不完整的生物任務紀錄');
        const row=info(id);
        if(changed(id))return false;
        if(!id.endsWith('/free')){
          // 勝利和最後一格同筆寫入，重開結果畫面不再累加。
          if(won&&save.result&&!row.save?.result)row.plays++;
          row.found=biology.flags.filter(flag=>row.found.includes(flag)||found.includes(flag));
        }
        row.save=copy(save);
        return write(id);
      },
      complete(id,points,again=false) {
        if(!scored.includes(id)||!validPoints(points))throw Error('成績必須在 0～100 之間');
        if(changed(id))return false;
        const row=info(id), high=row.best===null||points>row.best;
        row.save=null;row.best=Math.max(row.best??0,points);row.last=points;
        if(!again)row.plays++;
        write(id);return high;
      }
    };
  }
  const api={open,validSave,validTrace,prefix,slots,scored};
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.Arcade.storage=api;
})(globalThis);
