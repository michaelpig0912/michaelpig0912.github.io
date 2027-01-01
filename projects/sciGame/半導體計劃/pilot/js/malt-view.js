/* 以糖棒中心線的弧長為座標。模子、光澤、記號和上一次作品共用相同刻度。 */
(function (A) {
  'use strict';
  const M=A.rules.malt, clamp=A.rules.limit, tau=Math.PI*2;
  const ink='#141c30';
  function stage(canvas,marker) {
    const ctx=canvas.getContext('2d');
    let w=0,h=0,left=0,right=0,axis=0,scale=0;
    const X=z=>left+(right-left)*z/M.LENGTH;
    function size(){
      const box=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
      w=box.width;h=box.height;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      left=clamp(w*.126,45,103);
      right=w-clamp(w*.067,21,64);
      axis=h*.495;
      scale=Math.min((h-66)*.61,w*.17);
      if(marker) {
        marker.style.left=left+'px';
        marker.style.width=(right-left)+'px';
      }
    }
    function paintPath(fill,stroke,width=2) {
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    }
    function line(coords,stroke,width=2) {
      ctx.beginPath();
      coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      paintPath(null,stroke,width);
    }
    function dot(x,y,rx,ry,fill,stroke,width=2) {
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);paintPath(fill,stroke,width);
    }
    function grad(x1,y1,x2,y2,stops) {
      const g=ctx.createLinearGradient(x1,y1,x2,y2);
      for(const [p,c] of stops)g.addColorStop(p,c);
      return g;
    }
    function glint(x,y,r,color) {
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4,d=i%2?r*.29:r;
        ctx.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d);
      }
      ctx.closePath();paintPath(color);
    }
    function label(x,y,text,c) {
      ctx.font='bold '+(w<470?11:13)+'px system-ui, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=c;const width=ctx.measureText(text).width;
      ctx.fillText(text,clamp(x,width/2+6,w-width/2-6),y);
    }
    function pot(t,heat) {
      ctx.save();ctx.translate(left*.54,axis+5);
      const s=Math.min(left/103,(h/2-6)/78);
      ctx.scale(s,s);ctx.lineJoin='round';
      const copper=grad(-39,0,38,0,[[0,'#733622'],[.23,'#bf5c2d'],[.32,'#ffb86a'],[.63,'#ea803a'],[.91,'#ad452b'],[1,'#733022']]);
      // 手把、爐頭和依火力跳動的火焰。
      dot(0,66,45,11,'#11192d');
      ctx.beginPath();ctx.roundRect(-40,48,80,19,6);paintPath('#7085a0',ink,3);
      dot(0,48,39,8,'#617087',ink,3);
      for(let i=0;i<7;i++) {
        const x=i*9-27,y=51-Math.abs(i-3)*1.3;
        const fire=8+(heat*17)*(1+Math.sin(t*8+i)*.28);
        ctx.beginPath();ctx.moveTo(x-5,y);
        ctx.quadraticCurveTo(x-9,y-fire*.6,x+1,y-fire);
        ctx.quadraticCurveTo(x+12,y+3,x-5,y);
        paintPath('#ff8136');
        dot(x,y-4,3.6,5.4,'#ffe164');
      }
      for(const sign of [-1,1]) {
        dot(sign*39,13,11,10,null,ink,9);dot(sign*39,13,11,10,null,'#dc8755',4.5);
      }
      ctx.beginPath();ctx.moveTo(-42,1);ctx.lineTo(-35,30);
      ctx.bezierCurveTo(-29,44,29,44,35,30);ctx.lineTo(42,1);
      paintPath(copper,ink,3);
      dot(0,0,44,14,'#ffbf79',ink,3);
      dot(0,0,39,10,'#923719');
      dot(0,2,36,8,'#f68b0d');
      dot(-17,1,9,2,'#ffde60');
      line([[-31,14],[-28,26]],'#ffedaf',3);
      for(let i=0;i<3;i++){
        const k=(t*.42+i*.3)%1;
        ctx.beginPath();
        ctx.moveTo(-28+i*13,-16-k*29);
        ctx.bezierCurveTo(-39+i*13,-25-k*29,-22+i*13,-31-k*29,-32+i*13,-41-k*29);
        paintPath(null,`rgba(239,249,255,${.7*(1-k)})`,3.9);
      }
      ctx.restore();
    }
    function sticks(x,y,held) {
      ctx.save();ctx.translate(x,y);
      const s=Math.min(1,w/750,h/200);ctx.scale(s,s);ctx.rotate(held?.07:0);
      for(const k of [0,1]) {
        ctx.rotate(k*.154);
        line([[-4,4],[35,-65]],ink,11);
        line([[-4,4],[35,-65]],'#d9893b',7);
        line([[-4,3],[33,-64]],'#ffe1a3',3);
        line([[28,-53],[34,-64]],'#fd6651',7);
        line([[28,-53],[29,-55]],'#fff6d9',6);
      }
      ctx.restore();
    }
    // 用截面線條描出逐漸變化的半徑，在曲面上疊加多層反光。
    function outline(points, factor=1, bottom=-factor) {
      ctx.beginPath();
      const point=(p,f)=>ctx.lineTo(p.x,axis+p.r*f);
      for(const p of points)point(p,factor);
      for(let i=points.length-1;i>=0;i--)point(points[i],bottom);
      ctx.closePath();
    }
    function trace(points,c,width=1.6,dash=[]) {
      ctx.setLineDash(dash);
      for(const sign of [-1,1]) {
        ctx.beginPath();for(const p of points)ctx.lineTo(p.x,axis+sign*p.r);
        paintPath(null,c,width);
      }
      ctx.setLineDash([]);
    }
    function candy(points,t) {
      if(points.length<2)return;
      outline(points);
      paintPath('#e97006','#b3500b',2.2);
      const strips=[[-.99,-.82,'#ffad23'],[-.82,-.60,'#ffd045'],[-.6,-.38,'#ffdc5f'],
        [-.38,-.22,'#ffd64a'],[-.22,.04,'#ffc32e'],[.04,.29,'#ffb218'],[.29,.55,'#ff9a12'],
        [.55,.73,'#fd8611'],[.73,.88,'#e0650a'],[.88,.98,'#c8500e']];
      for(const [a,b,c] of strips){outline(points,a,b+.015);paintPath(c);}
      trace(points,'#ffd170',1.3);
      ctx.save();outline(points);ctx.clip();
      const shine=grad(0,0,w,0,[[0,'#fff9c4'],[.4,'#ffffde'],[.62,'#fff3a8'],[.7,'#fffde2'],[1,'#ffefb9']]);
      outline(points,-.68,-.57);paintPath(shine);
      for(const [y,c] of [[-.25,'#fff4b285'],[.36,'#ffe65a99'],[.68,'#ffbf6380']]){
        ctx.beginPath();
        for(const p of points)ctx.lineTo(p.x,axis+p.r*(y+Math.sin(p.x*.063+t*.5)*.048));
        paintPath(null,c,1.6);
      }
      points.forEach((p,i)=>{
        if(i%35===10 && p.r>12)dot(p.x,axis-p.r*.40,3.8,1.6,'#fffae3');
        if(i%21===3 && p.r>17)dot(p.x,axis+p.r*.24,1.7,1.8,'#ffeb9b');
      });
      ctx.restore();
    }
    function poly(s){
      const pts=s.samples.map((r,i)=>({x:X(i*M.LENGTH/M.SAMPLES),r:r*scale/1000}));
      pts.push({x:X(s.z),r:s.radius*scale});return pts;
    }
    const curves={};
    function draw({active,previous,review,mark,t,passed=false}) {
      if(w<=0||h<=0)return;
      const s=review||active, mold=s.mold;
      ctx.clearRect(0,0,w,h);ctx.save();
      ctx.lineCap='round';ctx.lineJoin='round';
      ctx.setLineDash([3,6]);line([[left,axis],[right,axis]],'#a3d2ff54',1);ctx.setLineDash([]);
      if(!curves[mold])curves[mold]=Array.from({length:181},(_,i)=>{
        const z=i/180*M.LENGTH;return [z,M.target(z,mold)];
      });
      const goal=curves[mold].map(([z,r])=>({x:X(z),r:r*scale}));
      outline(goal);paintPath('#9fcfff25');
      for(let i=0;i<=10;i++) {
        const x=X(i*M.LENGTH/10);
        line([[x,axis-3],[x,axis+3]],'#ffffff3a',1.5);
      }
      pot(t,review?M.heatAt(review.time):active.heat);
      const tip=X(s.z),pts=poly(s);
      if(s.z>0){
        const from=left*.59;
        ctx.beginPath();ctx.moveTo(from,axis+6);
        ctx.quadraticCurveTo(left-8,axis+8,left,axis-pts[0].r);
        ctx.lineTo(left,axis+pts[0].r);ctx.quadraticCurveTo(left-10,axis+11,from,axis+6);
        paintPath('#ffaa24');
        candy(pts,t);
      }
      if(previous) {
        trace(poly(previous),'#b896ff',1.9,[3,5]);
        if(previous.broke) {
          const x=X(previous.z);
          line([[x,axis-20],[x,axis+20]],passed?'#71e6b2':'#ff9a8a',2);
        }
      }
      if(!review||!s.broke) {
        sticks(tip,axis,active.held&&!review);
        dot(tip,axis,Math.max(3,scale*.066),Math.max(4,s.radius*scale),'#ffb51b','#ffe491',1.4);
      }
      trace(goal,'#c3ecff',2,[6,5]);
      line([[right,axis-goal.at(-1).r],[right,axis+goal.at(-1).r]],'#c3ecff',2);
      if (!review) {
        const live=s.status==='pulling',ok=live && !M.fit(s);
        dot(tip,axis,6.4,6.4,ok?'#70ffc9':'white',ink,2);
        if(ok) {
          glint(tip-15,axis-Math.min(s.radius*scale,40)-5,6+2*Math.cos(t*10),'#fff6aa');
          glint(tip+9,axis+Math.min(s.radius*scale,40)+6,5,'#ffffe7');
        }
      } else {
        // 多次放開時保留每個實際位置，不以最接近預測的一次代替。
        const last=s.releases.at(-1);
        const near=M.around(s.releases,s.intent);
        for(const z of s.releases) {
          const x=X(z), y=s.broke && tip-x<12?axis-14:axis;
          line([[x,axis-4],[x,y-16]],'#fafaff',1.4);
          if(near.includes(z))dot(x,y,7,7,'#1a2542','#77fce3',2);
          dot(x,y,3.9,3.9,'white',ink,1.5);
        }
        if(last!==undefined&&(s.broke||s.intent===null)) {
          const x=X(last);
          line([[x,axis-(s.broke&&tip-x<12?18:5)],[x,27]],'white',1.5);
          label(x,15,(s.releases.length>1?'最後鬆手':'鬆手點')+(s.broke?' '+M.position(last):''),'#ffffff');
        }
        if(s.intent!==null) {
          const x=X(s.intent);
          if(!s.broke){
            line([[x,axis-10],[x,24]],'#89ffe5',1.9);
            label(x,14,'預計 '+M.position(s.intent),'#89ffe5');
          }
          line([[x,axis+6],[x,axis+23]],'#89ffe5',2);
          dot(x,axis+23,4,4,'#89ffe5',ink,1.2);
        }
        const z=s.broke?s.z:s.miss?.z;
        if(z!==undefined) {
          const x=X(z), y=s.broke?axis:axis+M.target(z,mold)*scale;
          const r=s.broke?6:4;
          for(const dir of [-1,1]){
            const l=[[x-r,y-r*dir],[x+r,y+r*dir]];
            line(l,ink,6);line(l,'#ff8b94',3.5);
          }
          if(mark===null) {
            line([[x,y+6],[x,h-26]],'#ff9ba1',1.5);
            label(x,h-14,s.broke?'斷點 '+M.position(s.z):s.miss.error>0?'偏粗':'偏細','#ffacb1');
          }
        }
      }
      if(mark!==null) {
        const x=X(mark);
        line([[x,axis+8],[x,h-25]],'#74ffe8',2.3);
        ctx.beginPath();ctx.moveTo(x,axis+1);ctx.lineTo(x+6,axis+8);
        ctx.lineTo(x,axis+15);ctx.lineTo(x-6,axis+8);ctx.closePath();paintPath('#74ffe8',ink,1.5);
        label(x,h-14,review?'下次記號':'我的記號','#74ffe8');
      }
      ctx.restore();
    }
    return {size,draw};
  }
  A.maltStage=stage;
})(Arcade);
