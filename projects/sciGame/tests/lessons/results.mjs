import fs from 'node:fs'
const report=JSON.parse(fs.readFileSync(process.argv[2]))
let wins=new Set()
for(const file of report.suites)for(const spec of file.specs)for(const test of spec.tests){
  for(const note of test.annotations)if(note.type==='cleared')wins.add(note.description)
  for(const r of test.results)if(r.status!=='passed')console.log(file.file,spec.title,r.status,r.error?.message?.slice(0,240))
}
console.log(report.stats,wins.size,'unique missions saved')
if(report.stats.unexpected)process.exitCode=1
