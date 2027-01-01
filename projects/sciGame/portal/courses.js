// Semester and section numbers follow the school's teaching plans linked in README.
// Each title has a single home. Practice slots remain available via in-game selection.
(function(A) {
  'use strict'
  const catalog={
    A02:{
      course:'grade7',term:'上學期',unit:'1-3 進入實驗室',
      title:'細胞失蹤案',topic:'顯微鏡觀察',hint:'調好顯微鏡的焦距，拍下植物細胞。'
    },
    A15:{
      course:'grade7',term:'上學期',unit:'5-4 行為與感應',
      title:'慢動作逃脫室',topic:'植物的向性',hint:'移動光源，讓小芽繞過遮板。'
    },
    B14:{
      course:'grade7',term:'下學期',unit:'4-3 生態系',
      title:'池塘管理員',topic:'食物鏈',hint:'跟著水蚤，拍下牠吃藻的瞬間。'
    },
    malt:{
      course:'grade8',term:'上學期',unit:'1-1 長度與體積的測量',
      title:'拉麥芽糖',topic:'基本測量',hint:'拉完一根糖，按「量糖棒」估讀直徑。'
    },
    wire:{
      course:'grade9',term:'上學期',unit:'4-2 電流',
      title:'水電師傅的三張工單',topic:'串聯與並聯',hint:'兩個開關怎麼接，前後門才能各自按響門鈴？'
    },
    orbit:{
      course:'grade9',term:'上學期',unit:'7-3 日地月的相對運動',
      title:'日地月實驗室',topic:'月相與日月食',hint:'拖曳月球看月相，再試著排出日食。'
    },
    tide:{course:'cross',title:'未明群島',topic:'光影與生態',hint:'轉動紅傘，用影子送小蟹回家。'},
    fab:{course:'cross',title:'一粒沙的千層樓',topic:'物理與工程',hint:'從拉晶到封裝，做出一顆晶片。'},
    compute:{course:'cross',title:'算到盡頭',topic:'數學與資訊',hint:'從算盤一路玩到量子電腦。'}
  }
  const courses={grade7:[],grade8:[],grade9:[],cross:[]},levels=new Map()
  const bonus={malt:'C1',wire:'E3',orbit:'E6'}
  for(const [key,group] of Object.entries(bonus))catalog[key].group=group
  for(const lesson of A.lessons){
    const {id,missions}=lesson
    catalog[id]={...lesson,...catalog[id]}
    for(const m of missions){levels.set(m,id);levels.set(m+'/free',id)}
    for(const [other,u] of Object.entries(bonus))if(u===lesson.group){
      Object.assign(catalog[other],{group:u,chapter:lesson.chapter})
    }
  }
  for(const [id,game] of Object.entries(catalog))courses[game.course].push(id)
  for(const row of Object.values(courses))row.sort((a,b)=>{
    const unit=(catalog[a].group||'').localeCompare(catalog[b].group||'')
    if(unit)return unit
    if(catalog[a].course==='grade7')return a.localeCompare(b)
    return 0
  })
  const islandSlots=new Map()
  const add=(slot,id,mission,free=false)=>islandSlots.set(slot,{id,mission,free})
  for(const {id,island,long} of A.lessons){
    if(!island)continue
    const prefix=/^[AB]/.test(id)?'science/':''
    add(prefix+island,id,long[0])
    for(const mission of long){
      add(prefix+mission,id,mission)
      add(prefix+mission+'/free',id,mission,true)
    }
  }
  for(const part of ['','guide','awards','missions','offline','code']){
    islandSlots.set('science'+(part?'/'+part:''),{id:'science',page:'/'+part})
  }
  A.library={catalog,courses,levels,islandSlots}
})(Arcade)
