// Refresh only the two generated allowlists, keeping all access predicates unchanged.
import { readFile, writeFile } from 'node:fs/promises'
import { allFinds, medals } from '../src/content/field.ts'
let rules = await readFile('firestore.rules', 'utf8')
for (const [key, values] of [
  ['found', allFinds],
  ['badges', medals.map((m) => m.id)],
]) {
  if (new Set(values).size !== values.length || values.some((v) => !/^[a-zA-Z0-9_]+$/.test(v)))
    throw Error('存檔代碼格式錯誤 ' + key)
  rules = rules
    .replace(new RegExp('x\\.' + key + '\\.size\\(\\) <= [0-9]+'), 'x.' + key + '.size() <= ' + values.length)
    .replace(
      new RegExp('x\\.' + key + '\\.hasOnly\\(\\[[^\\]]*\\]\\)'),
      'x.' + key + '.hasOnly([' + values.map((v) => "'" + v + "'").join(',') + '])',
    )
}
await writeFile('firestore.rules', rules)
