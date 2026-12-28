import test from 'node:test'
import assert from 'node:assert/strict'
import {generateMealIdeas,recommendSaved,ingredientKey} from '../src/mealRecommendations.ts'
const today='2026-12-28'
const fridge=(...names)=>names.map(name=>({name}))
test('creates new ideas exclusively from current ingredients, in both languages',()=>{
 const items=fridge('Помідори','Яйця','Сир')
 const uk=generateMealIdeas(items,today,'uk'), en=generateMealIdeas(items,today,'en')
 assert.equal(uk[0].name,'Омлет із томатами та сиром')
 assert.equal(en[0].name,'Tomato and cheese omelette')
 assert.equal(uk[0].detail,'Яйця, Помідори, Сир')
 assert.ok(uk.every(r=>r.detail.split(', ').every(s=>items.some(i=>i.name===s))))
})
test('does not create fake ideas from missing, expired or unrelated ingredients',()=>{
 assert.deepEqual(generateMealIdeas([],today,'en'),[])
 assert.deepEqual(generateMealIdeas([{name:'Яйця',date:'2026-12-27'}, {name:'Томати'}],today,'uk'),[])
 assert.deepEqual(generateMealIdeas(fridge('томатна паста','eggs'),today,'en'),[])
})
test('supports saved recipe matching, aliases, quantities and missing ingredients',()=>{
 assert.equal(ingredientKey('200 г помідорів'),'tomato')
 const r=recommendSaved([{id:'1',name:'Салат',detail:'томати, огірки, сіль'}],fridge('tomato','огірок'),today)[0]
 assert.equal(r.matched,2);assert.deepEqual(r.missing,['сіль'])
})
