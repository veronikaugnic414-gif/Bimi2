import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8').replace('__PRECACHE__','[]')
function worker(network, cached = new Response('old shell'), delay = 10) {
  const listeners = {}
  const context = vm.createContext({
    self: { registration: { scope: 'https://bimi.test/' }, location: { origin: 'https://bimi.test' }, addEventListener: (name, handler) => { listeners[name] = handler } },
    caches: { open: async () => ({ match: async () => cached }) },
    fetch: network, URL, Request, Response, setTimeout: (fn) => setTimeout(fn, delay), clearTimeout,
  })
  vm.runInContext(source, context)
  return { navigate: () => {
    let answer
    listeners.fetch({ request: { url: 'https://bimi.test/', method: 'GET', mode: 'navigate' }, respondWith: value => { answer = value } })
    return answer
  } }
}
test('Online navigation returns fresh HTML, not the stale cached version', async () => {
  const handler = worker(async (request, options) => {
    assert.equal(options.cache, 'no-cache')
    return new Response('new shell')
  })
  assert.equal(await (await handler.navigate()).text(), 'new shell')
})
test('Offline navigation keeps the app shell available', async () => {
  const handler = worker(async () => { throw new Error('offline') })
  assert.equal(await (await handler.navigate()).text(), 'old shell')
})
test('Slow network is bounded when cached HTML is available', async () => {
  const handler = worker(() => new Promise(() => {}))
  assert.equal(await (await handler.navigate()).text(), 'old shell')
})
test('First online load without cache returns the current HTML', async () => {
  const handler = worker(async () => new Response('new shell'), null)
  assert.equal(await (await handler.navigate()).text(), 'new shell')
})
