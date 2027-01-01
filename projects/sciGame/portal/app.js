(function(A){
  'use strict'
  const $=selector=>document.querySelector(selector)
  const lobby=$('#lobby'), grid=$('#games'), player=$('#player'), screen=$('#screen')
  const choices=$('#choices'),library=$('#library'),selection=$('#selection')
  const prompt=selection.textContent
  const tabs=[...library.querySelectorAll('[data-view]')]
  const labels=Object.fromEntries([...document.querySelectorAll('[data-view]')].map(el=>[el.dataset.view,el.textContent]))
  const {catalog,courses,icon,visible,islandSlots}=A.library
  const titleFor=id=>id==='science'?'自然探險島':catalog[id].title
  const schoolPage=$('#doc-science').dataset.src
  if(schoolPage){
    for(const link of document.querySelectorAll('.school-door a')){
      const destination=islandSlots.get(link.hash.slice(1)).page
      link.href=schoolPage+(destination==='/'?'':'#'+destination)
    }
  }
  const isCourse=view=>Object.hasOwn(courses,view)
  for(const link of choices.querySelectorAll('a')){
    link.prepend(icon(link.dataset.view))
    link.addEventListener('click',event=>{
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
      event.preventDefault()
      history.pushState({parent:'choices'},'',link.hash)
      syncPage()
    })
  }
  const standalone=['tide','fab','compute','orbit']
  const known=id=>Object.hasOwn(catalog,id)
  function route(slot){
    if(islandSlots.has(slot))return islandSlots.get(slot).id
    if(known(slot))return slot
    const path=/^(fab|compute)\/(?:stages|(?:warm|main)-([1-8]))$/.exec(slot)
    if(path&&!(path[1]==='compute'&&path[2]==='8'))return path[1]
    if(/^malt\/(classic|gourd)$/.test(slot))return 'malt'
    if(/^wire\/(bell|safe|lamp)$/.test(slot))return 'wire'
    if(A.library.levels.has(slot))return A.library.levels.get(slot)
    return null
  }

  // Only personal lists go to storage. The games manage their own progress.
  const key='school.arcade.v1.'
  function load(name) {
    try {
      const list=JSON.parse(localStorage.getItem(key+name))
      if(Array.isArray(list))return [...new Set(list.filter(id=>typeof id==='string'&&known(id)))]
    }catch{$('.warning').hidden=false}
    return []
  }
  const lists={...courses,saved:load('saved'),recent:load('recent')}
  function remember(name,values) {
    lists[name]=values
    try{localStorage.setItem(key+name,JSON.stringify(values))}catch{$('.warning').hidden=false}
  }
  let toastTimer
  function notice(message) {
    clearTimeout(toastTimer)
    const el=$('#toast')
    el.textContent=message;el.hidden=false
    toastTimer=setTimeout(()=>{el.hidden=true},1500)
  }
  function favorite(btn,id) {
    const saved=lists.saved.includes(id)
    btn.setAttribute('aria-pressed',saved)
    btn.title=(saved?'取消收藏':'收藏')+'《'+catalog[id].title+'》'
    btn.setAttribute('aria-label',btn.title)
  }
  const cards={}
  let view=null, frame=null, played=null, scroll=0
  // Paint game covers only when a student actually opens a list.
  function makeCard(id){
    const {course,term,unit,title,topic,hint}=catalog[id]
    const grade=term?labels[course]+term:'不分學期'
    const card=document.createElement('article')
    card.className='game';card.dataset.id=id
    card.dataset.term=term||'不分學期'
    const link=document.createElement('a')
    link.className='launch'
    link.href='#'+id
    link.title=hint
    const art=document.createElement('div')
    art.className='print'
    art.append(A.picture(id))
    link.append(art)
    link.insertAdjacentHTML('beforeend',`
      <div class="caption">
        <div class="details">
          <span class="name">${title}</span>
          <div class="subject"><span class="grade">${grade}</span><span class="topic">${topic}</span></div>
        </div>
        <svg aria-hidden="true"><use href="#play"/></svg>
      </div>
      <div class="mission">${unit?'<span class="unit">'+unit+'</span>':''}<div class="task"></div></div>
      <div class="card-foot"><span class="start-here" hidden>先玩這款</span><span class="progress"></span><span class="play-label"><svg aria-hidden="true"><use href="#play"/></svg><span class="action-label">開始遊戲</span></span></div>`)
    // Keep short phrases together on narrow screens.
    for(const text of hint.match(/[^，、]+[，、]?/g)){
      const phrase=document.createElement('span')
      phrase.textContent=text
      link.querySelector('.task').append(phrase)
    }
    link.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return
      e.preventDefault()
      openGame(link.hash.slice(1))
    })
    const save=document.createElement('button')
    save.className='save'
    save.innerHTML='<svg aria-hidden="true"><use href="#heart"/></svg>'
    save.addEventListener('click',()=>{
      const had=lists.saved.includes(id)
      remember('saved',had?lists.saved.filter(v=>v!==id):[id,...lists.saved])
      favorite(save,id)
      if(view==='saved'){
        const next=card.nextElementSibling||card.previousElementSibling
        showCards()
        ;(next?.querySelector('.save')||$('#empty button')).focus({preventScroll:true})
      }
      notice((had?'已取消收藏':'已收藏')+'《'+catalog[id].title+'》')
    })
    card.append(link,save)
    return card
  }
  function updateCard(id,first){
    const card=cards[id],progress=A.library.progress(catalog[id])
    const active=progress==='接著玩'||progress.includes('/')
    const mark=card.querySelector('.start-here')
    if(first!==undefined)mark.hidden=!first
    mark.textContent=active?'接著玩':'先玩這款'
    card.querySelector('.progress').textContent=progress==='接著玩'?'進行中':progress
    card.querySelector('.action-label').textContent=active?'接著玩':progress==='全關完成'?'看成果':'開始遊戲'
  }
  function showCards() {
    const list=visible(view,lists[view]),course=isCourse(view),label=labels[view]
    const parent=history.state?.parent
    const back=isCourse(parent)?'回'+labels[parent]:'回首頁'
    $('#return span').textContent=$('#empty button').textContent=back
    for(const tab of tabs)tab.setAttribute('aria-pressed',tab.dataset.view===view)
    grid.classList.toggle('course',course)
    grid.classList.toggle('solo',list.length===1)
    grid.dataset.list=view
    grid.style.setProperty('--count',Math.min(3,Math.max(1,list.length)))
    selection.textContent=label+' ・ '+(course?lists[view].length:list.length)+' 款遊戲'
    $('#random').hidden=course && list.length===1
    $('#random').disabled=!list.length
    $('#random').title='從「'+label+'」隨機選一款遊戲'
    $('#random').setAttribute('aria-label',$('#random').title)
    const start=course&&list.length>1?list.find(id=>A.library.progress(catalog[id])!=='全關完成'):null
    for(const id of list){
      const card=cards[id]??=makeCard(id)
      const link=card.querySelector('.launch')
      const {title,topic,unit,hint}=catalog[id]
      const first=id===start
      updateCard(id,first)
      const grade=card.querySelector('.grade').textContent
      link.setAttribute('aria-label',(first?card.querySelector('.start-here').textContent+'，':'')+'玩《'+title+'》，'+grade+'，'+(unit||'跨領域課程')+'，'+topic+'。'+hint)
      favorite(card.querySelector('.save'),id)
    }
    // popstate and hashchange can both fire on Back. Replacing an identical
    // list the second time would detach the card that just regained focus.
    if(grid.children.length!==list.length||list.some((id,i)=>grid.children[i]!==cards[id])){
      grid.replaceChildren(...list.map(id=>cards[id]))
    }
    $('#empty').hidden=!!list.length
    $('#empty use').setAttribute('href',view==='saved'?'#heart':'#clock')
    $('#empty p').textContent=view==='saved'?'點遊戲卡右下角的愛心，把喜歡的遊戲放在這裡。':'玩過的遊戲會出現在這裡。'
    if(!list.length&&course){
      $('#empty p').textContent='這學期找不到符合的遊戲，試著縮短關鍵字或切換學期。'
      $('#empty button').textContent='清除搜尋'
    }
    $('#empty svg').toggleAttribute('hidden',course)
  }
  A.library.wire(showCards)
  // Read the classroom's visitor completion list without duplicating it in localStorage.
  A.library.watchClassroom?.(()=>{if(view&&view!=='choices'&&!lobby.hidden)showCards()})
  // Personal lists sit one level below the chosen course. A bookmark can
  // start at any level, without a previous page to navigate back to.
  for(const tab of tabs)tab.onclick=()=>{
    const selected=tab.dataset.view
    if(view===selected){backFromList();return}
    if(isCourse(view))history.pushState({parent:view},'','#'+selected)
    else history.replaceState(history.state,'','#'+selected)
    syncPage()
  }
  function goToStart(){
    history.replaceState(null,'',location.pathname+location.search)
    syncPage()
  }
  function backFromList(){
    if(history.state?.parent)history.back()
    else goToStart()
  }
  $('#return').onclick=backFromList
  $('#empty button').onclick=()=>isCourse(view)?A.library.clear():backFromList()
  $('#random').onclick=()=>{
    const list=visible(view,lists[view])
    const pool=list.length>1?list.filter(id=>id!==lists.recent[0]):list
    if(pool.length)openGame(pool[Math.floor(Math.random()*pool.length)])
  }
  window.addEventListener('storage',event=>{
    if(event.key&&!event.key.startsWith(key)&&!event.key.startsWith('after-school-arcade.pilot.v1.'))return
    lists.saved=load('saved');lists.recent=load('recent')
    if(lobby.hidden || view==='choices')return
    if(isCourse(view)){
      for(const id of visible(view,lists[view])){
        favorite(cards[id].querySelector('.save'),id)
        updateCard(id)
      }
    }else showCards()
  })
  document.addEventListener('keydown',e=>{
    if(lobby.hidden||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key==='Escape' && view!=='choices'){
      if(!e.repeat)backFromList()
      return
    }
    const group=view==='choices'?choices:grid
    if(!e.key.startsWith('Arrow'))return
    if(e.target===document.body){
      e.preventDefault()
      group.querySelector('a')?.focus()
      return
    }
    if(!e.target.matches('a')||!group.contains(e.target))return
    const cols=getComputedStyle(group).gridTemplateColumns.split(' ').length
    const move={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols}[e.key]
    if(!move)return
    const links=[...group.querySelectorAll('a')]
    e.preventDefault()
    links[links.indexOf(e.target)+move]?.focus()
  })

  // A quiet 8-bar tune, only while the player opts into lobby music.
  const music=$('#music')
  let audio,timer,tick=0
  function beat() {
    const notes=[76,0,74,71,69,0,0,0, 67,0,69,71,74,0,0,0,
      71,0,69,67,64,0,67,0, 69,0,0,0,0,0,0,0,
      76,0,74,71,69,0,71,0, 79,0,78,76,74,0,71,0,
      69,0,71,74,67,0,0,0, 67,0,0,0,0,0,0,0]
    const roots=[48,50,47,52,48,50,43,43]
    function play(pitch,len,vol){
      const osc=audio.createOscillator(),env=audio.createGain(),now=audio.currentTime
      osc.type='triangle';osc.frequency.value=440*2**((pitch-69)/12)
      env.gain.setValueAtTime(0,now)
      env.gain.linearRampToValueAtTime(vol,now+.015)
      env.gain.exponentialRampToValueAtTime(.0001,now+len)
      osc.connect(env).connect(audio.destination)
      osc.start();osc.stop(now+len+.02)
    }
    if(notes[tick])play(notes[tick],1,.052)
    if(tick%2===0)play(roots[Math.floor(tick/8)]+[0,7,12,19][tick%8/2],1.6,.04)
    tick=(tick+1)%64
  }
  function soundtrack(){
    const enabled=music.getAttribute('aria-pressed')==='true'
    music.title=enabled?'關閉大廳音樂':'開啟大廳音樂'
    music.setAttribute('aria-label',music.title)
    clearInterval(timer)
    if(!audio)return
    if(enabled && !lobby.hidden && !document.hidden){
      audio.resume().catch(()=>{})
      beat()
      timer=setInterval(beat,232)
    }else audio.suspend().catch(()=>{})
  }
  music.onclick=()=>{
    try{audio??=new AudioContext()}catch{notice('這個瀏覽器不支援大廳音樂。');return}
    music.setAttribute('aria-pressed',music.getAttribute('aria-pressed')!=='true')
    soundtrack()
  }
  document.addEventListener('visibilitychange',soundtrack)
  const full=[...document.querySelectorAll('.fullscreen')]
  for(const btn of full){
    btn.hidden=!document.fullscreenEnabled
    btn.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
        frame?.contentWindow.focus()
      }catch{notice('這個瀏覽器無法切換全螢幕。')}
    }
  }
  document.addEventListener('fullscreenchange',()=>{
    for(const btn of full){
      const on=!!document.fullscreenElement
      btn.title=on?'退出全螢幕':'全螢幕'
      btn.setAttribute('aria-label',btn.title)
      btn.querySelector('use').setAttribute('href',on?'#shrink':'#expand')
    }
  })

  // The pilot has its own chooser and journal. Keep their actual game callbacks
  // and dialogs, surfacing just the four controls in the shared toolbar.
  function pilotActions() {
    const actions=$('#actions')
    actions.replaceChildren()
    for(const sel of ['[data-global=levels]','#gallery','#records','#sound']){
      const original=frame.contentDocument.querySelector(sel)
      if(!original)continue
      const btn=document.createElement('button')
      const sync=()=>{
        btn.innerHTML=original.innerHTML
        btn.title=original.getAttribute('aria-label')||original.textContent
        if(original.hasAttribute('aria-pressed'))btn.setAttribute('aria-pressed',original.getAttribute('aria-pressed'))
        btn.setAttribute('aria-label',btn.title)
      }
      sync()
      btn.onclick=()=>{
        frame.contentWindow.focus()
        if(frame.contentDocument.querySelector('#dialog[open][data-dismiss="false"]'))return
        original.click()
        sync()
      }
      actions.append(btn)
    }
  }
  const edition=$('#edition')
  function editionAction(id,slot) {
    const game=catalog[id], expanded=islandSlots.has(slot)
    edition.hidden=!game?.island||game.extended
    if(edition.hidden)return
    const same=/^[AB]/.test(id)
    const mission=slot.replace(/^science\//,'').split('/')[0]
    const direct=same&&game.missions.includes(mission)?mission+(slot.endsWith('/free')?'/free':''):''
    const target=expanded?(direct||id):(same?'science/':'')+(direct||game.island)
    edition.textContent=expanded?'快玩版':'課堂版'
    edition.title=expanded?'回到原有的選關和成績':'投影、QR Code、情境切換與圖鑑'
    edition.onclick=()=>{
      history.replaceState(history.state,'','#'+target)
      syncPage()
    }
  }
  function select(id,slot){
    if((!known(id)&&id!=='science')||route(slot)!==id)return
    if(played!==id){
      played=id
      if(id!=='science' && lists.recent[0]!==id)remember('recent',[id,...lists.recent.filter(v=>v!==id)])
    }
    frame.title=titleFor(id)
    editionAction(id,slot)
    $('.bar h2').textContent=id==='orbit'?catalog[id].unit:titleFor(id)
    document.title=titleFor(id)+' · 放學遊戲社'
    if(location.hash!=='#'+slot)history.replaceState(history.state,'','#'+slot)
  }
  function leave(){
    if(history.state?.fromLobby)history.back()
    else goToStart()
  }
  $('#home').onclick=()=>{
    const home=frame?.contentDocument?.querySelector('[data-global=home]')
    if(home)home.click()
    else leave()
  }
  function openGame(slot){
    history.pushState({fromLobby:view},'','#'+slot)
    syncPage()
  }
  function showLobby(next,unit){
    const previous=view,last=played,leavingGame=lobby.hidden
    A.library.display(next,unit)
    if(!leavingGame && next===previous){if(next!=='choices')showCards();return}
    if(leavingGame){
      window.dispatchEvent(new Event("arcade-return"))
      edition.hidden=true
      frame=null;played=null
      screen.replaceChildren()
      $('#actions').replaceChildren()
      player.hidden=true;lobby.hidden=false
      document.body.classList.remove('playing')
      soundtrack()
    }
    view=next
    const choosing=view==='choices'
    lobby.classList.toggle('choosing',choosing)
    choices.hidden=!choosing
    library.hidden=choosing
    $('.school-door').hidden=!choosing
    $('#toast').hidden=true
    document.title=choosing?'放學遊戲社':labels[view]+' · 放學遊戲社'
    if(choosing){
      selection.textContent=prompt
      grid.replaceChildren()
    }else showCards()
    if(!previous && !leavingGame)return
    window.scrollTo(0,leavingGame && previous===next?scroll:0)
    const target=choosing
      ? choices.querySelector('[data-view="'+previous+'"]')||choices.querySelector('a')
      : grid.querySelector('[data-id="'+last+'"] a')||grid.querySelector('a')||$('#empty button')
    target.focus({preventScroll:true})
  }
  function syncPage() {
    const slot=location.hash.slice(1),id=route(slot)
    if(!id){
      const place=A.library.read(slot)
      showLobby(place?.view??(Object.hasOwn(lists,slot)?slot:'choices'),place?.group)
      return
    }
    if(frame && slot===frame.dataset.slot)return
    if(!lobby.hidden)scroll=window.scrollY
    lobby.hidden=true;player.hidden=false
    document.body.classList.add('playing')
    soundtrack()
    $('#toast').hidden=true
    $('#actions').replaceChildren()
    $('#home span').textContent=history.state?.fromLobby?'回清單':'回首頁'
    $('#home').setAttribute('aria-label',$('#home span').textContent)
    $('.bar h2').textContent=id==='orbit'?catalog[id].unit:titleFor(id)
    screen.replaceChildren()
    edition.hidden=true
    const island=islandSlots.get(slot)
    const group=island?'science':standalone.includes(id)?id:'pilot'
    const child=document.createElement('iframe')
    const entry=$('#doc-'+group)
    const loading=document.createElement('p')
    loading.setAttribute('role','status')
    loading.textContent='正在載入《'+titleFor(id)+'》…'
    frame=child
    child.dataset.slot=island?.mission&&!slot.includes(island.mission)?(/^[AB]/.test(island.mission)?'science/':'')+island.mission:slot
    if(island?.mission)select(id,child.dataset.slot)
    const course=history.state?.fromLobby
    if(group==='pilot' && isCourse(course) && courses[course].includes(id)){
      child.dataset.courseGames=courses[course].filter(key=>!standalone.includes(key)&&!catalog[key].extended&&catalog[key].term===catalog[id].term).join(' ')
    }
    child.title=titleFor(id)
    if(island){
      child.dataset.science='true'
      child.dataset.route=island.page||('/play/'+island.mission+'?scene=1&v=1'+(island.free?'&mode=free':''))
      child.addEventListener('island-page',event=>{
        if(child!==frame)return
        const next=event.detail.slot
        if(!islandSlots.has(next))return
        child.dataset.slot=next
        select(islandSlots.get(next).id,next)
      })
    }
    child.addEventListener('arcade-home',leave)
    child.addEventListener('arcade-journey',({detail})=>{
      if(frame!==child||!['fab','compute'].includes(group)||route(detail.slot)!==group)return
      child.dataset.slot=detail.slot
      select(group,detail.slot)
    })
    child.addEventListener('arcade-play',({detail})=>{
      if(frame!==child)return
      child.dataset.slot=detail.slot
      select(detail.id,detail.slot)
      pilotActions()
    })
    child.onload=()=>{
      if(frame!==child)return
      loading.remove()
      const doc=child.contentDocument
      if(!doc || !doc.querySelector('body') || (entry.dataset.src && !doc.querySelector('meta[name="arcade-entry"]'))){
        child.remove()
        frame=null
        screen.innerHTML='<p>遊戲載入失敗，請檢查網路後重新整理，或回到清單再試一次。</p>'
        return
      }
      if((group==='compute'||group==='fab')&&!doc.querySelector('#view canvas')){
        child.remove()
        frame=null
        screen.innerHTML='<p>這款遊戲需要 WebGL 顯示 3D 場景。請確認瀏覽器已開啟硬體加速，或按左上角的箭頭挑選其他遊戲。</p>'
        return
      }
      if(group!=='pilot')select(route(child.dataset.slot),child.dataset.slot)
      child.contentWindow.focus()
    }
    if(group==='orbit')child.allow="camera 'self'"
    if(entry.dataset.src)child.src=entry.dataset.src+(island?'#'+child.dataset.route:'')
    else child.srcdoc=JSON.parse(entry.textContent)
    screen.append(loading,child)
  }
  history.scrollRestoration='manual'
  window.addEventListener('popstate',syncPage)
  window.addEventListener('hashchange',syncPage)
  syncPage()
  A.panorama($('#coast'))
  A.sign($('#sign'))
})(Arcade)
