/* 放學遊戲社。純遊戲規則與瀏覽器分開，方便重現一組操作。 */
(function (root) {
  'use strict';
  const limit = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const LENGTH = 5.2, STEP = 1 / 60, SAMPLES = 260;
  const molds = ['classic', 'classic', 'gourd'];
  const moldName = { classic: '原味糖棒', gourd: '小葫蘆' };

  // 沿用《一粒沙的千層樓》js/w1_candy.js。最後一根的腰部與肩部都是連續曲線。
  function target(z, mold) {
    if (z < .9) return .13;
    if (z < 1.9) return .13 + .245 * (1 - Math.cos((z - .9) * Math.PI));
    if (mold === 'gourd' && z > 2.05 && z < 4.25) {
      return .62 - .15 * (1 - Math.cos((z - 2.05) * Math.PI / 1.1));
    }
    return .62;
  }
  const tolerance = z => z < .9 ? .09 : .07;
  const heatAt = t => .5 + .32 * Math.sin(t * .55) + .12 * Math.sin(t * 1.7 + 1);

  function fresh(mold) {
    return {
      mold, t: 0, frames: 0, speed: .4, radius: .3, z: 0, heat: heatAt(0),
      held: false, good: 0, streak: 0, longest: 0, status: 'ready',
      samples: [300], releases: [], interrupted: [], firstMiss: null,
      run: null, waistMiss:null, waistRun:null, events:[], endAction:null
    };
  }
  function input(s, held, interrupted = false) {
    if (s.status === 'done' || s.status === 'broke' || held === s.held) return;
    s.held = held;
    s.endAction = held ? 'hold' : interrupted ? 'interrupted' : 'release';
    s.events.push([s.frames,held?1:interrupted?-1:0]);
    if (held) {
      s.status = 'pulling';
    } else if (interrupted) {
      s.interrupted.push(s.z);
    } else {
      s.releases.push(s.z);
    }
  }
  function fit(s) {
    const d = s.radius - target(s.z, s.mold);
    return Math.abs(d) < tolerance(s.z) ? 0 : Math.sign(d);
  }
  const score = s => Math.round(s.good / LENGTH * 100);
  // 一次只記錄變更輸入的時間點。存檔不包含可被沿用的「仍在按住」狀態。
  function freeze(s) {
    if (s.status!=='pulling'||s.held)throw Error('先暫停再保存糖棒');
    return {frames:s.frames,events:s.events.map(e=>e.slice())};
  }
  function thaw(mold,frozen) {
    const s=fresh(mold);
    if(!frozen||!Number.isInteger(frozen.frames)||frozen.frames<0||frozen.frames>3900)return null;
    // 固定的 60 Hz 讓重播不依賴這次載入時的顯示更新率。
    let i=0;
    for(let f=0;f<=frozen.frames;f++) {
      while(i<frozen.events.length && frozen.events[i][0]===f) {
        const v=frozen.events[i++][1];
        input(s,v===1,v===-1);
      }
      if(s.status!=='pulling')return null;
      if(f<frozen.frames)tick(s);
    }
    return i===frozen.events.length&&!s.held?s:null;
  }
  function tick(s) {
    if (s.status !== 'pulling') return;
    s.t = ++s.frames * STEP;
    s.heat = heatAt(s.t);
    s.speed = limit(s.speed + (s.held ? 1.6 : -1.4) * STEP, .25, 2);
    const desired = limit(1.02 - .5 * s.speed - .32 * (s.heat - .5), .02, 1);
    const r = s.radius, start = s.z;
    s.radius += (desired - r) * (1 - Math.exp(-STEP / .55));
    s.z = Math.min(LENGTH, s.z + s.speed * .32 * STEP);
    const dz = s.z - start;
    while (s.samples.length <= SAMPLES && s.samples.length * LENGTH / SAMPLES <= s.z + 1e-9) {
      const f = (s.samples.length * LENGTH / SAMPLES - start) / dz;
      s.samples.push(Math.round(1000 * (r + (s.radius - r) * f)));
    }
    const error = fit(s);
    if(s.mold==='gourd' && s.z>=2.05 && s.z<=4.25 && !s.waistMiss) {
      if(!error)s.waistRun=null;
      else {
        if(s.waistRun?.error!==error)s.waistRun={error,z:s.z};
        if(s.z-s.waistRun.z>=.115)s.waistMiss={...s.waistRun};
      }
    }
    if (!error) {
      s.good += dz;
      s.streak += dz;
      s.longest = Math.max(s.longest, s.streak);
      s.run = null;
    } else {
      s.streak = 0;
      // 開頭第一滴必然比細頸粗。忽略這一小段，避免每次只指出初始條件。
      if (s.z > .45 && s.firstMiss === null) {
        if (s.run?.error !== error) s.run = { error, z: s.z };
        if (s.z - s.run.z >= .115) s.firstMiss = { ...s.run };
      }
    }
    if (s.radius < .045) s.status = 'broke';
    else if (s.z >= LENGTH) s.status = 'done';
  }
  function report(s, intent = null) {
    if (s.status !== 'broke' && s.status !== 'done') throw Error('這根糖還在拉');
    const round3 = x => Math.round(x * 1000) / 1000;
    return {
      mold: s.mold, broke: s.status === 'broke', time: round3(s.t), z: round3(s.z),
      radius: round3(s.radius), fit: score(s), endAction:s.endAction,
      longest: Math.round(s.longest / LENGTH * 100), miss: s.waistMiss || s.firstMiss,
      samples: s.samples.slice(), releases: s.releases.map(round3),
      interrupted: s.interrupted.map(round3), intent
    };
  }
  function describe(z, mold) {
    if (z < .9) return '細頸';
    if (z < 1.9) return '肩部';
    if (mold === 'gourd' && z >= 2.05 && z < 4.25) return z < 3.15 ? '收腰處' : '下半肚';
    return z < 3.15 ? '中段' : '後段';
  }
  // 只描述記號前後實際發生的事，不猜哪個鬆手點才是玩家心裡想的那次。
  function around(releases,z) {
    if(z===null||!releases.length)return [];
    const after=releases.findIndex(v=>v>=z);
    if(after===-1)return [releases.at(-1)];
    if(after===0||releases[after]===z)return [releases[after]];
    return [releases[after-1],releases[after]];
  }
  const position=z=>(Math.round(z/LENGTH*1000)/10)+'%';
  function feedback(r) {
    const last = r.releases.at(-1);
    if (r.broke) {
      if (r.endAction==='interrupted')return ['拉糖中斷後斷了', '中斷的位置不算鬆手點。這一根可以重拉。'];
      if (last !== undefined && r.endAction==='release' && r.z - last < .15) return ['鬆手後才斷了！', '糖棒還會繼續變細。下一根試著在白點之前就鬆手。'];
      if (last === undefined) return ['糖絲拉斷了！', '按住會加速。試著在斷點前先鬆手，等糖回粗再短按。'];
      return ['這裡拉斷了！', '這次拉得太細。接近斷點前，把每次按住的時間縮短一點。'];
    }
    if (!r.miss) return ['這根拉得真漂亮！', '糖棒緊貼模子。看看換個轉折，能不能也抓住時機。'];
    const area = describe(r.miss.z, r.mold);
    return r.miss.error > 0
      ? [area + '有點粗', '看粉紅色標記。試著在那之前按久一點，讓糖絲提早變細。']
      : [area + '有點細', '看粉紅色標記。試著在那之前鬆手，給糖一點回粗的時間。'];
  }

  // 三張工單沿用《算到盡頭》js/v3_switch.js 的需求與扣分方式。
  // 想要的四種結果與接線模型分開描述，讓驗收能找出反例。
  const jobs = [
    { id: 'bell', title: '前後門的門鈴', device: '門鈴', names: ['前門', '後門'],
      goal: '按前門或後門都要響，兩邊一起按也要響。', wants: [0,1,1,1],
      states: ['安靜', '鈴響'], learn: '並聯有兩條路，任一邊接通，門鈴就會響。' },
    { id: 'safe', title: '雙鑰匙保險箱', device: '保險箱', names: ['老闆', '會計'],
      goal: '老闆和會計的鑰匙都轉開，才可以開鎖。', wants: [0,0,0,1],
      states: ['上鎖', '解鎖'], learn: '串聯只有一條路。兩把鑰匙都接通，保險箱才會開。' },
    { id: 'lamp', title: '兩層樓的樓梯燈', device: '樓梯燈', names: ['樓下', '樓上'],
      goal: '兩邊都關時燈是暗的。之後扳任一個開關，燈都要切換亮暗。', wants: [0,1,1,0],
      states: ['燈暗', '燈亮'], learn: '這種樓梯接法在兩個開關位置不同時接通。扳動任一邊都會改變亮暗。' }
  ];
  const circuits = [
    { name: '串聯', code: 'AND', run: (a,b) => a & b },
    { name: '並聯', code: 'OR', run: (a,b) => a | b },
    { name: '樓梯式', code: 'XOR', run: (a,b) => a ^ b }
  ];
  const output = (wire, pair) => circuits[wire].run(pair >> 1, pair & 1);
  function inspect(job, wire) {
    return jobs[job].wants.map((need, pair) => {
      const actual = output(wire, pair);
      return { pair, need, actual, ok: need === actual };
    });
  }
  const points = failures => Math.max(20, 100 - failures * 30);
  // 同一局內的工單順序固定。新局輪替起點，每張沿用上一張的接法。
  function beginJobs(plays=0) {
    const order=jobs.map((_,i)=>(i+plays%3)%3);
    return {order,round:0,failures:[0,0,0],wire:order[0]===1?2:0,pair:0,seen:0,rejected:-1,phase:'solve'};
  }
  function connect(s,wire) {
    if (s.phase!=='solve'||s.wire===wire||!Number.isInteger(wire)||!circuits[wire])return false;
    s.wire=wire; s.seen=0;
    return true;
  }
  function testPair(s,pair) {
    if(!Number.isInteger(pair)||pair<0||pair>3)return false;
    s.pair=pair;
    s.seen|=1<<pair;
    return true;
  }
  function grade(s) {
    if(s.phase!=='solve'||s.wire===s.rejected||!circuits[s.wire])return null;
    const missed=inspect(s.order[s.round],s.wire).find(r=>!r.ok);
    s.seen=15;
    if(missed) {
      s.failures[s.round]=Math.min(9999,s.failures[s.round]+1);
      s.rejected=s.wire;
      s.pair=missed.pair;
      return 'retry';
    }
    s.phase='clear'; s.rejected=-1;
    s.pair=jobs[s.order[s.round]].wants.indexOf(1);
    return s.round===jobs.length-1?'complete':'clear';
  }
  function nextJob(s) {
    if (s.phase!=='clear'||s.round>=jobs.length-1)return false;
    s.round++; s.phase='solve'; s.pair=0; s.seen=0; s.rejected=-1;
    return true;
  }
  const mean = values => Math.round(values.reduce((sum,n) => sum + n, 0) / values.length);
  const rules = {
    malt: { LENGTH, STEP, SAMPLES, molds, moldName, target, tolerance, heatAt, fresh, input, tick, report, fit, feedback, score, freeze, thaw, around, position },
    wire: { jobs, circuits, output, inspect, points, beginJobs, connect, testPair, grade, nextJob },
    limit, mean
  };
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else root.Arcade = { rules };
})(globalThis);
