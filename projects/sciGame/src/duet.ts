import {pt} from './math'

// The instrument stores button pitches and relative game time. There is no
// microphone, wall-clock recording, network data or externally generated audio.
export type NoteEvent={n:number;t:number}
export type Tone=NoteEvent&{from:'hand'|'sea'|'last'}
export const instruments=[pt(466,534),pt(639,534),pt(812,534)]
export const voices=[pt(490,248),pt(657,210),pt(815,179)]
export function readScore(raw:unknown):NoteEvent[]{
  if(!Array.isArray(raw))return []
  const notes:NoteEvent[]=[]
  for(const x of raw.slice(0,8)){
    if(!x||![0,1,2].includes(x.n)||!Number.isFinite(x.t))break
    if(!notes.length?x.t!==0:x.t<=notes[notes.length-1].t||x.t>notes[notes.length-1].t+1.36)break
    notes.push({n:x.n,t:x.t})
  }
  return notes
}
export class Duet{
  private seq:NoteEvent[]=[]
  private start=0
  private pending:Tone[]=[]
  private last=-10
  private waiting=false
  events:Tone[]=[]
  changed=false
  get singing(){return this.pending.length>0||this.waiting}
  get sequence(){return this.seq.map(x=>({...x}))}
  private plan(){
    const t=this.start+this.seq[this.seq.length-1].t+1.3
    this.pending=this.seq.map(note=>({t:t+note.t,n:note.n,from:'sea'}))
    const last=this.pending[this.pending.length-1]
    if(new Set(this.seq.map(x=>x.n)).size===3){
      this.pending.push({n:last.n,t:last.t+.77,from:'last'})
    }
    this.waiting=true
  }
  tap(n:number,now:number){
    if(this.last>now-.085||![0,1,2].includes(n))return
    if(this.last<now-1.3||this.seq.length>=8){
      this.seq=[];this.start=now
    }
    this.seq.push({n,t:now-this.start})
    this.last=now
    this.plan()
    this.pending.unshift({n,t:now,from:'hand'})
  }
  replay(score:NoteEvent[],now:number){
    if(!score.length)return
    this.start=now+.18;this.seq=score.map(x=>({...x}));this.last=-10
    this.plan()
    this.pending=[...this.seq.map(({t,n}):Tone=>({n,t:t+this.start,from:'hand'})),...this.pending]
  }
  advance(now:number,play:(voice:Tone)=>void){
    this.changed=false
    while(this.pending.length&&this.pending[0].t<=now){
      const voice=this.pending.shift()!
      if(voice.from==='sea'&&this.waiting){
        this.changed=true;this.waiting=false;this.last=-10
      }
      this.events.push(voice)
      play(voice)
    }
    this.events=this.events.filter(e=>now-e.t<2.55)
  }
}
