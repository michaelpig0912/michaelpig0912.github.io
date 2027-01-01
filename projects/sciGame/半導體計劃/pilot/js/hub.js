/* 只有目錄裡的路線能進遊戲。整局、單關練習及自由探索用同一套書籤規則。 */
(function (root) {
  'use strict';
  function create(games,rules,db,options={}){
    const trial=options.trial===true;
    const entries=[
      {id:'malt',title:'拉麥芽糖',label:'拉麥芽糖',prompt:'別拉斷！挑戰小葫蘆的細腰。',
        unit:'根',full:'連拉三根',levels:Object.entries(rules.malt.moldName).map(([id,name])=>({id:'malt/'+id,name}))},
      {id:'wire',title:'水電師傅的三張工單',label:'水電師傅',prompt:'兩個開關，怎麼接才對？',
        unit:'張',full:'三張工單',levels:rules.wire.jobs.map(j=>({id:'wire/'+j.id,name:j.title}))},
      ...games.map(g=>({id:g.id,title:g.name,label:g.name,bio:true,
        prompt:({A02:'轉動鏡頭，找回跑出視野的細胞！',B14:'只有兩次機會，救回池塘！',A15:'幫小芽繞過遮板，長到天窗！'})[g.id]||g.tease||g.story,
        levels:g.missions.map(({id,name})=>({id,name}))}))
    ];
    const order=trial&&options.first==='wire'?['wire','malt']:['malt','wire'];
    if(!trial)order.push(...games.map(g=>g.id));
    const catalog=Object.fromEntries(entries.filter(g=>order.includes(g.id)).map(g=>[g.id,g]));
    const routes=new Map();
    for(const id of order){
      const g=catalog[id];
      g.routes=[];
      function add(slot,name,practice=null,free=false){
        routes.set(slot,{slot,id:g.id,name,practice,free});
        g.routes.push(slot);
      }
      if(!g.bio)add(g.id,g.full);
      if(trial)continue;
      for(const level of g.levels){
        add(level.id,level.name,g.bio?null:level.id.split('/')[1]);
        if(g.bio)add(level.id+'/free',level.name,null,true);
      }
    }
    function cleared(slot){
      return db.summary(slot).plays>0||(slot==='B14c'&&db.summary('B14b').found.includes('B14c'));
    }
    function info(slot){
      const r=routes.get(slot),g=catalog[r.id],s=db.summary(slot);
      const name=r.free?r.name+' · 探索':r.name;
      const active=s.hasSave&&!s.result;
      const detail=r.free?s.hasSave?'探索中':'自由探索':
        active?(!r.practice&&!g.bio?'第 '+(s.round+1)+' '+g.unit:'進行中'):
        s.best!==null?'最佳 '+s.best+' 分':cleared(slot)?'已過關':'未挑戰';
      return {...s,...r,name,active,detail,cleared:cleared(slot)};
    }
    function latest(id){
      const g=catalog[id],list=g.routes.map(info).sort((a,b)=>b.updated-a.updated);
      // 選過一關後若已經完成，優先繼續同款還沒完成的進度。
      const active=list.find(row=>row.active);
      if(active)return active;
      if(g.bio&&options.autoNext){
        const next=g.levels.find(level=>!cleared(level.id));
        if(next)return info(next.id);
      }
      return g.bio?list.find(row=>row.hasSave)||info(g.routes[0]):info(id);
    }
    function recent(){
      return [...routes.keys()].map(info).filter(s=>s.hasSave||s.plays||s.found.length)
        .sort((a,b)=>b.updated-a.updated)[0]?.id||order[0];
    }
    function route(request){
      if(routes.has(request))return request;
      if(Object.hasOwn(catalog,request))return latest(request).slot;
      return null;
    }
    function total(id){
      const g=catalog[id], count=g.levels.filter(m=>cleared(m.id)).length;
      if(g.bio)return count+' / '+g.levels.length+' 關';
      const s=db.summary(id);
      return s.plays?'整局最佳 '+s.best+' 分':s.hasSave?'第 '+(s.round+1)+' '+g.unit:count?'練習 '+count+' / '+g.levels.length:'';
    }
    return {catalog,order,routes,trial,route,info,latest,recent,total,cleared};
  }
  if(typeof module==='object'&&module.exports)module.exports={create};
  else root.Arcade.hub={create};
})(globalThis);
