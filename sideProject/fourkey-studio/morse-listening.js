'use strict';
// Listening practice shares the verified Morse table, never the sending answer.
let listenAnswer='', listenQuestionNumber=0, listenPlayed=false, listening=false;
let listenTimer=null, listenRun=0;
const listenNodes=new Set();
function closeAudio(){
  const context=audioContext;audioContext=null;soundEnd=0;
  if(context)context.close().catch(()=>{});
}
function updateListeningControls(){
  $('listenPlay').disabled=!prefs.sound;
  $('listenPlay').textContent=listening?'↻ 重新播放':listenPlayed?'↻ 重播題目':'▶ 播放題目';
  $('listenStop').disabled=!listening;
  $('listenSubmit').disabled=!listenPlayed || listening;
}
function stopListening(){
  ++listenRun;clearTimeout(listenTimer);listenTimer=null;
  for(const osc of listenNodes){try{osc.stop();}catch{}}
  listenNodes.clear();listening=false;updateListeningControls();
}
function chooseListeningAnswer(){
  const category=$('listenCategory').value;
  const kind=category==='all'?pick(['letter','digit','symbol','word','mixed']):category;
  if(kind==='letter' || kind==='digit')return pick([...(kind==='letter'?alphabet:digits)].filter(char=>char!==listenAnswer));
  return drawTarget(kind,listenAnswer);
}
function newListeningTask(){
  stopListening();listenAnswer=chooseListeningAnswer();++listenQuestionNumber;listenPlayed=false;
  $('listenQuestion').textContent='第 '+listenQuestionNumber+' 題 · '+listenAnswer.length+' 個字元';
  $('listenAnswer').value='';$('listenFeedback').textContent='';
  $('listenHint').hidden=true;$('listenHint').textContent='';
  $('listenReveal').hidden=true;$('listenReveal').textContent='';
  $('listenPlayback').textContent=prefs.sound?'按「播放題目」開始，不會先顯示答案。':'聲音已關閉，請在右上角開啟聲音。';
  updateListeningControls();
}
// Every time unit is one dot: mark 1/3, intra-character gap 1, letter gap 3.
function listeningTimeline(answer,unit){
  const events=[];let cursor=0;
  for(const [index,char] of [...answer].entries()){
    if(index)cursor+=3*unit;
    const code=encode.get(char);
    for(const [i,mark] of [...code].entries()){
      if(i)cursor+=unit;
      const duration=(mark==='.'?1:3)*unit;
      events.push({start:cursor,duration});cursor+=duration;
    }
  }
  return {events,duration:cursor};
}
async function playListening(){
  if(practiceMode!=='listen' || !listenAnswer || !prefs.sound)return;
  stopListening();const run=listenRun;listening=true;updateListeningControls();
  $('listenPlayback').textContent='正在播放，仔細聽長短音…';
  try{
    const context=audioContext ||= new AudioContext();
    if(context.state==='suspended')await context.resume();
    if(run!==listenRun || practiceMode!=='listen' || !prefs.sound)return;
    if(context.state!=='running')throw Error('audio unavailable');
    const timeline=listeningTimeline(listenAnswer,Number($('listenSpeed').value)/1000);
    const start=context.currentTime+.06;
    for(const event of timeline.events){
      const osc=context.createOscillator(),gain=context.createGain();
      const begin=start+event.start,end=begin+event.duration;
      osc.frequency.value=620;gain.gain.setValueAtTime(0,begin);
      gain.gain.linearRampToValueAtTime(.12,begin+.005);
      gain.gain.setValueAtTime(.12,end-.006);gain.gain.linearRampToValueAtTime(0,end);
      osc.connect(gain);gain.connect(context.destination);listenNodes.add(osc);
      osc.onended=()=>{listenNodes.delete(osc);osc.disconnect();gain.disconnect();};
      osc.start(begin);osc.stop(end);
    }
    listenTimer=setTimeout(()=>{
      if(run!==listenRun)return;
      listening=false;listenPlayed=true;listenTimer=null;updateListeningControls();
      $('listenPlayback').textContent='播放完畢。輸入答案，或按「重播題目」再聽一次。';
      $('listenAnswer').focus();
    },Math.ceil((start+timeline.duration-context.currentTime)*1000)+40);
  }catch{
    if(run!==listenRun)return;
    stopListening();$('listenPlayback').textContent='目前無法播放聲音。請確認瀏覽器允許音訊，再按播放題目重試。';
  }
}
function switchPractice(mode){
  if(mode===practiceMode)return;
  clearTimeout(timer);pending='';capturing=null;stopListening();closeAudio();
  practiceMode=mode;
  $('sendPractice').hidden=mode!=='send';$('listenPractice').hidden=mode!=='listen';
  $('sendMode').setAttribute('aria-pressed',String(mode==='send'));
  $('listenMode').setAttribute('aria-pressed',String(mode==='listen'));
  $('practiceIntro').textContent=mode==='send'?'一鍵短音，一鍵長音。打完一個字元後稍停，譯文就會出現。':'反過來練：先聽摩斯長短音，再猜字母、數字、單字或符號。';
  $('binding').textContent='';sync();render();
  if(mode==='listen'){
    if(!listenAnswer)newListeningTask();
    else $('listenPlayback').textContent=prefs.sound?'按播放題目，重新聽這一題。':'聲音已關閉，請在右上角開啟聲音。';
    $('listenPlay').focus();
  }
}
function normalizeListeningAnswer(value){
  return value.normalize('NFKC').trim().toUpperCase().replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-');
}
$('sendMode').onclick=()=>switchPractice('send');
$('listenMode').onclick=()=>switchPractice('listen');
$('listenPlay').onclick=playListening;
$('listenStop').onclick=()=>{stopListening();$('listenPlayback').textContent='已停止。按播放題目可從頭再聽一次。';};
$('listenNext').onclick=()=>{newListeningTask();playListening();};
$('listenCategory').onchange=()=>{newListeningTask();$('listenPlay').focus();};
$('listenSpeed').onchange=()=>{stopListening();$('listenPlayback').textContent='速度已更新。按播放題目重新聽。';};
$('listenShowHint').onclick=()=>{
  $('listenHint').textContent=[...listenAnswer].map(char=>pretty(encode.get(char))).join(' / ');
  $('listenHint').hidden=false;
};
$('listenShowAnswer').onclick=()=>{
  $('listenReveal').textContent='答案是「'+listenAnswer+'」。可以重播對照著聽，或換一題。';
  $('listenReveal').hidden=false;
};
$('listenForm').onsubmit=e=>{
  e.preventDefault();
  if(!listenPlayed || listening)return;
  const answer=normalizeListeningAnswer($('listenAnswer').value);
  if(!answer){$('listenFeedback').textContent='先輸入你聽到的答案。';$('listenAnswer').focus();return;}
  if(answer!==listenAnswer){
    $('listenFeedback').textContent='還不對，再聽一次試試；也可以看長短碼提示。';
    $('listenAnswer').focus();$('listenAnswer').select();return;
  }
  const completed=listenAnswer;newListeningTask();
  $('listenFeedback').textContent='答對「'+completed+'」！已換下一題。';
  playListening();
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && listening){stopListening();$('listenPlayback').textContent='播放已暫停。回來後按播放題目重新聽。';}
});
updateListeningControls();
