// Offline: a single HTML file. Pages: a small lobby with on-demand game documents.
import { existsSync,renameSync,cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import pilot from '../半導體計劃/scripts/build.cjs'
import { bundleLessons } from '../半導體計劃/biology/build.mjs'
import { directory } from './catalog.mjs'
import { orbitHTML } from './orbit.mjs'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = name => readFileSync(name, 'utf8')
const base = '半導體計劃/'
const font = 'data:font/woff;base64,' + readFileSync(base+'pilot/fonts/street.woff').toString('base64')
const script = source => '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>'
function journey(name) {
  const root = base + name + '/'
  // Use the local system fonts and the game's own version of Three.js.
  const page = read(root+'index.html')
    .replace(/<link [^>]*>/g,'')
    .replace(/<script src="((?:js|vendor)\/[\w.-]+\.js|\.\.\/(?:journey|renderer)\.js)"><\/script>/g, (_,path) => script(read(root+path)))
    .replace('</head>', '<style>header h1{display:none}</style></head>')
  if (page.includes('<script src=')) throw Error(name + ' 有未封裝的腳本')
  return page
}
const games = {
  tide: read('tidepool/index.html'),
  fab: journey('一粒沙的千層樓'),
  compute: journey('算到盡頭'),
  pilot: pilot.bundle({lessons:await bundleLessons({full:true})})
    .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="放學遊戲社・自然科學任務">')
    .replace('關閉後可能無法接續','離開遊戲後可能無法接續')
    .replace('</head>', '<style>#top,.game-nav{display:none!important}#view .game{padding-top:clamp(6px,2vh,18px)}</style></head>')
}
const resources = ['半導體計劃/pilot/js/pixel.js', ...['pixels','illustrations','scenery','shops','machines','nature','orbit','prints-life','prints-science','prints-island','courses','terms','badges','app'].map(n=>'portal/'+n+'.js')]
const layout = read('portal/index.html')
  .replace('<!-- styles -->', () => '<style>'+read('portal/site.css').replace('FONT_URL',font)+'</style>')
  .replace('<!-- license -->', () => '<!-- Cubic 11\n'+read(base+'pilot/fonts/Cubic-LICENSE.txt').replaceAll('--','—')+'-->')
  .replace('<!-- scripts -->', () => resources.map(file=>script((file==='portal/courses.js'?directory+';\n':'')+read(file))).join('\n'))

function writePortal(dir,entries){
  const html=layout.replace('<!-- games -->',()=>entries.join('\n'))
  writeFileSync(dir+'index.html',html)
  console.log('放學遊戲社 · '+dir+'index.html', (Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
}

if(process.argv.includes('--pages')){
  const dir='build-cache/pages/sideProject/sciGame/'
  mkdirSync(dir+'games',{recursive:true})
  const paths={science:'science/',orbit:'orbit-lab/'}
  // Only the public web root contains classroom materials. Deployment settings,
  // private access codes, test files and project archives stay outside it.
  // Retire only this build's generated subdirectory so obsolete hashed chunks never ship.
  if(existsSync(dir+paths.science))renameSync(dir+paths.science,'build-cache/previous-science-'+Date.now())
  cpSync('science/dist-pages',dir+paths.science,{recursive:true,filter:path=>!path.split('/').at(-1).startsWith('.')})
  cpSync('orbit-lab/web',dir+paths.orbit,{recursive:true,filter:path=>!path.split('/').at(-1).startsWith('.')})
  for(const [key,html] of Object.entries(games)){
    const page=html.replace('</head>','<meta name="arcade-entry" content="'+key+'"></head>')
    const file='games/'+key+'.html'
    writeFileSync(dir+file,page)
    // Keep the public file path and saves stable. Fetch the matching game document
    // when a new catalog is deployed and a browser still has the previous one cached.
    paths[key]=file+'?v='+createHash('sha256').update(page).digest('hex').slice(0,12)
  }
  writePortal(dir,Object.entries(paths).map(([key,path])=>
    '<script type="application/json" id="doc-'+key+'" data-src="'+path+'"></script>'))
}else{
  games.science=read('science/dist-portable/portable.html')
  games.orbit=await orbitHTML()
  writePortal('',Object.entries(games).map(([key,html])=>
    '<script type="application/json" id="doc-'+key+'">'+JSON.stringify(html).replaceAll('<','\\u003c')+'</script>'))
}
