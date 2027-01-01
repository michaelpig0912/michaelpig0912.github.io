// Preserve v1 personal bests, timelines and characters. The campaign has its own checkpoint.
const SAVE = {key: window.SAVE_KEY+'-progress-v1'}
G.best=[];G.warm=[]
function progressData(){
 return {v:1,best:G.best.map(v=>v==null?null:Math.round(v*1000)/1000),warm:G.warm.map(v=>v==null?null:Math.round(v*1000)/1000),met:[...STORY.met],seen:[...G.seen].map(h=>h[0]+'|'+h[1])}
}
function mergeProgress(d) {
  if (!d || typeof d !== 'object') return false;
  let changed = false;
  (Array.isArray(d.best) ? d.best : []).forEach((v, i) => {
    if (Number.isFinite(v) && i < G.stages.length && (G.best[i] == null || v > G.best[i])) { G.best[i] = Math.max(0, Math.min(1, v)); changed = true; }
  });
  (Array.isArray(d.met) ? d.met : []).forEach(id => { if (STORY.list.some(x => x.id === id) && !STORY.met.has(id)) { STORY.met.add(id); changed = true; } });
  if(Array.isArray(d.warm))d.warm.slice(0,G.stages.length).forEach((v,i)=>{if(Number.isFinite(v)&&v>=0&&v<=1&&(G.warm[i]==null||v>G.warm[i])){G.warm[i]=v;changed=true}})
  const all = G.stages.flatMap(s => s.hist || []);
  (Array.isArray(d.seen) ? d.seen : []).forEach(k => { const h = all.find(h => h[0] + '|' + h[1] === k); if (h && !G.seen.has(h)) { G.seen.add(h); changed = true; } });
  return changed;
}

function loadProgress(){try{return JSON.parse(localStorage.getItem(SAVE.key)||'null')}catch{return null}}
function persist(replace=false){
 if(replace!==true)mergeProgress(loadProgress())
 try{
   const data=JSON.stringify(progressData())
   localStorage.setItem(SAVE.key,data)
   if(localStorage.getItem(SAVE.key)!==data)throw Error('storage')
   Journey.saved(true)
   return true
 }catch{Journey.saved(false);return false}
}
function resetProgress(){
  G.best=[];G.scores=[];STORY.met.clear();G.seen.clear()
  const ok=Journey.reset()&&persist(true)
  title()
  toast(ok?'這款遊戲的紀錄已清除':'無法完成清除，請確認瀏覽器的儲存權限。')
}
mergeProgress(loadProgress())
