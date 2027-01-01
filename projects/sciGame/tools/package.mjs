import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const opt={maxBuffer:64*1024*1024}
await mkdir('release',{recursive:true})
async function pack(name,entry,...extra) {
  const zip=execFileSync('zip',['-q','-j','-X','-',entry,...extra],opt)
  await writeFile(name,zip)
  execFileSync('unzip',['-tq',name],opt)
  assert.deepEqual(execFileSync('unzip',['-p',name,'index.html'],opt),await readFile(entry))
  console.log(name,(zip.length/1048576).toFixed(2),'MiB, verified')
}
await pack('release/放學遊戲社-98款遊戲.zip','index.html')
await pack('release/Weiming-Tidepool.zip','tidepool/index.html','release/PLAY.txt')
