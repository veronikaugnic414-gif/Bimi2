import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFileSync, existsSync } from 'node:fs'
const vite = await createServer({server: {middlewareMode: true}, appType: 'custom'})
try {
  const storage = new Map()
  globalThis.sessionStorage = {getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,String(v)), removeItem: k => storage.delete(k)}
  const deviceStorage = new Map()
  globalThis.localStorage = {getItem: k => deviceStorage.get(k) ?? null, setItem: (k,v) => deviceStorage.set(k,String(v)), removeItem: k => deviceStorage.delete(k)}
  const api = await vite.ssrLoadModule('/src/api.ts')
  await test('session cache requires a key, omits mood notes, and clears on key change', () => {
    api.clearSnapshot()
    const state = {data:{shopping:[{id:'1',name:'Milk'}]}, moods:{veronika:{note:'not cached'}}}
    api.cacheSnapshot(state)
    assert.equal(api.readSnapshot(), null)
    api.setKey('test-key')
    api.cacheSnapshot(state)
    const cached=api.readSnapshot()
    assert.equal(cached.snapshot.data.shopping[0].name,'Milk')
    assert.deepEqual(cached.snapshot.moods,{})
    api.setKey('different-key')
    assert.equal(api.readSnapshot(),null)
  })
  await test('successful first sync exchanges password for persistent device token', async () => {
    api.setKey('one-time-password')
    const original = globalThis.fetch
    const seen = []
    globalThis.fetch = async (_, init) => {
      seen.push(init.headers)
      return new Response(JSON.stringify({data:{},moods:{}}), {headers:{'content-type':'application/json','X-Bimi-Device-Token':'signed-device-token'}})
    }
    try {
      await api.request('/state?day=2026-12-25')
      assert.equal(seen[0]['X-Household-Key'],'one-time-password')
      assert.ok(![...deviceStorage.values(),...storage.values()].includes('one-time-password'))
      storage.clear() // simulate closing and reopening the app
      assert.equal(api.getKey(),'signed-device-token')
      await api.request('/state?day=2026-12-25')
      assert.equal(seen[1]['X-Household-Token'],'signed-device-token')
      assert.equal(seen[1]['X-Household-Key'],undefined)
      api.clearCredentials()
      assert.equal(api.getKey(),'')
      assert.equal(deviceStorage.size,0)
    } finally {globalThis.fetch=original}
  })
  await test('household metadata is bound to the device token; session exchanges the code', async () => {
    api.setKey('guest-code')
    const original = globalThis.fetch
    const home = {id:'guest',names:['Кіра','Хлопець Кіри'],telegram:false}
    globalThis.fetch = async () => new Response(JSON.stringify(home), {headers:{'content-type':'application/json','X-Bimi-Device-Token':'guest-device'}})
    try {
      assert.deepEqual(await api.request('/session'),home)
      api.rememberHousehold(home)
      assert.deepEqual(api.readRememberedHousehold(),home)
      api.setKey('other-code')
      assert.equal(api.readRememberedHousehold(),null)
      assert.equal(api.readSnapshot(),null)
    } finally {globalThis.fetch=original;api.clearCredentials()}
  })
  await test('temporary backend failure preserves remembered credential', async () => {
    api.setKey('still-valid-key')
    const original = globalThis.fetch
    globalThis.fetch = async () => new Response(JSON.stringify({detail:'Service unavailable'}), {status:503,headers:{'content-type':'application/json'}})
    try { await assert.rejects(api.request('/state?day=2026-12-25'), {status:503}); assert.equal(api.getKey(),'still-valid-key') } finally {globalThis.fetch=original}
  })
  await test('401 clears cached data', async () => {
    api.setKey('expired-key')
    api.cacheSnapshot({data:{},moods:{}})
    const original = globalThis.fetch
    globalThis.fetch = async () => new Response(JSON.stringify({detail:'Invalid key'}), {status:401,headers:{'content-type':'application/json'}})
    try { await assert.rejects(api.request('/state'), {status:401}); assert.equal(api.readSnapshot(),null); assert.equal(api.getKey(),'') } finally {globalThis.fetch=original}
  })
  await test('a mutation is not retried on ambiguous failure',async()=>{
    const original=globalThis.fetch; let calls=0
    globalThis.fetch=async()=>{calls++;throw new Error('offline')}
    try{await assert.rejects(api.request('/entries/shopping','POST',{name:'Milk'}));assert.equal(calls,1)}finally{globalThis.fetch=original}
  })
  await test('built service worker precaches real shell assets, excludes API', () => {
    const sw=readFileSync('dist/sw.js','utf8')
    const files=JSON.parse(sw.match(/const PRECACHE = (\[.*\])/)[1])
    assert.ok(files.includes('./index.html'))
    assert.ok(files.some(p=>p.endsWith('.js')))
    assert.ok(files.some(p=>p.endsWith('.css')))
    for(const file of files){assert.ok(existsSync('dist/'+file));assert.ok(!file.includes('/api/'))}
    assert.ok(!files.some(file => /\/assets\/(fridge|extra|recipes|home-recipes|wrap-recipes|grain-recipes|full-meals|world-recipes)-[^/]+\.webp$/.test(file)), 'Food atlases must load on demand')
  })
} finally { await vite.close() }

