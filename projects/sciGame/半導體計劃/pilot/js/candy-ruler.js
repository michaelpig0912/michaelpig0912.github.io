// Optional length reading using the very same samples as malt-view.js.
// The lab's virtual scale is 1 cm per model unit. The screen isn't a real ruler.
(function(A){
  'use strict';
  A.candyRuler=function(samples,modal){
    const parts=['前段','中段','後段'];
    const ticks=Array.from({length:21},(_,n)=>{
      const x=18+n*15,major=n%5===0;
      return `<path d="M${x} 57v${major?23:13}" stroke="#21324d" stroke-width="${major?2:1.4}"/>
        ${major?`<text x="${x}" y="97" text-anchor="middle" fill="#21324d" font-size="15">${n}</text>`:''}`;
    }).join('');
    modal('糖棒有多粗？',`
      <div id="candy-ruler">
        <div class="ruler-parts" role="group" aria-label="測量的位置">
          ${parts.map(part=>`<button type="button">${part}</button>`).join('')}
        </div>
        <svg viewBox="0 0 336 107" role="img">
          <rect width="336" height="107" rx="10" fill="#21324d"/>
          <rect x="6" y="56" width="324" height="47" rx="4" fill="#fff0bf"/>
          ${ticks}
          <g id="candy-slice">
            <rect x="0" y="9" width="1" height="43" fill="#dc6c14"/>
            <rect x=".045" y="9" width=".885" height="43" fill="#ffac29"/>
            <rect x=".125" y="9" width=".19" height="43" fill="#ffdc66"/>
            <rect x=".17" y="9" width=".056" height="43" fill="#fff7bd"/>
          </g>
          <path d="M18 52v14" stroke="#fff" stroke-width="1.5"/>
          <path id="candy-edge" d="M0 8v68" stroke="#ef5860" stroke-width="2" stroke-dasharray="4 2"/>
        </svg>
        <p>每小格是 1 毫米。從 0 讀到紅線，估讀到小數第一位。</p>
        <form>
          <label for="width-reading">直徑</label>
          <input id="width-reading" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="0.0" aria-describedby="ruler-message">
          <span>毫米</span><button class="button yellow">核對</button>
        </form>
        <p id="ruler-message" role="status"></p>
        <p class="dialog-note">這是模擬測量，誤差在 0.1 毫米內都算正確。練習不影響分數。</p>
      </div>`,[{id:'ok',text:'回到糖攤'}]);
    const root=document.querySelector('#candy-ruler');
    const buttons=[...root.querySelectorAll('.ruler-parts button')];
    const reading=root.querySelector('input'),message=root.querySelector('#ruler-message');
    let diameter;
    function select(i){
      const index=Math.round((samples.length-1)*(i+1)/4);
      // Stored radii are in thousandths. The diameter in millimetres is 2 × r × 10.
      diameter=samples[index]/50;
      const width=15*diameter;
      root.querySelector('#candy-slice').setAttribute('transform',`translate(18 0) scale(${width} 1)`);
      root.querySelector('#candy-edge').setAttribute('transform',`translate(${18+width} 0)`);
      const tenths=Math.round(diameter*10),tick=Math.floor(tenths/10),fraction=tenths%10;
      const rest=fraction?'後再過十分之 '+fraction+' 格':'的刻度上';
      root.querySelector('svg').setAttribute('aria-label',`糖棒${parts[i]}，起點是 0，紅線約在第 ${tick} 小格${rest}。`);
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
      reading.value='';message.textContent='';delete message.dataset.correct;
    }
    buttons.forEach((button,i)=>button.onclick=()=>select(i));
    root.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const value=reading.value.normalize('NFKC').trim();
      const valid=/^(?:\d{1,2})?\.\d$/.test(value) && Number(value)<=20;
      const correct=valid && Math.abs(Number(value)-diameter)<=.100001;
      message.dataset.correct=String(correct);
      if(!valid)message.textContent='請填 0 到 20 的數字，留一位小數，例如 8.0。';
      else if(correct)message.textContent=`讀對了！直徑約 ${diameter.toFixed(1)} 毫米。換一段試試看。`;
      else message.textContent=`偏${Number(value)>diameter?'大':'小'}了。先數完整的格子，再估讀最後一格。`;
    };
    select(1);
  };
})(Arcade);
