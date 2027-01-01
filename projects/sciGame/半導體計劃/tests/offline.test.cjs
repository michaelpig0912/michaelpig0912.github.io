'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {bundle}=require('../scripts/build.cjs');
const {Script}=require('node:vm');
const fs=require('node:fs'), path=require('node:path');
test('單檔內嵌圖示、像素字型和遊戲腳本，五處街景沒有外部請求',()=>{
  const html=bundle();
  const refs=[...html.matchAll(/<(?:link|img|script)\b[^>]*?(?:src|href)="([^"]*)"/g)].map(m=>m[1]);
  assert.deepEqual(refs.filter(s=>!s.startsWith('data:')),['${images[key]}']);
  assert.match(html,/images\[key\]=bake\([\s\S]{0,200}\.toDataURL\(\)/);
  // React 自帶 SVG 命名空間和除錯文件網址。逐一排除真實的外部載入途徑。
  assert.doesNotMatch(html,/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource)\s*\(|@import\b|(?:href|src)=["'](?:https?:|\/\/|pilot\/)|\.webp\b/);
  assert.equal((html.match(/data:font\/woff;base64,/g)||[]).length,1);
  assert.match(html,/Cubic 11 字型授權/);
  assert.equal((html.match(/data:image\/svg\+xml;base64,/g)||[]).length,1);
  assert.equal((html.match(/<style>/g)||[]).length,5);
  for(const css of html.matchAll(/<style>([\s\S]*?)<\/style>/g)){
    for(const ref of css[1].matchAll(/url\(["']?([^"')]+)/g))assert.ok(ref[1].startsWith('data:'));
  }
  const entry=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const scripts=[...entry.matchAll(/<script defer src="(pilot\/js\/[^"]+)"/g)].map(m=>m[1]);
  assert.equal(scripts.at(-1),'pilot/js/app.js');
  const embedded=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(embedded.length,scripts.length);
  assert.ok(embedded[0].index>html.indexOf('</main>'));
  embedded.forEach((m,i)=>{
    assert.doesNotThrow(()=>new Script(m[1],{filename:scripts[i]}));
  });
  assert.equal(html,bundle());
});
