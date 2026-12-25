import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
const root = new URL('../', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'))
const html = readFileSync(new URL('index.html', root), 'utf8')
const pngSize = (src) => {
  const buffer = readFileSync(new URL(src, root))
  assert.equal(buffer.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)]
}
test('PWA manifest has correct square any and maskable icons', () => {
  assert.equal(manifest.icons.length, 3)
  for (const icon of manifest.icons) {
    const size = Number(icon.sizes.split('x')[0])
    assert.deepEqual(pngSize(icon.src), [size,size])
  }
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'))
})
test('Browser favicon and Apple touch icon point to the new monogram', () => {
  for (const [src,size] of [['icons/bimi-monogram-32.png',32],['icons/bimi-monogram-apple-180.png',180]]) {
    assert.ok(html.includes(src))
    assert.deepEqual(pngSize(src), [size,size])
  }
  assert.ok(html.includes('icons/bimi-monogram.svg'))
  assert.match(readFileSync(new URL('icons/bimi-monogram.svg',root),'utf8'), /viewBox="0 0 512 512"/)
})
