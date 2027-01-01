/* 以 index.html 為唯一入口打包。無須 npm install。 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'放學遊戲社-試玩版.html');
const read=(name,encoding='utf8')=>fs.readFileSync(path.join(root,name),encoding);
function bundle({lessons}={}){
  const scripts=[];
  let html=read('index.html')
    .replace(/<link rel="stylesheet" href="(pilot\/[^"]+\.css)">/g,(_,url)=>'<style>\n'+read(url)+'\n</style>')
    .replace(/\s*<script defer src="(pilot\/js\/[^"]+\.js)"><\/script>/g,(_,url)=>{
      const source=(url==='pilot/js/biology.js' && lessons)||read(url);
      if(/<\/script/i.test(source))throw Error('JavaScript 含 HTML 結尾標籤 '+url);
      scripts.push('<script>\n'+source+'\n</script>');
      return '';
    });
  if(!scripts.length)throw Error('找不到遊戲腳本');
  // 內嵌的腳本必須在 body 已經建立後才執行，順序沿用原本的 defer。
  html=html.replace('</body>',()=>scripts.join('\n')+'\n</body>');
  const font='data:font/woff;base64,'+read('pilot/fonts/street.woff','base64');
  html=html.replace('url("fonts/street.woff")',()=>`url("${font}")`);
  const license=read('pilot/fonts/Cubic-LICENSE.txt').replaceAll('--','—');
  html=html.replace('</head>',()=>'<!-- Cubic 11 字型授權\n'+license+'\n-->\n</head>');
  const assets=new Map();
  html=html.replace(/pilot\/art\/[a-z0-9-]+\.(webp|svg)/g,(url,ext)=>{
    if(!assets.has(url)){
      const mime=ext==='webp'?'image/webp':'image/svg+xml';
      assets.set(url,'data:'+mime+';base64,'+read(url,'base64'));
    }
    return assets.get(url);
  });
  if(assets.size!==1||!html.includes(font)||/(?:href|src)="(?:pilot\/|https?:\/\/)/.test(html))throw Error('離線素材不完整');
  return html;
}
if(require.main===module){
  const html=bundle();
  if(process.argv.includes('--check')){
    if(!fs.existsSync(output)||fs.readFileSync(output,'utf8')!==html)throw Error('請執行 node scripts/build.cjs 更新試玩檔');
    console.log('試玩檔與原始碼一致');
  } else {
    fs.writeFileSync(output,html);
    console.log(path.basename(output)+'　'+Math.round(Buffer.byteLength(html)/1024)+' KiB');
  }
}
module.exports={bundle,output};
