import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
await mkdir('build-cache',{recursive:true})
await build({entryPoints:['tests/model.ts'],platform:'node',bundle:true,format:'esm',outfile:'build-cache/model-test.mjs'})
await import('../build-cache/model-test.mjs')
