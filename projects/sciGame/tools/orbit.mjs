import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../orbit-lab/web/',import.meta.url))
const read=file=>readFileSync(root+file,'utf8')
const base64=file=>readFileSync(root+file).toString('base64')
const svg=file=>'data:image/svg+xml;base64,'+base64(file)

// The web version loads the lab's own ES modules. Only the offline version needs
// in-memory URLs for its textures, PDF, worker and WebAssembly decoder.
async function bundle(entry,resources){
  const output=await build({
    absWorkingDir:root,entryPoints:[entry],platform:'browser',target:'es2021',
    bundle:true,format:entry==='qr-worker.js'?'iife':'esm',minify:true,write:false,charset:'utf8',legalComments:'inline',
    plugins:[{
      name:'offline-assets',
      setup(builder){
        builder.onLoad({filter:/[/\\]resources\.js$/},()=>({contents:resources}))
      }
    }]
  })
  return output.outputFiles[0].text
}

// Blob URLs are private to the frame and are released when it is closed.
function offlineFiles(files,worker){
  const urls=new Map()
  function resource(key){
    if(!urls.has(key)){
      let blob
      if(key==='qr-worker.js')blob=new Blob([worker],{type:'text/javascript'})
      else{
        const [type,encoded]=files[key]
        const data=atob(encoded)
        const bytes=new Uint8Array(data.length)
        for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i)
        blob=new Blob([bytes],{type})
      }
      urls.set(key,URL.createObjectURL(blob))
    }
    return urls.get(key)
  }
  for(const link of document.querySelectorAll('a[data-orbit-file]')){
    link.href=resource(link.dataset.orbitFile)
  }
  return resource
}

export async function orbitHTML(){
  const wasm='vendor/zxing/zxing_reader.wasm'
  const worker=await bundle('qr-worker.js',
    'export const resource=()=>"data:application/wasm;base64,'+base64(wasm)+'"')
  const files={}
  for(const file of readdirSync(root+'assets').filter(name=>name.endsWith('.jpg'))){
    files['assets/'+file]=['image/jpeg',base64('assets/'+file)]
  }
  const pdf='cards/orbit-cards.pdf'
  files[pdf]=['application/pdf',base64(pdf)]
  const three='vendor/three-LICENSE.txt',zxing='vendor/zxing/NOTICE.txt'
  files[three]=['text/plain;charset=utf-8',base64(three)]
  const notice=[zxing,'vendor/zxing/LICENSE.txt','vendor/zxing/LICENSE-Apache-2.0.txt'].map(read).join('\n\n')
  files[zxing]=['text/plain;charset=utf-8',Buffer.from(notice).toString('base64')]
  const app=await bundle('app.js','export const resource=('+offlineFiles+')('+JSON.stringify(files)+','+JSON.stringify(worker)+')')
  const script=(code,type='')=>'<script'+type+'>'+code.replace(/<\/script/gi,'<\\/script')+'</script>'
  return read('index.html')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
    .replace('<script defer src="vendor/three.min.js"></script>','')
    .replace('<script type="module" src="app.js"></script>','')
    .replace(/(src|href)="((?:logo|cards\/\w+)\.svg)"/g,(_,attr,file)=>attr+'="'+svg(file)+'"')
    .replace(/href="((?:cards|vendor)\/[^"]+)"/g,(_,file)=>{
      if(!files[file])throw Error('未封裝的實驗室連結 '+file)
      return 'data-orbit-file="'+file+'"'
    })
    .replace('</body>',()=>script(read('vendor/three.min.js'))+script(app,' type="module"')+'</body>')
}
