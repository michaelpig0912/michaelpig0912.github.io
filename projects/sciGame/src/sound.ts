import {Options} from './log'
import {clamp,seed} from './math'

/** All notes, footsteps and surf are synthesized locally. The melody leaves
 * long rests for player-made calls. Use one audio graph across scene changes. */
export class Coast{
  private ctx?:AudioContext
  private master!:GainNode
  private dry!:GainNode
  private wind!:AudioBuffer
  private next=0
  private bar=0
  private lastPop=-2
  private muteWhileHidden=false
  constructor(private opt:Options){}
  wake(){
    if(!this.opt.sound)return
    if(!this.ctx){
      try{this.start()}catch{this.ctx=undefined;return}
    }
    if(this.ctx?.state!=='running')this.ctx?.resume().catch(()=>{})
    this.volume()
  }
  volume(){
    if(!this.ctx)return
    this.master.gain.setTargetAtTime(this.opt.sound&&!this.muteWhileHidden?clamp(this.opt.volume)*.78:0,this.ctx.currentTime,.045)
  }
  visible(show:boolean){this.muteWhileHidden=!show;this.volume()}
  private start(){
    const a=this.ctx=new AudioContext()
    this.master=a.createGain();this.master.gain.value=0
    const limit=a.createDynamicsCompressor()
    limit.threshold.value=-13;limit.ratio.value=4;limit.attack.value=.004;limit.release.value=.22
    this.master.connect(limit).connect(a.destination)
    this.dry=a.createGain();this.dry.connect(this.master)
    const delay=a.createDelay(1),feed=a.createGain(),filter=a.createBiquadFilter()
    filter.frequency.value=1800;delay.delayTime.value=.31;feed.gain.value=.175
    this.dry.connect(delay).connect(filter).connect(feed).connect(delay);feed.connect(this.master)
    this.wind=a.createBuffer(1,a.sampleRate*8,a.sampleRate)
    const d=this.wind.getChannelData(0),random=seed(6216)
    for(let i=0;i<d.length;i++)d[i]=random()*2-1
    for(let i=0;i<3;i++){
      const src=a.createBufferSource(),sea=a.createBiquadFilter(),v=a.createGain()
      src.buffer=this.wind;src.loop=true;src.start(0,i*1.56)
      sea.type=i===1?'bandpass':'lowpass'
      sea.frequency.value=[405,1980,170][i];sea.Q.value=.43
      v.gain.value=[.17,.029,.21][i]
      const lfo=a.createOscillator(),depth=a.createGain()
      lfo.frequency.value=[.116,.137,.081][i]
      depth.gain.value=v.gain.value*.76
      lfo.connect(depth).connect(v.gain);lfo.start(0)
      src.connect(sea).connect(v).connect(this.master)
    }
    this.next=a.currentTime+1
  }
  private voice(hz:number,end:number,vol:number,dur:number,delay=0,attack=.013,type:OscillatorType='sine'){
    const a=this.ctx!,t=a.currentTime+delay
    const o=a.createOscillator(),v=a.createGain()
    o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur*.85)
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+attack)
    v.gain.exponentialRampToValueAtTime(.0001,t+dur)
    o.connect(v).connect(this.dry);o.start(t);o.stop(t+dur+.02)
  }
  private rustle(hz:number,amp:number,dur:number,delay=0){
    const a=this.ctx!,t=a.currentTime+delay
    const o=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain()
    o.buffer=this.wind;o.playbackRate.value=.85+Math.random()*.25
    f.type='bandpass';f.frequency.value=hz;f.Q.value=.72
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+dur*.19);v.gain.exponentialRampToValueAtTime(.0001,t+dur)
    o.connect(f).connect(v).connect(this.dry)
    o.start(t,Math.random()*5);o.stop(t+dur+.02)
  }
  private pluck(f:number,v=.11,t=0,d=1.75){
    this.voice(f*1.004,f,v,d,t,.012)
    this.voice(f*2.004,f*2,v*.31,d*.72,t,.009)
    this.voice(f*3.02,f*3,v*.1,d*.29,t,.006)
    this.rustle(f*4,.011,.07,t)
  }
  tick(area:number,quiet:boolean){
    const a=this.ctx
    if(!a||!this.opt.sound||a.state!=='running'||this.muteWhileHidden)return
    if(quiet){this.next=a.currentTime+1.2;return}
    if(this.next>a.currentTime+.04)return
    const notes=[[0,7,14,16,14,9,7],[4,7,9,16,19,14,7],[-3,4,7,9,14,7,4],[-5,2,9,12,14,9,2]]
    const base=[0,2,1,3,0,1,2,3][this.bar%8],melody=notes[base]
    const chord=[0,3,1,2][base]
    const f=(n:number)=>220*Math.pow(2,n/12)
    const pitch=(area===3?-.5:0)+1
    const phrase=this.bar%2===0?[0,1.25,2,2.72,4.8,5.32,6.7]:[0,1.9,3.05,3.53,5.3,6.3,6.78]
    for(let i=0;i<7;i++){
      const v=(i===0?.063:.043)*(area===2?.76:1)
      this.pluck(f(melody[i])*pitch,v,phrase[i],i===4?3.5:2.45)
    }
    this.voice(f(melody[0]-12),f(melody[0]-12),.084,6.9,0,.37)
    this.voice(f(melody[chord]),f(melody[chord]),.025,6.3,.6,.85)
    this.bar++;this.next=a.currentTime+10.6+(this.bar%3)*2.45
  }
  play(id:string,n=0){
    if(!this.ctx||!this.opt.sound||this.muteWhileHidden)return
    switch(id){
      case 'open':
        this.rustle(670,.39,.34);this.rustle(2600,.13,.125,.076)
        this.voice(204,122,.24,.18,.07,.005,'triangle')
        this.voice(950,750,.09,.09,.085,.002)
        break
      case 'close':
        this.rustle(1880,.19,.22);this.voice(292,186,.14,.18,.135,.006,'triangle');break
      case 'plip':{
        if(this.ctx.currentTime-this.lastPop<.047)return
        this.lastPop=this.ctx.currentTime
        const f=[263,330,392,440,587,494,392,660,524,350][n%10]
        this.voice(f*.66,f*1.9,.14,.172)
        this.rustle(f*6,.052,.21);break
      }
      case 'step':
        if(n===3||n===1){this.rustle(n===3?480:2450,.046,.144);if(n===3)this.voice(149,91,.07,.135)}
        else {this.rustle(1150,.091,.175);this.voice(275,536,.021,.082,.032)}
        break
      case 'page':case 'paper':
        this.rustle(1370,id==='page'?.155:.072,.26);this.rustle(2890,.05,.11,.14);break
      case 'click': this.rustle(1700,.06,.09);this.voice(650,490,.072,.083,0,.003);break
      case 'chirp':this.voice(570,890,.081,.116);this.voice(916,680,.095,.15,.1);break
      case 'glass': this.pluck(909,.095,0,.66);this.pluck(1230,.07,.157,.55);break
      case 'tapGlass':this.pluck(934,.123,0,.76);this.voice(232,153,.17,.11);break
      case 'tick': this.voice(1274,866,.075,.082);this.voice(813,600,.08,.12,.108);break
      case 'glance':this.pluck(n===1?659:880,.151,0,1.35);this.rustle(3172,.095,.13);break
      case 'friend':this.pluck(443,.098);this.pluck(664,.11,.185);break
      case 'align':case 'shine':case 'float':
        for(const [i,f] of [329,494,659,740].entries())this.pluck(f*(n===2?1.122:1),.081,.103*i)
        break
      case 'gull':this.voice(892,1270,.021,.32,0,.095);this.voice(1230,844,.028,.48,.225,.09);break
      case 'shell':this.pluck([392,494,659][n%3],.16,.03,3);break
      case 'answer':{
        const hz=[196,247,329.5][n%3]
        this.voice(hz*.98,hz,.17,2.47,0,.1)
        this.voice(hz*1.985,hz*2,.084,1.64,.01,.14)
        this.pluck(hz*2,.046,.15,1.8);break
      }
      case 'choir':for(const [i,f] of [392,494,659].entries())this.pluck(f*.5,.143,.96+.43*i,3.9); break
      case 'knock':this.voice(182,109,.29,1.32);this.voice(441,330,.096,1.25,.51);break
      case 'whale':case 'calf':{
        const f=id==='calf'?393:[165,196,147,247][n%4]
        this.voice(f*.855,f*1.05,.246,2.25,0,.23)
        this.voice(f*1.94,f*2.1,.091,2.46,.034,.24)
        this.pluck(f*2,.071,0,2)
        break
      }
      case 'bloop':this.voice(424,142,.088,.325);break
    }
  }
}
