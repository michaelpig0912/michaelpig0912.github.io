// Write a reviewable source tree using an explicit allow-list. This tool
// never touches the live website, Git credentials or the user's .env files.
import {readFile,writeFile,copyFile,lstat,mkdir,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,dirname,basename} from 'node:path'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const base='build-cache/source-'+Date.now()
const paths=[
  '.gitignore','README.md','package.json','package-lock.json','tsconfig.json',
  'src','art','portal','tools','tests','docs',
  ...["courses-cross","courses-desktop","courses-grade7","courses-grade8","courses-grade9","courses-home","courses-icons","courses-journal","courses-landscape","courses-phone-grade9","courses-phone","courses-tall","courses-wide","pixel-comparison","pixels-old-desktop","pixels-old-phone","science-play","science-hub","guest-transfer"].map(x=>'preview/'+x+'.png'),
  'release/PLAY.txt','release/放學遊戲社-98款遊戲.zip',
  ...['web','tools','package.json','tests','README.md'].map(x=>'orbit-lab/'+x),
  ...['.env.example','.prettierrc.json','.gitignore','src','public','artwork','tools','tests','docs',
      'firebase.json','firestore.rules','index.html','package.json','package-lock.json',
      'playwright.config.ts','playwright.dev.config.ts','playwright.offline.config.ts','tsconfig.json','vite.config.ts'].map(x=>'science/'+x),
  ...['一粒沙的千層樓','算到盡頭','journey.js','renderer.js','pilot','scripts/build.cjs','tests','index.html','package.json',
      'biology/build.mjs','biology/src','biology/package.json','biology/package-lock.json','biology/tsconfig.json',
      '規劃/自然科課程對照.json'].map(x=>'半導體計劃/'+x)
]
const textFile=/\.(?:mjs|cjs|[tj]sx?|css|html|md|json|webmanifest|rules|svg|txt|example|py)$/i
const allowed=/\.(?:png|ico|ttf|otf|webp|jpe?g|woff2?|pdf|zip|glb|wasm|bin|map|gif|wav|mp3|ogg|gitignore)$/i
const forbidden=/chatgpt\.site|chatgpt\.com\/(?:space|c\/)|\/Users\/[^/\n\s]+\/|-----BEGIN (?:OPENSSH |EC |RSA )?PRIVATE KEY|gh[pousr]_[\da-zA-Z]{30,}|AIza[\w-]{30,}|\bsk-[\w-]{32,}/i
await mkdir('build-cache',{recursive:true})
await mkdir(base)
let bytes=0,files=0
async function include(p) {
 const name=basename(p)
 if(name==='node_modules'||name==='.DS_Store'||name.startsWith('._'))return
 const info=await lstat(p)
 assert(!info.isSymbolicLink(),p)
 if(info.isDirectory()){
   assert(!name.startsWith('.'),p)
   for(const item of (await readdir(p)).sort())await include(join(p,item))
   return
 }
 assert(info.isFile()&&info.size<49*1024*1024,p)
 const to=join(base,p)
 await mkdir(dirname(to),{recursive:true})
 if(textFile.test(name)){
   let body=await readFile(p==='orbit-lab/README.md'?'docs/日地月公開說明.md':p,'utf8')
   if(p==='半導體計劃/規劃/自然科課程對照.json'){
     const model=JSON.parse(body)
     const {standards,semesterExamples}=model.sources
     model.sources={standards,semesterExamples}
     body=JSON.stringify(model,null,2)+'\n'
   }
   assert(!forbidden.test(body),'Review '+p)
   await writeFile(to,body)
 }else{
   assert(allowed.test(name),p)
   await copyFile(p,to)
 }
 bytes+=info.size;files++
}
for(const p of paths)await include(p)
console.log(files+' files, '+(bytes/1048576).toFixed(1)+' MiB')
console.log(base)
