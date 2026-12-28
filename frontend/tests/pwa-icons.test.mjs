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
test('Browser favicon uses round transparent SVG and PNG fallback; Apple icon is unchanged', () => {
  assert.ok(html.includes('icons/bimi-monogram-apple-180.png'))
  assert.deepEqual(pngSize('icons/bimi-monogram-apple-180.png'), [180,180])
  assert.ok(html.includes('icons/bimi-monogram-round-v1.svg'))
  const svg=readFileSync(new URL('icons/bimi-monogram-round-v1.svg',root),'utf8')
  assert.match(svg,/viewBox="0 0 512 512"/)
  assert.ok(svg.includes('<circle cx="256" cy="256" r="248"/>'))
  assert.ok(svg.includes('clip-path="url(#bimi-circle)"'))
  const embedded = html.split('data:image/png;base64,')[1]?.split('"')[0]
  assert.ok(embedded)
  const png=Buffer.from(embedded,'base64')
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[32,32])
  assert.equal(png[25],6, 'PNG has an alpha channel')
})
