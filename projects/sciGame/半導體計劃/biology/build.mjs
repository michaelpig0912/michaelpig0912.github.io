import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const dir = fileURLToPath(new URL('.',import.meta.url))

// 同一個遊戲容器。原先五款的試玩檔只引入原本的三個生物遊戲。
export async function bundleLessons({full=false}={}) {
  const plugins = full ? [{
    name:'course-list',
    setup(build) {
      build.onResolve({filter:/^\.\/roster$/},()=>({path:resolve(dir,'src/full.ts')}))
    }
  }] : []
  const result = await build({
    absWorkingDir:dir, entryPoints:['src/host.tsx'], plugins,
    write:false, bundle:true, platform:'browser', format:'iife', legalComments:'eof',
    charset:'utf8', target:['es2022'], minify:true, loader:{'.css':'text','.jpg':'dataurl'},
    define:{'process.env.NODE_ENV':'"production"'}
  })
  const notices = ['react','react-dom','scheduler','lucide-react'].map(name =>
    name+'\n'+readFileSync(resolve(dir,'node_modules',name,'LICENSE'),'utf8')).join('\n')
  return '/* 自動產生。修改 biology/src 後執行 npm run build。 */\n'+result.outputFiles[0].text+
    '\n/*!\n'+notices.replaceAll('*/','* /')+'\n*/\n'
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const js = await bundleLessons()
  const out = resolve(dir,'../pilot/js/biology.js')
  if(process.argv.includes('--check')){
    if(js!==readFileSync(out,'utf8'))throw Error('請先執行 npm run build')
  } else writeFileSync(out,js)
  console.log('生物任務已核對，'+Math.round(Buffer.byteLength(js)/1024)+' KiB')
}
