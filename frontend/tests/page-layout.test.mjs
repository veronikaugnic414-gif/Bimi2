import test from 'node:test'
import assert from 'node:assert/strict'
import { pageLayout } from '../src/pageLayout.ts'

test('Only home and points opt into the wide desktop canvas', () => {
  for (const tab of ['dashboard','points']) assert.match(pageLayout(tab), /max-w-\[2400px\]/)
  for (const tab of ['calendar','food','menu','recipes','fridge','shopping','finance','plants','unknown']) {
    assert.equal(pageLayout(tab), 'max-w-[1240px]', tab)
  }
})
