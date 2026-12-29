import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const listening = process.argv[2] === '--listening'
const root = listening ? 'dist-listening' : 'dist'
const hashes = JSON.parse(readFileSync('asset-hashes.json','utf8'))
const files = { ...hashes.interface, ...(listening ? hashes.listening : {}) }
let js = ''
for (const entry of readdirSync(root,{recursive:true,withFileTypes:true})) {
  if (entry.isDirectory()) continue
  assert(entry.isFile())
  const path = join(entry.parentPath,entry.name)
  const name = path.replaceAll('\\','/').slice(root.length+1)
  const bytes = readFileSync(path)
  if (name in files) {
    assert.equal(createHash('sha256').update(bytes).digest('hex'), files[name], name)
    delete files[name]
  } else if (name === 'index.html') {
    assert.match(bytes.toString(), /noindex, nofollow/)
  } else {
    assert.match(name, /^assets\/[-\w]+\.(js|css)$/)
    if (name.endsWith('.js')) js += bytes
  }
}
assert.deepEqual(Object.keys(files),[])
assert(!js.includes('sourceMapping' + 'URL'))
assert(js.includes('studio-01'))
for (const id of ["open-m17-clade-industries", "open-m03-ambient-techno-x-dance-house-rhythms", "open-m15-pvc", "open-m14-syncing-our-systems", "open-m22-lost-on-the-freeway", "open-m18-deep-house-whispers", "open-m11-sting", "open-m07-the-firefly"]) {
  assert(js.includes(id))
  for (const width of [44,64,160,400,800])
    assert(hashes.interface['art/'+id+'-'+width+'.webp'])
}
console.log('PASS static file allowlist, player catalogue and responsive artwork')
