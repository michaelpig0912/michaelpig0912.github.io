// Serve only the self-contained site, never the development files.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const index = new URL('../index.html', import.meta.url)
export function serve(port) {
  const server = createServer(async (req,res) => {
    if(!/^\/(?:index\.html)?(?:\?|$)/.test(req.url))return res.writeHead(404).end()
    try {
      const page=await readFile(index)
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'})
      res.end(page)
    } catch {
      res.writeHead(503).end('Run npm run build first.')
    }
  })
  return server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
}
if(import.meta.main)serve(Number(process.env.PORT||18973))
