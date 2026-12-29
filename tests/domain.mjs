import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
try{
 const fake=()=>({v:new Map(),getItem(k){return this.v.get(k)??null},setItem(k,v){if(this.fail)throw Error('quota');this.v.set(k,v)},removeItem(k){this.v.delete(k)}})
 global.window={addEventListener(){}}
 global.localStorage=fake()
 global.sessionStorage=fake()
 const c=await server.ssrLoadModule('/src/app/data/catalogue.ts')
 const s=await server.ssrLoadModule('/src/app/data/store.ts')
 c.validate()
 for(const change of [{priceMinor:-1},{id:'open-m03-ambient-techno-x-dance-house-rhythms'},{artistId:'?'},{title:''},{artworkId:'?'},{genre:'All'}])
 assert.throws(()=>c.validate([{...c.library[0],...change},...c.library.slice(1)]))
 console.log('PASS references, duplicates, price, title, genre',c.library.map(x=>[x.id,x.tracks.length]))
 for(const str of ['{','null','{"schemaVersion":3}','{"schemaVersion":1}']){
 localStorage.setItem(s.key,str);s.retry();assert.equal(s.send({kind:'add',id:'open-m17-clade-industries'}),false);assert.equal(localStorage.getItem(s.key),str)
 }
 const v0={schemaVersion:0,wantlistIds:['?','open-m17-clade-industries','open-m17-clade-industries'],ownedIds:[],savedEventIds:['?'],cartItems:[0,10,-1,2.1].map(quantity=>({recordId:'open-m17-clade-industries',quantity}))}
 localStorage.setItem(s.key,JSON.stringify(v0));s.retry()
 assert.deepEqual(s.current().wantlist,['open-m17-clade-industries']);assert.deepEqual(s.current().cart,[])
 const cmd=(kind,id='open-m03-ambient-techno-x-dance-house-rhythms',value)=>s.send({kind,id,value})
 cmd('owned','open-m17-clade-industries');cmd('owned','open-m17-clade-industries')
 assert.deepEqual(s.current().owned,['open-m17-clade-industries']);assert.deepEqual(s.current().wantlist,[])
 cmd('removeOwned','open-m17-clade-industries');assert.deepEqual(s.current().wantlist,[])
 console.log('PASS protected malformed/future schema, v0 migration, stale ids, invalid quantities, ownership')
 cmd('add');cmd('add');cmd('add','open-m17-clade-industries')
 const prior=s.review();assert.equal(prior.minor,6999)
 cmd('quantity','open-m03-ambient-techno-x-dance-house-rhythms',1);assert.equal(s.review().minor,4749)
 assert(!s.confirmOrder(prior))
 const draft=s.review()
 for(const storage of [localStorage,sessionStorage]){
 storage.fail=true;assert(!s.confirmOrder(draft));assert(!s.receipt(draft.id));assert.equal(s.review().minor,4749);storage.fail=false
 }
 assert(s.confirmOrder(draft));assert(!s.confirmOrder(draft));assert(s.receipt(draft.id))
 console.log('PASS 6999 -> 4749, stale draft, both write failures, duplicate submit, receipt')
 localStorage.setItem(s.key,JSON.stringify({...s.current(),revision:99}))
 assert(!cmd('add'));assert.equal(s.current().revision,99)
 for(let i=0;i<12;i++)cmd('add')
 assert.equal(s.current().cart[0].quantity,9)
 localStorage.setItem('other','ok');assert(s.reset());assert.equal(localStorage.getItem('other'),'ok');assert(!s.receipt(draft.id))
 console.log('PASS stale write, quantity cap, scoped reset')
}finally{await server.close()}
