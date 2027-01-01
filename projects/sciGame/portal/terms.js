// The hash is a shareable grade, term or unit. Free text stays in the local history entry.
(function(A){
  'use strict'
  const {catalog,courses}=A.library
  const panel=document.getElementById('filters'),select=document.getElementById('unit')
  const search=document.getElementById('search')
  const halves=[...panel.querySelectorAll('[data-half]')]
  const terms={grade7:'AB',grade8:'CD',grade9:'EF'}
  const grade=name=>Object.hasOwn(terms,name)
  const getDefault=(view,i)=>terms[view][i]+(view==='grade7'?'1':'')
  let current='',group='',refresh
  const termGames=()=>courses[current].filter(id=>catalog[id].group.startsWith(group[0]))
  function read(hash){
    const [view,unit,...extra]=hash.split('-')
    if(!grade(view)||extra.length)return null
    if(unit===undefined)return {view,group:getDefault(view,0)}
    if(!/^[A-F][1-6]?$/.test(unit)||!terms[view].includes(unit[0]))return null
    return {view,group:unit}
  }
  const nav=document.getElementById('unit-nav')
  function siblings(){
    nav.hidden=!grade(current)||group.length!==2||!!search.value
    if(nav.hidden)return
    const codes=[...new Set(termGames().map(id=>catalog[id].group))]
    const k=codes.indexOf(group)
    document.getElementById('unit-number').textContent='第 '+(k+1)+' / '+codes.length+' 單元'
    for(const [id,i,title] of [['previous-unit',k-1,'上一單元'],['next-unit',k+1,'下一單元']]){
      const btn=document.getElementById(id),target=codes[i]
      btn.querySelector('span').textContent=target?title:'全部單元'
      btn.title=target?title+' ・ '+catalog[termGames().find(x=>catalog[x].group===target)].chapter:'看本學期所有遊戲'
      btn.setAttribute('aria-label',btn.title)
      btn.onclick=()=>{
        update(target||group[0])
        document.querySelector('#games a')?.focus({preventScroll:true})
        panel.scrollIntoView({block:'start'})
      }
    }
  }
  function update(next,text=''){
    group=next
    const hash=current+(next===getDefault(current,0)?'':'-'+next)
    history.replaceState({...history.state,query:text},'','#'+hash)
    display(current,next)
    refresh()
  }
  function display(view,next){
    current=view
    panel.hidden=!grade(current)
    if(panel.hidden){nav.hidden=true;return}
    group=next??getDefault(view,0)
    const letter=group[0],all=termGames()
    halves.forEach((btn,i)=>btn.setAttribute('aria-pressed',terms[view][i]===letter))
    const options=[new Option('全部單元（'+all.length+'）',letter)]
    const names=[...new Set(all.map(id=>catalog[id].group))]
    for(const code of names){
      const ids=all.filter(id=>catalog[id].group===code)
      options.push(new Option(catalog[ids[0]].chapter+'（'+ids.length+'）',code))
    }
    select.replaceChildren(...options)
    search.value=history.state?.query||''
    select.value=search.value?letter:group
    siblings()
  }
  const clean=text=>text.toLowerCase().replace(/\s/g,'').normalize('NFKC')
  function visible(view,all){
    if(!grade(view))return all
    const q=clean(search.value)
    return termGames().filter(id=>{
      const g=catalog[id]
      return q?clean([g.title,g.topic,g.hint,g.chapter,g.unit,id].join(' ')).includes(q):g.group.startsWith(group)
    })
  }
  function clear(){update(group);search.focus()}
  function wire(onChange){
    refresh=onChange
    halves.forEach((el,i)=>el.onclick=()=>{
      if(terms[current][i]!==group[0])update(getDefault(current,i))
    })
    select.onchange=()=>update(select.value)
    search.oninput=()=>{
      const text=search.value
      select.value=text?group[0]:group
      siblings()
      history.replaceState({...history.state,query:text},'')
      refresh()
    }
    search.onkeydown=e=>{if(e.key==='Escape'&&search.value){e.stopPropagation();e.preventDefault();clear()}}
  }
  let classroomTasks=new Set()
  function watchClassroom(redraw){
    if(!('indexedDB' in window))return
    let request=0
    function check(){
      const n=++request
      const apply=items=>{if(request===n){classroomTasks=new Set(items);redraw()}}
      try{
        const db=indexedDB.open('bio-arcade')
        db.onupgradeneeded=()=>db.transaction.abort()
        db.onsuccess=()=>{
          const active=db.result
          if(active.objectStoreNames.contains('state')){
            const read=active.transaction('state','readonly').objectStore('state').get('progress')
            read.onsuccess=()=>{
              const v=read.result
              apply(v&&!v.shared&&!v.lastUser&&Array.isArray(v.guest)?v.guest:[])
            }
          }
          active.close()
        }
        db.onerror=()=>apply([])
      }catch{apply([])}
    }
    check()
    try{
      const changes=new BroadcastChannel('island-storage')
      changes.onmessage=check
    }catch{}
    window.addEventListener('pageshow',check)
    window.addEventListener('arcade-return',check)
  }
  function progress(game){
    const prefix='after-school-arcade.pilot.v1.'
    const readSlot=id=>{
      try{return JSON.parse(localStorage.getItem(prefix+id))||{}}catch{return {}}
    }
    const list=game.missions
    if(!list)return ''
    const done=list.filter(id=>classroomTasks.has(id) || readSlot(id).plays>0 || (id==='B14c'&&Array.isArray(readSlot('B14b').found)&&readSlot('B14b').found.includes('B14c'))).length
    return done===list.length?'全關完成':done?done+' / '+list.length+' 關':list.some(id=>readSlot(id).save)?'接著玩':'共 '+list.length+' 關'
  }
  Object.assign(A.library,{read,display,visible,clear,wire,progress,grade,watchClassroom})
})(Arcade)
