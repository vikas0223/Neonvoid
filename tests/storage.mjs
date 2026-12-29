import assert from 'node:assert/strict'
import {createServer} from 'vite'
{
  const server = await createServer({
    configFile:false, server:{middlewareMode:true,hmr:false}, optimizeDeps:{noDiscovery:true},
    plugins:[{name:'read-warning',transform(code,id){
      if(id.endsWith('/data/store.ts')) return code+'\nexport const warning=()=>issue'
    }}]
  })
  try {
    let raw=null, storage, denied=false
    global.window={addEventListener(name,fn){if(name==='storage')storage=fn}}
    global.localStorage={getItem(){if(denied)throw Error('denied');return raw},setItem(){throw Error('quota')}}
    const s=await server.ssrLoadModule('/src/app/data/store.ts')
    assert.equal(s.key,'neonvoid:public:state')
    assert.equal(s.warning(),'')
    const fresh=s.current()
    function read(value,expected){
      raw=typeof value==='string'?value:JSON.stringify(value,null,2)
      const original=raw
      s.retry()
      assert.match(s.warning(),expected)
      assert.equal(raw,original)
    }
    read(JSON.stringify(fresh),/^$/)
    const profile={...fresh,revision:7,preferences:{...fresh.preferences,introSeen:true,volume:0.3}}
    read(profile,/^$/)
    read(Object.fromEntries(Object.entries(profile).reverse()),/^$/)
    assert.deepEqual(s.current().preferences,profile.preferences)
    raw=JSON.stringify({...profile,revision:8})
    storage({key:'foreign'}); assert.equal(s.current().revision,7)
    storage({key:s.key}); assert.equal(s.current().revision,8);assert.equal(s.warning(),'')
    for(const value of [{...profile,preferences:{}},{...profile,wantlist:['invalid']},{...profile,cart:[{}]},
      {...profile,revision:-1},{...profile,preferences:{...profile.preferences,volume:2}},
      {schemaVersion:0,wantlistIds:[],ownedIds:[],savedEventIds:[],cartItems:[]}])read(value,/repaired/)
    for(const value of ['{',{schemaVersion:2},{schemaVersion:1}])read(value,/unreadable/)
    read(profile,/^$/)
    assert.equal(s.send({kind:'preferences',value:{muted:true}}),false)
    assert.match(s.warning(),/only in this tab/)
    denied=true;s.retry();assert.match(s.warning(),/unreadable/)
    console.log('public','PASS storage, migration, revisions, denial and quota')
  }finally{await server.close()}
}
