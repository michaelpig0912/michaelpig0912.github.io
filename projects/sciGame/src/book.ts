import {Progress,pages,entries,Note} from './log'
import {pt,seed} from './math'
import {island,compass} from './chart'
import {umbrella,crab,glass,shell,flower} from './actors'
import {begin,Brush,drawText,ink,line,oval,stroke} from './pen'

export const icon=(name:string)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
export const close='<button type="button" class="dismiss" data-do="dismiss" title="關閉（Esc）" aria-label="關閉">'+icon('close')+'</button>'
export function specimen(c:Brush,i:number,seen:Note[]){
  c.save();c.scale(c.canvas.width/330,c.canvas.height/216);c.lineCap=c.lineJoin='round'
  c.clearRect(0,0,330,216)
  const rng=seed(2201)
  if(i!==4){
    for(let j=0;j<73;j++){
      const x=rng()*262+21,y=158+rng()*32
      oval(c,x,y,rng()*30,rng()*7,undefined,'#14798639',.68)
      line(c,x,y+rng()*6,x+7+rng()*23,y+3,'#31564a47',.81)
    }
  }
  if(i===0){
    flower(c,pt(124,163),2.9,0,1,0)
    flower(c,pt(252,176),1.85,.98,2,0)
    stroke(c,'M249 66Q271 78 269 104M265 99L269 104L275 96','#a0432a',1.4)
    for(let j=0;j<5;j++)oval(c,262+rng()*23,118+rng()*23,2+rng()*3,2+rng()*3,undefined,'#19707e9a',1.2)
  }else if(i===1){
    crab(c,pt(153,170),0,0,.2,seen.includes('crabhat')?1:0,.1,3.25)
    stroke(c,'M76 116Q51 90 75 64M249 127Q265 111 258 100M256 137Q274 124 272 108','#a0552d',1.2)
  }else if(i===2){
    begin(c,150,82,.43)
    stroke(c,'M0 -7L0 97Q2 114 12 106','#664529',4)
    stroke(c,'M-1 45L-1 94','#daa160',2)
    umbrella(c,0,0,-.47,1,0,1.2)
    c.restore()
  }else if(i===3){
    glass(c,pt(148,145),0,2.83)
    stroke(c,'M229 55C307 49 272 151 228 158M238 151L227 159L240 163','#156579',1.4)
  }else if(i===4){
    compass(c,75,132,.58)
    island(c,6,132,54,ink,false,.94)
    island(c,6,242,111,'#a53623',true,1.22)
    c.setLineDash([3,6]);stroke(c,'M105 105 Q109 157 173 170 T299 120','#a4422a',2)
    c.setLineDash([]);drawText(c,'秋',251,43,19,'#a4422a')
  }else{
    for(let j=0;j<3;j++){
      const found=seen.includes(('shell'+j) as Note)
      c.globalAlpha=found?1:.22
      shell(c,pt(72+j*95,135-j%2*45),2.2,found,j)
    }
  }
  c.restore()
}
export class Notebook{
  private list:number[]
  private real=false
  private get page(){return this.list[this.index]}
  private index=0
  constructor(private s:Progress,public root:HTMLElement,last:number,private keep:(p:number)=>void,private sfx:(id:string,n?:number)=>void){
    this.list=pages.map((_,i)=>i).filter(i=>s.seen.some(n=>entries[n][0]===i))
    this.index=Math.max(0,this.list.indexOf(last))
    this.draw()
  }
  turn(n:number){
    this.real=false
    this.index=(this.index+n+this.list.length)%this.list.length
    this.draw();this.sfx('page')
  }
  key(code:string){
    if(['ArrowLeft','KeyQ'].includes(code))this.turn(-1)
    if(['ArrowRight','KeyE'].includes(code))this.turn(1)
  }
  private draw(){
    const i=this.page,p=pages[i]
    this.keep(i)
    const parts=this.s.seen.filter(k=>entries[k][0]===i)
    const notes=parts.map((id,n)=>'<button class="note" type="button" data-note="'+id+'" aria-pressed="'+this.s.circled.includes(id)+'"><span>'+'一二三四五六七'[n]+'</span><span>'+entries[id][1]+'</span></button>').join('')
    const sounds=i===5?'<div class="row">'+['shell0','shell1','shell2'].map((k,j)=>this.s.seen.includes(k as Note)?'<button class="plain" data-play="'+j+'">'+icon('shell')+' '+['灘','隘','池'][j]+'</button>':'').join('')+'</div>':''
    const science='<div class="fact"><h3>'+p.tag+'</h3><p>'+p.fact+'</p><p>'+p.fiction+'</p>'+('link' in p&&p.link?'<a target="_blank" rel="noopener noreferrer" href="'+p.link+'">查閱資料來源 ↗</a>':'')+'</div>'
    const tabs=this.list.map((k,j)=>'<button class="booktab" aria-pressed="'+(j===this.index)+'" data-page="'+j+'">'+pages[k].title+'</button>').join('')
    this.root.innerHTML='<div class="journal-wrap">'+
      '<nav class="tabrow" aria-label="看過的事物">'+tabs+'</nav>'+
      '<article class="card openbook">'+close+
      '<section class="plate"><div class="rule">未明群島　／　'+p.place+'<em>'+String(i+1).padStart(2,'0')+'</em></div>'+
      '<h2>'+p.title+'<span class="seal">島上所見</span></h2><canvas width="792" height="518" aria-label="'+p.title+'插圖"></canvas>'+
      '<p>'+p.caption+'</p></section>'+
      '<section class="rightpaper"><div class="rule">'+(this.real?'海的另一面':'今天看見的事')+'<small id="counter"></small></div>'+
      '<div class="leaves">'+(this.real?science:notes+sounds)+'</div>'+
      '<button id="flipside" aria-pressed="'+this.real+'">'+(this.real?'回到我的觀察 ↶':'現實裡也有嗎？ ↗')+'</button></section></article>'+
      '<footer class="bookfoot"><button data-jump="-1" aria-label="上一頁">'+icon('prev')+'</button><span>自然觀察手帳　'+(this.index+1)+' / '+this.list.length+'</span><button data-jump="1" aria-label="下一頁">'+icon('next')+'</button></footer></div>'
    specimen(this.root.querySelector('canvas')!.getContext('2d')!,i,this.s.seen)
    const tabsEl=this.root.querySelector<HTMLElement>('.tabrow')!
    const active=tabsEl.querySelector<HTMLElement>('[aria-pressed=true]')!
    tabsEl.scrollLeft=Math.max(0,active.offsetLeft-(tabsEl.clientWidth-active.offsetWidth)/2)
    const count=()=>{
      const n=parts.filter(id=>this.s.circled.includes(id)).length
      this.root.querySelector('#counter')!.textContent=this.real?'現實對照':n?'圈了 '+n+' 筆':'點一下，圈起來'
    }
    count()
    this.root.querySelectorAll<HTMLButtonElement>('[data-note]').forEach(el=>el.onclick=()=>{
      const id=el.dataset.note as Note
      const ix=this.s.circled.indexOf(id)
      if(ix===-1)this.s.circled.push(id);else this.s.circled.splice(ix,1)
      el.setAttribute('aria-pressed',String(ix===-1))
      count();this.keep(i);this.sfx('paper')
    })
    this.root.querySelectorAll<HTMLButtonElement>('[data-page]').forEach(el=>el.onclick=()=>this.turn(Number(el.dataset.page)-this.index))
    this.root.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach(el=>el.onclick=()=>this.turn(Number(el.dataset.jump)))
    this.root.querySelectorAll<HTMLButtonElement>('[data-play]').forEach(el=>el.onclick=()=>this.sfx('shell',Number(el.dataset.play)))
    this.root.querySelector<HTMLButtonElement>('#flipside')!.onclick=()=>{
      this.real=!this.real;this.draw();this.sfx('page');this.root.querySelector<HTMLButtonElement>('#flipside')!.focus({preventScroll:true})
    }
  }
}
