import {readScore,NoteEvent} from './duet'
export const pages=[
  {title:'含光花',place:'月牙灘',caption:'傘都撐開了，怎麼還漏了一朵？',tag:'硨磲（巨蚌）',
   fact:'硨磲伸出殼的那圈「花邊」上，長著許多小眼睛。陰影突然掠過，牠可能會迅速縮回去。',fiction:'含光花是這裡的想像。牠會乖乖等到光回來，才再探頭。',link:'https://www.journals.uchicago.edu/doi/10.2307/1541850'},
  {title:'瓶蓋蟹',place:'斜陽隘',caption:'腳步聲，聽起來像一小把米。',tag:'寄居蟹的家',
   fact:'許多寄居蟹會用空螺殼保護柔軟的腹部。身體長大後，牠們還得找更合身的新家。',fiction:'這隻會追著傘影的小蟹是虛構的。海邊的瓶蓋還是帶走吧。',link:'https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/hermit-crab'},
  {title:'破紅傘',place:'月牙灘',caption:'這個洞，暫時不補了。',tag:'光走的路',
   fact:'光在均勻的空氣裡大致沿直線走。傘面擋住陽光，破洞讓光穿過，落到地上的亮斑就跟著洞走。',fiction:'這裡把陽光簡化成平行的光線。真實的光斑，邊緣也可能模糊。',link:'https://stv.naer.edu.tw/watch/298163'},
  {title:'玻璃浮球',place:'迴潮池',caption:'球裡好像藏了什麼。',tag:'玻璃也能浮',
   fact:'實心玻璃會沉，一顆密封的中空玻璃球卻可能浮起來。把裡頭的空氣也算進去，整顆球的平均密度可以比水小。',fiction:'含光花把玻璃球穩穩擋向另一條水路，是這座潮池才有的把戲。',link:'https://www.sciencelearn.org.nz/resources/3181-building-science-concepts-floating-and-sinking'},
  {title:'舊海圖',place:'舊碼頭',caption:'海圖上沾了兩種顏色的鹽漬。',tag:'會移動的島',
   fact:'義大利的菲布雷諾湖裡，有座長著樹的小浮島。風吹和地下湧泉帶來的水流，會把它推到不同位置。',fiction:'這座湖裡的小島，是風和水推著走的。棧橋外那座會回話的山，得在群島的故事裡找。',link:'https://www.parchilazio.it/postafibreno-schede-32155-isola_galleggiante'},
  {title:'潮音螺',place:'沿岸',caption:'再聽一次。',tag:'殼裡的海浪',
   fact:'靠近耳朵的螺殼，就像一個會挑聲音的空房間。周圍的聲音在殼裡共鳴，有些音高會變得比較明顯。',fiction:'這些螺殼喜歡月牙形的光，還會合奏。這是群島的故事。',link:'https://alumni.berkeley.edu/california-magazine/july-august-2007-summer-travel-issue/glad-you-asked/'}
]
export const entries={
 shadow:[0,'鳥飛過去，含光花一路縮下去。噗、噗、噗。水珠倒是飛得老高。'],
 steps:[0,'我把腳踩得好響。腳邊那朵連動都沒動。'],
 fold:[0,'傘一收，水裡又冒出一圈藍花邊。'],
 swap:[0,'我只轉了一下傘柄。剛才還曬著太陽的那朵，縮回去了。'],
 still:[0,'我站著沒動。被傘影蓋住的那幾朵，一直沒探頭。'],
 crab:[1,'走了幾步才發現，一個瓶蓋跟在我後面。底下露出八隻小腳。'],
 friend:[1,'傘下多了一位乘客。牠沒有買票。'],
 crabhat:[1,'第二次曬到太陽，牠撿了片碎貝殼，自己當傘。'],
 cliff:[1,'到了岩壁底下，牠就敢自己走了。'],
 shore:[1,'我們抄了近路。牠一邊走，一邊拿鉗子擦汗。'],
 home:[1,'到了石窟。牠敲了兩下玻璃，才肯把我放走。'],
 rain:[2,'這把紅傘，是從靠海的傘架上借來的。'],
 open:[2,'陽光從洞裡漏下來。沙灘上多了一彎月亮。'],
 turn:[2,'轉傘的時候，腳邊的月亮也轉了。'],
 moon:[2,'同一片傘影裡，小月亮底下那朵還是開著的。'],
 found:[3,'有張紙在裡頭！我看見一條細細的墨線。'],
 round:[3,'又漂回來了。球跟著海草，海草跟著水。'],
 guide:[3,'差一點就又繞一圈。幸好那朵花擋了它一下。'],
 sluice:[3,'兩朵躲開，一朵留下。這回聲音是從石壁後面來的。'],
 get:[4,'漁網裡的浮球裂了一道縫。捲在裡頭的紙，一點也沒濕。'],
 match:[4,'六座島都疊上了。還差一座。'],
 move:[4,'我用指尖量了量。那座島，從紙的這頭走到了那頭。'],
 echo:[4,'我明明已經把傘收起來了。剛才多了一聲。'],
 shell0:[5,'淺灘上的螺，聲音聽起來像吹過玻璃瓶口。'],
 shell1:[5,'沙裡這顆響得亮亮的。'],
 shell2:[5,'這顆的尾音特別長，像不肯說完的話。'],
 choir:[5,'最後一顆螺響起來的時候，海那頭把三個音都唱了一遍。'],
 duet:[5,'試了三個不同的音。最後那個小小的尾音，從山腳以外的海面冒出來了。']
} as const
export type Note=keyof typeof entries
export type Progress={
  area:number; seen:Note[]; circled:Note[]; beat:number[]; stage:number;
  choices:number; ball:number; chart:number; done:boolean; memory:number; score:NoteEvent[]
}
export const fresh=():Progress=>({area:0,seen:[],circled:[],beat:[],stage:0,choices:0,ball:0,chart:0,done:false,memory:0,score:[]})
export type Options={sound:boolean;soft:boolean;assist:boolean;guide:boolean;volume:number}
export const defaultOptions=():Options=>({sound:true,soft:false,assist:true,guide:true,volume:.65})
export function readSave(raw:string|null):Progress|null {
  try{
    const p=JSON.parse(raw||'null')
    if(!p||![0,1,2,3].includes(p.area)||!Array.isArray(p.seen)||!Array.isArray(p.circled))return null
    const notes=(v:unknown[])=>Array.from(new Set(v.filter((n):n is Note=>typeof n==='string'&&Object.hasOwnProperty.call(entries,n))))
    const s=fresh()
    s.seen=notes(p.seen);s.circled=notes(p.circled).filter(n=>s.seen.includes(n))
    s.beat=Array.isArray(p.beat)?p.beat.filter((n:unknown)=>typeof n==='number'&&n>=.1&&n<=2.5).slice(0,5):[]
    s.done=!!p.done
    s.score=readScore(p.score)
    for(const k of ['area','memory','stage','choices','ball','chart'] as const){
      const limit={area:3,memory:3,stage:5,choices:2,ball:3,chart:3}[k]
      if(Number.isInteger(p[k])&&p[k]>=0&&p[k]<=limit)s[k]=p[k]
    }
    s.memory=Math.max(s.memory,s.area)
    if(s.done)s.memory=3
    if(!s.seen.length)s.seen=['rain']
    return s
  }catch{return null}
}
