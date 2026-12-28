import test from 'node:test'
import assert from 'node:assert/strict'
const storage=new Map()
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}
const {readLanguage,setLanguage,tr,tf,locale}=await import('../src/i18n.ts')
test('English default, Ukrainian persisted, interpolated strings and unrecognized data unchanged',()=>{
 assert.equal(readLanguage(),'en')
 assert.equal(tr('Shopping'),'Shopping')
 setLanguage('uk')
 assert.equal(storage.get('bimi-language'),'uk')
 assert.equal(readLanguage(),'uk')
 assert.equal(locale(),'uk-UA')
 assert.equal(tr('Shopping'),'Покупки')
 assert.equal(tf('{0}/{1} ingredients',2,3),'2/3 інгредієнтів')
 assert.equal(tr('Мій власний рецепт'),'Мій власний рецепт')
 assert.equal(tr('constructor'),'constructor')
 setLanguage('en')
 assert.equal(readLanguage(),'en')
})
