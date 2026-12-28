export type Ingredient = { name: string; date?: string }
type Recipe = { id: string; name: string; detail?: string; instructions?: string }
export type MealIdea = { id: string; name: string; detail: string; instructions: string }

const aliases: [string, RegExp][] = [
  ['tomato', /^(томат(и|ів|а|у)?|помідор(и|ів|а|у)?|tomato(es)?)$/u],
  ['cucumber', /^(огір(ок|ки|ків|ка|ку)|cucumbers?)$/u],
  ['potato', /^(картопл(я|і|ю|ею)|potato(es)?)$/u],
  ['carrot', /^(моркв(а|и|у|ою)|carrots?)$/u],
  ['onion', /^(цибул(я|і|ю|ею)|onions?)$/u],
  ['garlic', /^(часник(у|а)?|garlic)$/u],
  ['egg', /^(яйц(е|я|ю|ем)|яєць|eggs?)$/u],
  ['milk', /^(молок(о|а|у)|milk)$/u],
  ['butter', /^(вершков(е|ого) масл(о|а)|butter)$/u],
  ['chicken', /^(курк(а|и|у)|chicken|куряч(е|ого) філе|куряч(а|ої) грудк(а|и)|chicken breasts?)$/u],
  ['rice', /^(рис(у|а)?|rice)$/u],
  ['banana', /^(банан(и|ів|а|у)?|bananas?)$/u],
  ['apple', /^(яблук(о|а|у)?|яблук|apples?)$/u],
  ['avocado', /^(авокадо|avocados?)$/u],
  ['cheese', /^(сир(у)?|тверд(ий|ого) сир(у)?|cheese)$/u],
  ['yogurt', /^(йогурт(у|а)?|yogh?urt)$/u],
  ['flour', /^(борошн(о|а|у)|flour)$/u],
  ['salt', /^(сіль|солі|salt)$/u],
  ['couscous', /^(кускус(у|а)?|couscous)$/u],
  ['bread', /^(хліб(а|у)?|bread)$/u],
  ['pasta', /^(макарон(и|ів)|pasta|спагеті|spaghetti)$/u],
  ['mushroom', /^(гриб(и|ів|а|у)?|mushrooms?|печериц(і|ь|я))$/u],
  ['spinach', /^(шпинат(у|а)?|spinach)$/u],
  ['oats', /^(вівсянк(а|и|у)|вівсяні пластівці|oats|oatmeal)$/u],
  ['tuna', /^(тунець|тунц(я|ю)|tuna)$/u],
  ['pepper', /^(болгарськ(ий|ого) пер(ець|цю)|bell peppers?)$/u],
]
function normalize(input: string) {
  return input.normalize('NFKC').toLowerCase().replace(/['’ʼ]/g,'ʼ')
    .replace(/за смаком|to taste/gu,' ')
    .replace(/[()\[\]–—:]/g,' ').replace(/^[\s•*\-]+/u,'')
    .replace(/(?:^|\s)\d+(?:[.,/]\d+)?(?:\s*(?:кг|г|гр|мг|мл|л|шт\.?|kg|g|mg|ml|l|pcs?|tbsp|tsp))?(?=\s|$)/gu,' ')
    .replace(/\s+/g,' ').trim()
}
export function ingredientKey(input: string) {
  const label=normalize(input)
  return aliases.find(([, re])=>re.test(label))?.[0] ?? label
}
const inventory = (fridge: readonly Ingredient[], today: string) => new Map(fridge.filter(i=>!i.date || i.date>=today).map(i=>[ingredientKey(i.name),i]))
// Each rule describes a real preparation and requires every listed product.
// No database records or fake inventory are created.
const rules: readonly [string[], string, string, string, string][] = [
  [['egg','tomato','cheese'],'Tomato and cheese omelette','Омлет із томатами та сиром','Beat the eggs, add chopped tomatoes and cheese, cook in a nonstick pan until set.','Збий яйця, додай нарізані томати та сир, готуй на антипригарній пательні до готовності яєць.'],
  [['egg','spinach'],'Spinach omelette','Омлет зі шпинатом','Wilt spinach in a nonstick pan, pour in beaten eggs and cook until set.','Прогрій шпинат на антипригарній пательні, залий збитими яйцями та готуй до готовності.'],
  [['egg','tomato'],'Tomato scrambled eggs','Яєчня з томатами','Cook chopped tomato in a nonstick pan, add beaten eggs and stir until fully set.','Прогрій нарізані томати, додай збиті яйця та перемішуй до готовності.'],
  [['bread','avocado','egg'],'Avocado and egg toast','Тост з авокадо та яйцем','Toast bread, mash avocado on top and add a fully cooked egg.','Підсмаж хліб, розімни авокадо та додай готове яйце.'],
  [['bread','cheese','tomato'],'Tomato cheese toast','Тост із сиром та томатами','Top bread with sliced tomatoes and cheese; toast until the cheese melts.','Виклади томати й сир на хліб і запечи до розплавлення сиру.'],
  [['tomato','cucumber','onion'],'Fresh vegetable salad','Салат зі свіжих овочів','Wash, chop and toss the vegetables.','Помий, наріж і перемішай овочі.'],
  [['tomato','cucumber'],'Tomato and cucumber salad','Салат із томатів та огірків','Wash and slice both vegetables, mix and serve.','Помий та наріж овочі, перемішай і подавай.'],
  [['chicken','rice','carrot'],'Chicken and carrot rice','Рис із куркою та морквою','Cook rice in water. Cook chicken and grated carrot separately until the chicken is fully cooked. Combine.','Відвари рис у воді. Окремо приготуй курку з тертою морквою до повної готовності курки. Змішай.'],
  [['chicken','potato'],'Chicken with baked potatoes','Запечена курка з картоплею','Cut potatoes, place with chicken in a baking dish, and bake until the chicken and potatoes are fully cooked.','Наріж картоплю, виклади з куркою у форму та запечи до повної готовності.'],
  [['rice','egg','carrot'],'Rice bowl with egg and carrot','Рисовий боул з яйцем та морквою','Cook rice and carrot in water. Add a fully cooked egg.','Відвари рис і моркву, додай готове яйце.'],
  [['couscous','tomato','cucumber'],'Couscous salad','Салат із кускусом','Prepare couscous with water, cool and toss with washed, chopped vegetables.','Приготуй кускус у воді, остуди та змішай з помитими й нарізаними овочами.'],
  [['pasta','tomato','cheese'],'Tomato and cheese pasta','Паста з томатами та сиром','Boil pasta in water, soften chopped tomatoes in a pan, then mix with pasta and cheese.','Відвари пасту, протушкуй нарізані томати та змішай із пастою і сиром.'],
  [['pasta','mushroom','cheese'],'Mushroom and cheese pasta','Паста з грибами та сиром','Boil pasta and cook sliced mushrooms in a nonstick pan. Toss with cheese.','Відвари пасту, приготуй нарізані гриби на антипригарній пательні та змішай із сиром.'],
  [['potato','butter'],'Mashed potatoes','Картопляне пюре','Boil peeled potatoes in water, drain and mash with butter.','Відвари очищену картоплю, злий воду й розімни з вершковим маслом.'],
  [['potato','mushroom','onion'],'Potatoes with mushrooms','Картопля з грибами та цибулею','Boil potatoes; simmer chopped mushrooms and onion with a little water until cooked. Combine.','Відвари картоплю, потушкуй гриби та цибулю з невеликою кількістю води до готовності. Змішай.'],
  [['oats','milk','banana'],'Banana porridge','Вівсянка з бананом','Simmer oats in milk until tender and top with sliced banana.','Звари вівсянку на молоці та додай нарізаний банан.'],
  [['yogurt','banana','apple'],'Fruit yogurt bowl','Йогуртовий боул із фруктами','Wash and chop fruit, then mix with yogurt.','Помий та наріж фрукти, змішай з йогуртом.'],
  [['yogurt','banana'],'Banana yogurt bowl','Йогурт із бананом','Slice the banana and stir into yogurt.','Наріж банан та змішай з йогуртом.'],
  [['tuna','cucumber','tomato'],'Tuna vegetable salad','Овочевий салат із тунцем','Combine cooked or canned tuna with washed, chopped vegetables.','Змішай готового або консервованого тунця з помитими й нарізаними овочами.'],
  [['egg','bread'],'Egg toast','Тост із яйцем','Toast bread and top with a fully cooked egg.','Підсмаж хліб і виклади готове яйце.'],
]
export function generateMealIdeas(fridge: readonly Ingredient[], today: string, lang: 'en'|'uk'): MealIdea[] {
  const stock=inventory(fridge,today)
  return rules.map(([keys,en,uk,methodEn,methodUk],index)=>({keys,en,uk,methodEn,methodUk,index}))
    .filter(r=>r.keys.every(k=>stock.has(k)))
    .sort((a,b)=>b.keys.length-a.keys.length)
    .slice(0,3).map(r=>({id:'idea-'+r.index,name:lang==='uk'?r.uk:r.en,detail:r.keys.map(k=>stock.get(k)!.name).join(', '),instructions:lang==='uk'?r.methodUk:r.methodEn}))
}
export function recommendSaved<T extends Recipe>(recipes: readonly T[], fridge: readonly Ingredient[], today: string) {
  const stock=inventory(fridge,today)
  return recipes.flatMap(recipe=>{
    const needed=Array.from(new Map((recipe.detail??'').split(/(?<!\d),|,(?!\d)|[;\n]+/u).map(s=>s.trim()).filter(Boolean).map(s=>[ingredientKey(s),s])).entries()).filter(([key])=>key)
    const matched=needed.filter(([key])=>stock.has(key)).length
    return matched ? [{recipe,matched,total:needed.length,missing:needed.filter(([key])=>!stock.has(key)).map(([,name])=>name)}] : []
  }).sort((a,b)=>b.matched/b.total-a.matched/a.total||b.matched-a.matched).slice(0,3)
}
