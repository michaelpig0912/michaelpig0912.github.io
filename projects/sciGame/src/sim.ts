import {clamp,dist,mix,pt,Pt,TAU,towards,turn} from './math'
import {backwash,bounds,cave,crabRoutes,decision,entry,exit,flowers,fork,inMoon,inRockShade,inShade,lanes,Motion,project,registrationError,shells,sluices,steerTo,walkable} from './world'
import {entries,Note,Options,Progress} from './log'
import {Duet,instruments} from './duet'

export interface Cues{
  sound:(s:string,v?:number)=>void
  record:(page?:number)=>void
  panel:(id:'map'|'finish')=>void
  fade:(id:number)=>void
}
export type Input={dx:number;dy:number;spin:number;slow:boolean}
export type Echo={at:number;x:number;small:boolean}
const shellId=['shell0','shell1','shell2'] as const
export const pickup=pt(202,508), frame=pt(1074,501), front=pt(618,480)
export class Sim{
  p=pt()
  target:Pt|null=null
  face=1
  away=false
  stride=0
  speed=0
  clock=0
  quiet=0
  open=false
  lift=0
  angle=0
  turnTarget:number|null=null
  drag=false
  blooms=flowers(0)
  fx:Motion[]=[]
  bird=-1
  birdAt=12
  birdHits=0
  footprint=0
  crab=pt()
  crabDist=0
  scuttle=0
  route=0
  gap=0
  protectedFor=0
  sunny=0
  hat=0
  teased=0
  moonTime=0
  lastMoon=-1
  underMoon=0
  lastTurn=-9
  lastClose=-8
  stillFor=0
  scurry=0
  running=0
  shelterX=0
  sunOnCap=false
  capAngle=0
  forkShown=false
  returning=false
  caveTime=0
  sign=0
  routeWait=0
  ball=pt()
  ballMode:'idle'|'go'|'loop'|'gone'='idle'
  ballDist=0
  loops=0
  turning=0
  contact=0
  knock=0
  deflect=0
  bounced=false
  ballWait=0
  whistle=0
  shellPulse=0
  shellReady=true
  guideTime=0
  activeHint=false
  notice=''
  noticeUntil=0
  journey=0
  beats:number[]=[]
  lastBeat=-20
  echo:Echo[]=[]
  lastReply=-10
  played=0
  finale=0
  atEnd=false
  concert:Duet|null=null
  lastBeatPos=pt()
  map={x:-112,y:74,rot:-18,side:0}
  constructor(public save:Progress,public options:Options,public cues:Cues){
    this.reset(save.area)
  }
  get area(){return this.save.area}
  get u(){return project(this.p,this.angle,this.lift)}
  get crabActive(){return this.area!==2||this.save.ball===0}
  get ballId(){return this.save.ball}
  get canRead(){return this.save.chart>0}
  get chartDone(){return this.save.chart===3}
  get solved(){return this.save.done}
  get canPlay(){return this.area===3&&this.chartDone&&this.solved&&this.seen('choir')}
  get finalLate(){return this.finale>0&&this.finale<3.4}
  get shell(){return shells[this.area]}
  get hasShell(){return this.seen(shellId[this.area])}
  get nearShell(){return !!this.shell&&(dist(this.shell,this.p)<119||dist(this.shell,this.u)<99)}
  get lost(){return this.area===1&&!this.canGo&&!this.returning&&dist(this.crab,this.p)>237&&!inShade(this.u,this.crab)}
  get nearEnd(){return this.area===3&&this.p.y<=577&&this.p.x>393&&this.p.x<918}
  get spotted(){return this.seen('friend')}
  get hintReady(){return this.quiet>19||this.loops>=2||this.activeHint}
  get canGo(){
    if(this.area===0)return this.spotted
    if(this.area===1)return this.save.stage>=4
    return this.area===2&&this.ballId===3
  }
  seen(id:Note){return this.save.seen.includes(id)}
  private record(id:Note){
    if(!this.seen(id)){this.save.seen.push(id);this.cues.record(entries[id][0]);return true}
    return false
  }
  say(txt:string,d=3){
    this.notice=txt;this.noticeUntil=this.clock+d
  }
  progress(){
    this.quiet=0;this.guideTime=0;this.activeHint=false;this.cues.record()
  }
  reset(id:number){
    const s=this.save
    s.area=id;s.memory=Math.max(id,s.memory)
    this.p={...entry[id]};this.target=null;this.face=id===2?-1:1;this.away=false
    this.clock=0;this.stride=0;this.speed=0;this.quiet=0
    this.open=id===1;this.lift=this.open?1:0;this.angle=id===1?-Math.PI/2:id===0?.93:0
    this.turnTarget=null;this.drag=false;this.turning=0
    this.blooms=flowers(id);this.fx=[];this.bird=-1;this.birdAt=id===0?7:29;this.birdHits=0
    this.crab=[pt(399,404),pt(159,407),pt(1064,453),pt(393,557)][id]
    this.crabDist=0;this.route=0;this.gap=0;this.scuttle=0;this.protectedFor=0;this.sunny=0;this.hat=0
    this.teased=0;this.lastMoon=-1;this.underMoon=this.stillFor=0;this.lastTurn=this.lastClose=-8
    this.scurry=this.running=this.shelterX=0;this.sunOnCap=this.forkShown=this.returning=false
    this.moonTime=0;this.caveTime=0;this.sign=0;this.routeWait=0
    if(id===1){
      if(s.stage>=4)this.crab={...cave}
      else if(s.choices){this.route=s.choices;this.crab={...fork};this.p=pt(198,311)}
      else if(s.stage===3){this.crab={...fork};this.crabDist=crabRoutes[0].total;this.p=pt(207,330)}
    }
    if(id===0&&!s.seen.length){this.record('rain')}
    if(id===2)this.record('found')
    this.ballMode=s.ball===3?'gone':'idle';this.ball=s.ball===3?pt(132,119):lanes[s.ball].point(0)
    this.ballDist=0;this.contact=0;this.knock=0;this.deflect=0;this.bounced=false;this.ballWait=0;this.loops=0
    this.whistle=0;this.shellPulse=0;this.shellReady=true;this.guideTime=0;this.activeHint=false
    this.notice='';this.noticeUntil=0
    this.journey=0
    this.echo=[];this.played=0;this.lastReply=-9;this.finale=0;this.atEnd=false;this.concert=null
    this.beats=[];this.lastBeat=-20;this.footprint=0
    this.map=s.chart>=2?{x:0,y:0,rot:0,side:0}:{x:-112,y:74,rot:-18,side:0}
    if(id===3&&s.chart===1)this.p=pt(370,551)
    if(id===3&&s.chart>=2)this.p=pt(853,551)
    if(id===3)this.crab=pt(this.p.x+78,this.p.y+13)
  }
  visit(id:number){
    if(this.journey||id>3||id<0||id>this.save.memory+1)return
    this.journey=1;this.cues.fade(id)
  }
  point(x:number,y:number){
    this.returning=false;this.target=walkable(this.area,pt(x,y))
  }
  rotate(ang:number){
    if(!this.open)this.toggle()
    this.turnTarget=turn(ang)
  }
  toggle(){
    if(this.finale||this.journey||this.concert)return
    this.open=!this.open
    this.cues.sound(this.open?'open':'close')
    this.turnTarget=null
    if(!this.open){
      this.lastClose=this.clock
      if(this.area===0&&this.spotted){this.scurry=.73;this.shelterX=this.crab.x+this.face*29}
    }else this.scurry=0
    if(this.open){
      if(this.record('open'))this.progress()
      if(this.area===3&&this.chartDone&&this.nearEnd){
        this.reply(); return
      }
    }
    if(this.area<3&&this.open&&this.save.beat.length===0){
      const d=this.clock-this.lastBeat
      if(d>.21&&d<2.4&&dist(this.lastBeatPos,this.p)<39)this.beats.push(d)
      else this.beats=[]
      this.lastBeat=this.clock;this.lastBeatPos={...this.p}
      if(this.beats.length>=2){
        this.save.beat=this.beats.slice();this.cues.record()
      }
    }
  }
  get interaction():string{
    if(this.finale||this.concert)return ''
    switch(this.area){
      case 0:return this.canGo&&dist(this.p,exit)<153?'沿岸走':this.nearShell?'聽海螺':''
      case 1:return this.canGo&&dist(this.p,cave)<154?'進石窟':this.nearShell?'聽海螺':this.lost?'回到小蟹身邊':''
      case 2:return this.canGo&&dist(this.p,pt(139,173))<172?'循聲去碼頭':this.nearShell?'聽海螺':''
      case 3:
        if(!this.canRead&&dist(this.p,pickup)<148)return '撈起浮球'
        if(this.canRead&&dist(this.p,frame)<188)return this.chartDone?'重看海圖':'攤開海圖'
        if(this.canPlay&&this.nearEnd)return '和海合奏'
        if(this.chartDone&&this.nearEnd)return this.atEnd?'再聽一次':'向山打招呼'
        return ''
      default:return ''
    }
  }
  action(){
    if(!this.interaction||this.journey)return false
    if(this.interaction==='和海合奏'){this.listen();return true}
    if(this.interaction==='回到小蟹身邊'){
      if(!this.open)this.toggle()
      this.point(this.crab.x-88,this.crab.y-48)
      this.returning=true
      this.cues.sound('chirp')
      return true
    }
    if(this.interaction==='聽海螺'){
      if(this.hasShell){this.soundShell();return true}
      this.point(this.shell.x-96,this.shell.y-96)
      if(!this.open)this.toggle()
      this.say('螺口有一道月牙痕。轉轉傘，讓它曬到那彎月亮。',5)
      this.activeHint=true;this.guideTime=12
      return true
    }
    if(this.area<3){this.visit(this.area+1);return true}
    this.target=null
    if(!this.canRead){
      this.save.chart=1;this.record('get');this.progress();this.say('漁網接住了它。裡頭藏著一張舊海圖。',4)
      this.cues.sound('glass');this.splash(pickup,14)
    }else if(dist(this.p,frame)<188){
      this.cues.panel('map')
    }else if(!this.open)this.toggle()
    else this.reply()
    return true
  }
  adjustMap(dx:number,dy:number,rot:number){
    if(this.save.chart!==1)return
    const m=this.map
    m.x=clamp(m.x+dx,-175,175);m.y=clamp(m.y+dy,-107,107);m.rot=clamp(m.rot+rot,-35,35)
    if(registrationError(m.x,m.y,m.rot)<(this.options.assist?24:13)){
      m.x=m.y=m.rot=0;this.save.chart=2;this.record('match');this.progress();this.cues.sound('align')
    }
  }
  markIsland(right:boolean){
    if(this.save.chart!==2)return
    if(right){
      this.save.chart=3;this.record('move');this.progress()
      this.cues.sound('shine')
    }else this.cues.sound('paper')
  }
  useHint(){
    if(this.concert){this.say('三顆螺都試試看。等海面靜下來，留意最右邊那一點光。',5);return}
    if(this.area===0&&this.spotted)this.birdAt=this.clock+.25
    this.activeHint=true;this.guideTime=18
    this.say(this.hint,6.5);this.cues.sound('page')
  }
  get goal(){
    if(this.area===0){
      if(!this.seen('open'))return '試著撐開紅傘'
      if(!this.spotted)return '替瓶蓋蟹遮遮陽'
      return this.clock<12&&!this.seen('turn')?'轉轉傘，看看花叢裡的月亮':'帶瓶蓋蟹往右，沿海岸走'
    }
    if(this.area===1){
      if(this.canGo)return '到石窟口會合'
      if(this.lost||this.returning)return '小蟹停下來等你了'
      if(this.save.stage===3&&!this.route)return this.open?'把傘影帶往岩蔭或近路':'撐開傘，帶小蟹選一條路'
      return this.route===1?'沿著岩蔭，照顧缺口處的小蟹':'讓小蟹一路走在陰影裡'
    }
    if(this.area===2){
      if(this.ballMode==='go')return '跟著浮球，看看水往哪裡流'
      if(this.ballMode==='loop')return '球打了個轉……'
      return ['讓紅浮球離開花叢','讓浮球轉進左邊的水道','送浮球進左上方的暗渠','跟著水紋，找出暗渠的另一端'][this.ballId]
    }
    if(!this.canRead)return '看看左邊的舊漁網'
    if(!this.chartDone)return '把海圖帶到右邊的小屋'
    if(this.concert)return '敲幾個音。停一下，聽聽看。'
    if(this.canPlay)return this.nearEnd?'三顆潮音螺，剛好能唱一首歌':'把潮音螺帶到棧橋中央'
    if(this.atEnd)return '聽聽回聲，或從暫停選單回訪海岸'
    if(this.finale)return '聽，海上有回音'
    return this.nearEnd?'在棧橋前端撐傘，等一等':'到棧橋中央，向遠山打個招呼'
  }
  get hint(){
    if(this.guideTime>0&&this.nearShell&&!this.hasShell)return '試著把傘洞漏下來的光轉到螺殼上。'
    if(this.area===0)return !this.spotted?'待在小蟹左上方，再撐傘。牠喜歡陰影。':'看海鳥的影子。等牠飛過，帶小蟹往右走。'
    if(this.area===1){
      if(this.canGo)return '走到右上方的洞口，按一下互動。'
      if(this.save.stage===3&&!this.route)return '移動傘影，讓小蟹跟著你往崖邊或海邊走。'
      return '站在小蟹左上方，讓傘影蓋住牠。別讓破洞漏光！'
    }
    if(this.area===2)return ['還記得傘一撐開，腳邊的花怎麼了嗎？','靠球的花擋路，上面那朵卻剛好能幫球轉彎。','讓兩旁的花躲進陰影。中間那朵，得曬到一點光。','左上方的暗渠有聲音。走近查看。'][this.ballId]
    return ['左邊漁網裡有一點紅，走近浮球再伸手。','到右側屋簷下，讓兩張紙上的島嶼重疊。','打開牆上的海圖，指出移動過的島。','靠近棧橋中央的邊沿，開傘後讓山有時間回應。'][this.save.chart]
  }
  get helper():Pt|null{
    if(this.activeHint&&this.nearShell&&!this.hasShell)return pt(this.shell.x-96,this.shell.y-95)
    if(this.area===0)return this.spotted?exit:pt(this.crab.x-96,this.crab.y-50)
    if(this.area===1)return this.canGo?cave:pt(this.crab.x-96,this.crab.y-50)
    if(this.area===2)return this.ballId===3?pt(158,210):null
    return !this.canRead?pickup:!this.chartDone?pt(1054,532):pt(623,513)
  }
  private emit(kind:Motion['kind'],p:Pt,life:number,k=1,v=pt()){
    if(this.fx.length<180)this.fx.push({kind,pos:{...p},time:0,duration:life,velocity:v,k})
  }
  splash(p:Pt,count=6){
    this.emit('wave',p,.64,1.4)
    for(let i=0;i<count;i++)this.emit('spray',p,.24+Math.random()*.35,Math.random()*2.4+1,pt(Math.random()*114-57,-Math.random()*97-32))
  }
  private soundShell(){
    this.shellPulse=1;this.emit('tone',this.shell,1.1)
    this.cues.sound('shell',this.area)
  }
  private touchShell(dt:number){
    const s=this.shell
    if(!s)return
    this.shellPulse=Math.max(0,this.shellPulse-dt)
    if(!inMoon(this.u,s)){
      this.shellReady=true;this.whistle=0;return
    }
    this.whistle+=dt
    if(this.whistle>.19&&this.shellReady){
      this.shellReady=false;this.soundShell()
      if(this.record(shellId[this.area])){
        this.say('螺殼裡，藏著一顆音符。')
        this.progress()
        if(shellId.every(k=>this.seen(k))){
          this.cues.sound('choir');this.record('choir')
          this.say('三個聲音湊齊了。遠處也跟著唱了起來。',4.2)
        }
      }
    }
  }
  private walk(dt:number,input:Input){
    const p=this.p,old={...p}
    let pace=(input.slow?65: this.open?159:211)*dt
    if(!input.slow&&this.open&&this.area===1&&this.route===2&&!this.canGo&&
       (input.dx>0||this.target&&this.target.x>p.x)&&inShade(this.u,this.crab)){
      // On the exposed crossing, walk with a crab that is still under the canopy.
      // The player can break away by lowering the umbrella.
      const gap=this.crab.x-p.x
      pace*=mix(.51,1,clamp((gap-53)/102))
    }
    if(input.dx||input.dy){
      this.target=null
      const mag=Math.hypot(input.dx,input.dy)
      p.x+=pace*input.dx/Math.max(1,mag);p.y+=pace*.8*input.dy/Math.max(1,mag)
    }else if(this.target){
      towards(p,this.target,pace)
    }
    const b=bounds(this.area,p.x)
    p.x=b.x;p.y=clamp(p.y,b.top,b.bottom)
    const d=dist(p,old)
    if(this.target&&(dist(p,this.target)<2||d<.015))this.target=null
    if(!this.target)this.returning=false
    this.speed=mix(this.speed,clamp(d/dt/132),clamp(15*dt))
    if(d>.07){
      if(Math.abs(p.x-old.x)>.09)this.face=p.x>old.x?1:-1
      this.away=p.y-old.y<-.15
      this.stride+=d*.065
      this.footprint+=d
      if(this.footprint>39){
        this.footprint-=39
        const foot=pt(p.x+Math.sign(Math.cos(this.stride))*10,p.y+2)
        this.cues.sound('step',this.area)
        if(this.area===0||this.area===2){
          this.emit('trail',foot,.75,.78)
          this.emit('spray',foot,.24,2.3,pt((old.x-p.x)*12,-33))
        }else if(this.area===1)this.emit('sand',foot,3,this.face)
        if(this.area===0&&this.blooms.some(f=>!f.shaded&&dist(f,p)<70))this.record('steps')
      }
    }
    const angleBefore=this.angle
    if(this.open&&input.spin){
      this.angle=turn(this.angle+input.spin*dt*(input.slow?.95:2.52))
      this.turnTarget=null;this.turning+=dt
    }else if(this.open&&this.turnTarget!==null){
      const d=turn(this.turnTarget-this.angle)
      const step=clamp(d,-dt*12,dt*12)
      this.angle=turn(this.angle+step)
      if(Math.abs(d)<.01)this.turnTarget=null
      this.turning+=Math.abs(step)/3
    }else if(this.open&&this.options.assist&&!this.drag&&!this.target&&this.speed<.3){
      const target=this.nearShell&&!this.hasShell?this.shell:this.area===2&&this.ballId===2?this.blooms[5]:null
      if(target){
        const u=this.u, aim=steerTo(u,target)
        this.angle=turn(this.angle+turn(aim-this.angle)*clamp(dt*11))
        if(this.lift>.99&&dist(target,u.lit)<16&&!inMoon(u,target)&&!input.dx&&!input.dy){
          const dest=walkable(this.area,pt(p.x+target.x-u.lit.x,p.y+target.y-u.lit.y))
          towards(p,dest,dt*48)
        }
      }
    }
    if(Math.abs(turn(this.angle-angleBefore))>.001)this.lastTurn=this.clock
    if(this.turning>.1)this.record('turn')
    this.lift=clamp(this.lift+dt*(this.open?5.5:-7))
  }
  get birdPos(){return pt(-142+this.bird*1580,412+35*Math.cos(this.bird*TAU))}
  private ecology(dt:number){
    if(this.area===0&&this.clock>this.birdAt){
      this.bird=0;this.birdAt=this.clock+42;this.birdHits=0;this.cues.sound('gull')
    }
    if(this.bird>=0){
      this.bird+=dt*(this.activeHint?.16:.31)
      if(this.bird>1)this.bird=-1
    }
    const u=this.u
    let hole=-1,cover=0
    for(let i=0;i<this.blooms.length;i++){
      const b=this.blooms[i]
      const underBird=this.bird>=0&&dist(this.birdPos,b)<72
      const surge=this.area===2&&this.ballMode==='go'&&this.ballDist<119&&sluices[this.ballId].fold.includes(i)
      const shaded=inShade(u,b)||underBird||surge
      if(shaded&&!underBird)cover++
      if(inMoon(u,b)&&!shaded)hole=i
      b.age+=dt
      if(shaded!==b.shaded){
        b.age=0;b.shaded=shaded
        if(shaded){
          this.cues.sound('plip',i)
          this.splash(b,underBird&&i===4?14:4)
          if(underBird){this.birdHits++;if(this.birdHits>=3)this.record('shadow')}
        }else if(this.clock-this.lastClose<.2&&this.area===0&&this.bird<0)this.record('fold')
      }
      const to=shaded?1:0
      const speed=shaded?35:14
      b.velocity+=(to-b.closed)*speed*speed*dt-b.velocity*speed*1.52*dt
      b.closed=clamp(b.closed+b.velocity*dt,-.04,1.025)
    }
    this.stillFor=this.bird<0&&this.speed<.08&&cover>0&&this.lift===1?this.stillFor+dt:0
    if(this.stillFor>1.5)this.record('still')
    if(hole!==this.lastMoon){
      if(this.lastMoon>=0&&this.blooms[this.lastMoon].shaded&&this.underMoon>.09&&this.speed<.2&&this.clock-this.lastTurn<.22)this.record('swap')
      this.underMoon=0
    }
    if(hole>=0&&cover>0&&this.lift===1){
      this.underMoon+=dt
      if(this.underMoon>.12)this.record('moon')
    }
    this.lastMoon=hole
    this.touchShell(dt)
  }
  private escort(dt:number){
    const u=this.u,c=this.crab,s=this.save
    const covered=inShade(u,c)
    this.moonTime=inMoon(u,c)?this.moonTime+dt:0
    if(this.moonTime>.04&&!this.sunOnCap){
      this.sunOnCap=true;this.capAngle=this.angle
      this.sunny=1.4;this.teased++
      this.cues.sound('chirp')
      if(this.teased>=2){this.hat=1.8;this.record('crabhat')}
    }
    if(this.moonTime===0&&(!this.open||Math.abs(turn(this.angle-this.capAngle))>.47||this.area===1&&this.sunny===0))this.sunOnCap=false
    this.sunny=Math.max(0,this.sunny-dt)
    this.hat=Math.max(0,this.hat-dt)
    const old={...c}
    if(this.area===0){
      if(!this.spotted){
        if(covered){
          this.protectedFor+=dt
          if(this.protectedFor>.26){
            this.record('friend');s.stage=Math.max(s.stage,1);this.progress()
            this.cues.sound('friend');this.emit('ring',c,.9)
            this.say('傘下多了一位乘客。',2.4)
          }
        }else{
          this.protectedFor=0
          const tide=this.options.soft?0:Math.sin(this.clock*2)
          towards(c,walkable(0,pt(this.p.x+89+tide*22,this.p.y+44+5*tide)),dt*103)
        }
      }else{
        const xstem=this.p.x+27+Math.sin(this.clock*1.8)*4
        let to=this.open?pt(xstem,this.p.y+56):pt(this.p.x+37,this.p.y+17)
        if(this.scurry>0){
          this.scurry-=dt
          if(this.scurry>.29)to=pt(this.shelterX,c.y+Math.abs(Math.sin(this.scurry*9))*2)
          if(this.scurry<.29&&this.scurry+.001+dt>=.29)this.cues.sound('tick')
        }
        if(this.open&&this.sunny>.28&&!this.hat)to=pt(u.x-12,u.y+9)
        const d=dist(to,c)
        if(d>5)towards(c,walkable(0,to),dt*clamp(d*5,44,248))
        if(this.speed>.18)this.running+=dist(c,old)
        if(this.running>56)this.record('crab')
        if(dist(this.p,exit)<88&&dist(c,exit)<160&&this.clock>1.8)this.visit(1)
      }
    }else if(this.area===1){
      if(this.returning){this.sign=mix(this.sign,0,dt*13);return}
      if(s.stage>=4){
        this.caveTime+=dt
        if(this.caveTime>1.6&&dist(this.p,cave)<98)this.visit(2)
        return
      }
      const road=crabRoutes[this.route]
      if(!this.route&&this.crabDist>=road.total){
        this.routeWait+=dt
        if(s.stage<3){
          s.stage=3;this.progress()
          this.say('牠看看岩壁，又看看海。',3.2)
          this.cues.sound('chirp')
        }
        if(!this.forkShown){
          this.forkShown=true;this.target=null
        }
        if(this.routeWait>.5&&this.lift>.82&&u.x>c.x-21&&dist(c,u)<238){
          const upper=u.y<c.y-19,lower=u.y>c.y+19
          if(upper||lower||u.x>c.x+74){
            this.route=upper?1:2;s.choices=this.route;this.crabDist=0
            this.say(upper?'沿著岩壁，涼快多了。':'走近路。等一下，別跑太快！',2.7)
            this.progress()
          }
        }
      }else{
        const want=road.point(this.crabDist+19)
        const natural=inRockShade(c)&&this.route!==0
        const light=covered||natural
        const lead=(this.open&&inShade(u,want))||inRockShade(want)
        const near=covered||dist(this.p,c)<238||this.route===1&&natural&&this.p.x>c.x
        if(light&&near){
          this.gap=0
          if((lead||covered)&&this.sunny<1.18){
            this.crabDist=Math.min(road.total,this.crabDist+dt*(natural?66:92))
          }
        }else{
          this.gap+=dt
          if(this.gap>2.1&&this.gap-dt<=2.1&&!natural){
            this.cues.sound('chirp');this.emit('ring',c,.98)
            if(this.options.guide&&!this.lost&&this.noticeUntil<this.clock){
              this.say(this.moonTime>.01?'一點光落在瓶蓋上。轉轉傘柄。':'牠縮回去了。把傘影挪到牠腳下。',3.3)
            }
          }
          if(this.gap>1.15&&!natural&&this.crabDist>0){
            this.crabDist=Math.max(0,this.crabDist-dt*31)
          }
        }
        const dst=road.point(this.crabDist)
        c.x=dst.x;c.y=dst.y
        if(this.route&&this.crabDist>=road.total-.1){
          this.record(this.route===1?'cliff':'shore')
          s.stage=4;this.progress();this.cues.sound('friend');this.say('小蟹朝洞裡敲了兩下。')
        }
      }
    }else if(this.area===2){
      if(s.ball===0){
        this.knock=Math.max(0,this.knock-dt)
        if(this.ballMode==='idle'&&!this.seen('home')){
          for(const t of [.57,.94])if(this.clock-dt<t&&this.clock>=t){
            this.cues.sound('tapGlass');this.knock=.34
            this.splash(this.ball,4)
            if(t>.7)this.record('home')
          }
        }
        const to=this.ballMode==='idle'?pt(1057+Math.sin(this.clock*3)*5-this.knock*42,432):pt(1103,473)
        towards(c,to,129*dt)
      }
    }else{
      const end=this.finale||this.atEnd
      const to=pt(this.p.x+(this.p.x>1000?-75:79),this.p.y+(end?-3:13))
      towards(c,walkable(3,to),dt*clamp(dist(c,to)*5.4,52,252))
      if(this.finalLate)this.hat=Math.max(this.hat,.8)
    }
    const step=dist(old,c)
    this.scuttle+=step*.19
    this.sign=mix(this.sign,step>.13?1:0,dt*13)
    if(step>.22&&this.area!==1&&Math.random()<dt*4)this.emit('trail',c,.55,.5)
  }
  private floating(dt:number){
    this.deflect=Math.max(0,this.deflect-dt)
    if(this.ballMode==='gone')return
    const i=this.ballId
    if(this.ballMode==='idle'){
      this.ballWait+=dt
      const result=decision(i,this.blooms)
      if(result==='stop'||this.ballWait<.48)this.contact=0
      else this.contact+=dt
      if(this.contact>.53){
        this.contact=0;this.ballMode=result==='go'?'go':'loop'
        this.ballDist=0;this.bounced=false;this.splash(this.ball)
        this.cues.sound('glass')
        this.noticeUntil=0
      }
      return
    }
    const ok=this.ballMode==='go'
    const route=ok?lanes[i]:backwash[i-1]
    const pace=ok?107:175
    this.ballDist+=dt*pace
    this.ball=route.point(this.ballDist)
    if(ok&&i>0&&!this.bounced&&dist(this.ball,this.blooms[sluices[i].keep])<45){
      this.deflect=.76;this.bounced=true
      this.cues.sound('glance',i)
      this.splash(this.ball,9)
      this.emit('ring',this.ball,.52)
    }
    if(Math.random()<dt*7)this.emit('trail',this.ball,.65,.58)
    if(this.ballDist>=route.total){
      this.ballMode='idle';this.ballWait=0
      if(ok){
        this.save.ball++;this.loops=0
        this.progress();this.splash(this.ball);this.cues.sound('float',this.ballId)
        if(i===0)this.say('球還想往前。水草分成了兩路。')
        if(i===1){this.record('guide');this.say('喀。球擦著花邊，拐了個彎。',3.6)}
        if(i===2){
          this.record('sluice');this.ballMode='gone'
          this.say('咚！岩壁的另一邊，傳來空心的聲音。',4)
          this.cues.sound('knock');this.emit('ring',this.ball,2)
        }
      }else{
        this.loops++;this.record('round')
        this.cues.sound('bloop')
        if(this.loops===1)this.say(i===1?'繞回來了。上面那朵能不能擋住它？':'兩側得讓路，中間得留一道光。',4.7)
        else if(this.loops===2)this.say('需要幫忙時，點一下左上的提示。',3.5)
      }
    }
  }
  private reply(){
    if(this.clock-this.lastReply<1||this.finale)return
    this.played++;this.lastReply=this.clock
    this.progress()
    const list=this.save.beat.length?this.save.beat:[.48,.82]
    const schedule=(d:number,small:boolean)=>{
      this.echo.push({at:this.clock+d,x:small?852:631,small})
    }
    let t=.64;schedule(t,false)
    for(const n of list){t+=clamp(n,.38,1.4);schedule(t,false)}
    schedule(t+.88,true)
    if(this.played===1){
      this.finale=t+4.32;this.target=null;this.p.y=clamp(this.p.y,480,545);this.away=true
      this.say('風停了。',1.6)
    }
  }
  listen(){
    if(!this.canPlay||this.finale)return
    this.echo=[];this.target=null;this.open=false;this.lift=0;this.drag=false;this.speed=0
    this.noticeUntil=this.guideTime=0;this.activeHint=false
    this.cues.sound('page')
    if(this.concert){
      this.concert=null;this.p=pt(611,524);this.away=true
      return
    }
    this.concert=new Duet()
    this.p=pt(326,565);this.face=1;this.away=false
    this.crab=pt(695,603)
  }
  perform(n:number){
    if(!this.concert)return
    if(n===-1)this.concert.replay(this.save.score,this.clock)
    else this.concert.tap(n,this.clock)
  }
  private music(dt:number){
    const duo=this.concert!
    duo.advance(this.clock,voice=>{
      if(voice.from==='hand'){
        this.cues.sound('shell',voice.n)
        this.emit('tone',instruments[voice.n],.83)
      }else if(voice.from==='sea'){
        this.cues.sound('answer',voice.n)
      }else{
        this.cues.sound('calf')
        this.emit('ring',pt(961,292),1.9)
        if(this.record('duet'))this.say('等等。最後一聲離岸邊好近。',3.4)
      }
    })
    if(duo.changed){
      this.save.score=duo.sequence;this.cues.record()
    }
    const v=duo.events[duo.events.length-1]
    const goal=pt(v?.from==='hand'?instruments[v.n].x:693,599)
    const step=towards(this.crab,goal,dt*380)
    this.scuttle+=step*.21;this.sign=mix(this.sign,step>.13?1:0,dt*13)
    this.sunny=v?.from==='last'&&this.clock-v.t<.89?.66:0
  }
  private pier(dt:number){
    if(this.finale>0){
      this.finale-=dt
      if(this.open&&this.finale<3.98){this.open=false;this.cues.sound('close')}
      this.lift=clamp(this.lift+dt*(this.open?5:-6))
      if(this.finale<=0){
        this.finale=0;this.save.done=true;this.atEnd=true
        this.record('echo');this.progress();this.cues.panel('finish')
      }
    }
    for(const reply of this.echo){
      if(this.clock-dt<reply.at&&reply.at<=this.clock){
        this.cues.sound(reply.small?'calf':'whale',this.echo.indexOf(reply))
        if(!reply.small)this.emit('tone',this.crab,.58)
        if(reply.small){
          this.record('echo');this.say('……多了一聲。',2.7)
          this.emit('ring',pt(854,270),1.6)
        }
      }
    }
    this.echo=this.echo.filter(r=>r.at>this.clock-3.2)
  }
  tick(dt:number,input:Input){
    if(this.journey)return
    this.clock+=dt;this.quiet+=dt
    this.guideTime=Math.max(0,this.guideTime-dt)
    if(!this.guideTime)this.activeHint=false
    if(this.concert)this.music(dt)
    else{
      if(!this.finale)this.walk(dt,input)
      else this.speed*=.75
      this.ecology(dt)
      if(this.crabActive)this.escort(dt)
      if(this.area===2)this.floating(dt)
      if(this.area===3)this.pier(dt)
    }
    for(const m of this.fx){
      m.time+=dt
      m.pos.x+=m.velocity.x*dt;m.pos.y+=m.velocity.y*dt
      if(m.kind==='spray')m.velocity.y+=311*dt
    }
    this.fx=this.fx.filter(m=>m.time<m.duration)
  }
}
