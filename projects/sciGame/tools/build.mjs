import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))

const names=['key','shells','passage','race','pier']
await mkdir('build-cache',{recursive:true})
const assets = {}
for(const name of names){
  const src=await readFile('art/'+name+'.png')
  const key=createHash('sha256').update(src).update('webp90').digest('hex').slice(0,12)
  const path='build-cache/'+name+'-'+key+'.webp'
  let bytes
  try { bytes=await readFile(path) }
  catch {
    bytes=await sharp(src).webp({quality:90,effort:5,smartSubsample:true}).toBuffer()
    await writeFile(path,bytes)
  }
  assets[name]='data:image/webp;base64,'+bytes.toString('base64')
}
const bundle = await build({
  entryPoints:['src/main.ts'], bundle:true, target:['es2021'], charset:'utf8',
  format:'iife',write:false,minify:true,legalComments:'none'
})
const css=await readFile('src/style.css','utf8')
let page = (await readFile('src/shell.html','utf8'))
  .replace('/*style*/',()=>css)
  .replace('/*js*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('/*assets*/',()=>JSON.stringify(assets))
await mkdir('tidepool',{recursive:true})
await writeFile('tidepool/index.html',page)
console.log('tidepool/index.html', (Buffer.byteLength(page)/1048576).toFixed(2),'MiB')
