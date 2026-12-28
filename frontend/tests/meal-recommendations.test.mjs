import test from 'node:test'
import assert from 'node:assert/strict'
import {rankDailyMeals, shoppingNeeds, ingredientKey, mealTypes} from '../src/mealRecommendations.ts'
const today='2026-12-28'
const fridge=(...names)=>names.map(name=>({name}))
test('generates breakfast, lunch, dinner and snack candidates, including partial matches',()=>{
 const items=fridge('Помідори','Яйця','Сир','Курка')
 const uk=rankDailyMeals([],items,today,'uk'),en=rankDailyMeals([],items,today,'en')
 for(const type of mealTypes){
   assert.ok(uk[type].length>=2,type)
   assert.equal(uk[type][0].mealType,type)
 }
 assert.equal(uk.breakfast[0].recipe.name,'Омлет із томатами та сиром')
 assert.equal(en.breakfast[0].recipe.name,'Tomato and cheese omelette')
 assert.equal(uk.breakfast[0].missing.length,0)
 assert.ok(uk.dinner[0].matched>0)
 assert.ok(uk.dinner[0].missing.length>0)
 assert.ok(uk.dinner.some(x=>x.matched>0&&x.missing.length>0))
})
test('zero-match ideas list all ingredients and do not treat expired or unrelated ingredients as present',()=>{
 const candidates=rankDailyMeals([],[],today,'en')
 for(const type of mealTypes) assert.ok(candidates[type].every(x=>x.matched===0&&x.missing.length===x.total))
 const uk=rankDailyMeals([],[{name:'Яйця',date:'2026-12-27'},{name:'Томатна паста'}],today,'uk')
 const omelette=uk.breakfast.find(x=>x.recipe.name==='Омлет із томатами та сиром')
 assert.equal(omelette.matched,0);assert.ok(omelette.missing.includes('Томати'));assert.ok(omelette.missing.includes('Яйця'))
})
test('explicit category takes priority and historical recipes stay discoverable without writing categories',()=>{
 const recipes=[{id:'s1',name:'Салат',detail:'томати, огірки, сіль',mealType:'dinner'},
  {id:'s2',name:'Омлет домашній',detail:'яйця, сир'},{id:'s3',name:'Без інгредієнтів',mealType:'lunch'}]
 const result=rankDailyMeals(recipes,fridge('tomato','огірок','яйця','сир'),today,'uk')
 assert.equal(ingredientKey('200 г помідорів'),'tomato')
 const saved=result.dinner.find(x=>x.recipe.id==='s1')
 assert.equal(saved.matched,2);assert.deepEqual(saved.missing,['сіль'])
 assert.ok(!result.lunch.some(x=>x.recipe.id==='s1'))
 assert.ok(result.breakfast.some(x=>x.recipe.id==='s2'))
 assert.equal(recipes[1].mealType,undefined)
 assert.ok(!result.lunch.some(x=>x.recipe.id==='s3'))
})
test('ranks full matches above partial and zero-match ideas, prefers fewer missing when tied',()=>{
 const saved={id:'custom',name:'My breakfast',detail:'eggs, cheese',mealType:'breakfast'}
 const result=rankDailyMeals([saved],fridge('Яйця','Сир'),today,'en').breakfast
 assert.equal(result[0].recipe.id,'custom')
 for(let i=1;i<result.length;i++) assert.ok(result[i-1].matched/result[i-1].total>=result[i].matched/result[i].total)
})
test('shopping uses current fridge, avoids alias duplicates and ignores checked purchases',()=>{
 const missing=['Tomatoes','Помідори','Milk','Яйця','Рис']
 const products=[{name:'молоко',date:'2026-12-27'},{name:'рис'}]
 const list=[{name:'eggs',done:false},{name:'томати',done:true}]
 assert.deepEqual(shoppingNeeds(missing,products,list,today),['Tomatoes','Milk'])
 assert.deepEqual(shoppingNeeds(missing,products,[...list,{name:'помідори'},{name:'молоко'}],today),[])
})
