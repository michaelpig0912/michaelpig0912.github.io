import {createServer} from 'node:http'
import {staticHandler} from '../../orbit-lab/tools/serve.mjs'
createServer(staticHandler(process.env.SCI_PAGES_ROOT||'build-cache/pages/sideProject/sciGame')).listen(Number(process.env.LESSON_PORT||19651),'127.0.0.1')
