export type Ingredient = { name: string; date?: string }
export const mealTypes = ['breakfast','lunch','dinner','snack'] as const
export type MealType = typeof mealTypes[number]
export const mealTypeLabels: Record<MealType, string> = {breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snack'}
export type Recipe = { id: string; name: string; detail?: string; instructions?: string; mealType?: MealType }
export type MealIdea = Recipe & { detail: string; instructions: string; mealType: MealType }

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
  ['salmon', /^(лосос(ь|я)|salmon)$/u],
  ['fish', /^(риб(а|и|у)|fish)$/u],
  ['beef', /^(яловичин(а|и|у)|beef)$/u],
  ['buckwheat', /^(гречк(а|и|у)|buckwheat)$/u],
  ['lentils', /^(сочевиц(я|і|ю)|lentils?)$/u],
  ['cabbage', /^(капуст(а|и|у)|cabbage)$/u],
  ['cottage cheese', /^(кисломолочн(ий|ого) сир(у)?|cottage cheese)$/u],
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
// Each rule describes a real preparation with an explicit ingredient list.
// No database records or fake inventory are created.
const rules: readonly [MealType, string[], string, string, string, string][] = [
  ['breakfast',['egg','tomato','cheese'],'Tomato and cheese omelette','Омлет із томатами та сиром','Beat the eggs, add chopped tomatoes and cheese, cook in a nonstick pan until set.','Збий яйця, додай нарізані томати та сир, готуй на антипригарній пательні до готовності яєць.'],
  ['breakfast',['egg','spinach'],'Spinach omelette','Омлет зі шпинатом','Wilt spinach in a nonstick pan, pour in beaten eggs and cook until set.','Прогрій шпинат на антипригарній пательні, залий збитими яйцями та готуй до готовності.'],
  ['breakfast',['egg','tomato'],'Tomato scrambled eggs','Яєчня з томатами','Cook chopped tomato in a nonstick pan, add beaten eggs and stir until fully set.','Прогрій нарізані томати, додай збиті яйця та перемішуй до готовності.'],
  ['breakfast',['bread','avocado','egg'],'Avocado and egg toast','Тост з авокадо та яйцем','Toast bread, mash avocado on top and add a fully cooked egg.','Підсмаж хліб, розімни авокадо та додай готове яйце.'],
  ['breakfast',['bread','cheese','tomato'],'Tomato cheese toast','Тост із сиром та томатами','Top bread with sliced tomatoes and cheese; toast until the cheese melts.','Виклади томати й сир на хліб і запечи до розплавлення сиру.'],
  ['lunch',['tomato','cucumber','onion'],'Fresh vegetable salad','Салат зі свіжих овочів','Wash, chop and toss the vegetables.','Помий, наріж і перемішай овочі.'],
  ['snack',['tomato','cucumber'],'Tomato and cucumber salad','Салат із томатів та огірків','Wash and slice both vegetables, mix and serve.','Помий та наріж овочі, перемішай і подавай.'],
  ['lunch',['chicken','rice','carrot'],'Chicken and carrot rice','Рис із куркою та морквою','Cook rice in water. Cook chicken and grated carrot separately until the chicken is fully cooked. Combine.','Відвари рис у воді. Окремо приготуй курку з тертою морквою до повної готовності курки. Змішай.'],
  ['dinner',['chicken','potato'],'Chicken with baked potatoes','Запечена курка з картоплею','Cut potatoes, place with chicken in a baking dish, and bake until the chicken and potatoes are fully cooked.','Наріж картоплю, виклади з куркою у форму та запечи до повної готовності.'],
  ['lunch',['rice','egg','carrot'],'Rice bowl with egg and carrot','Рисовий боул з яйцем та морквою','Cook rice and carrot in water. Add a fully cooked egg.','Відвари рис і моркву, додай готове яйце.'],
  ['lunch',['couscous','tomato','cucumber'],'Couscous salad','Салат із кускусом','Prepare couscous with water, cool and toss with washed, chopped vegetables.','Приготуй кускус у воді, остуди та змішай з помитими й нарізаними овочами.'],
  ['dinner',['pasta','tomato','cheese'],'Tomato and cheese pasta','Паста з томатами та сиром','Boil pasta in water, soften chopped tomatoes in a pan, then mix with pasta and cheese.','Відвари пасту, протушкуй нарізані томати та змішай із пастою і сиром.'],
  ['dinner',['pasta','mushroom','cheese'],'Mushroom and cheese pasta','Паста з грибами та сиром','Boil pasta and cook sliced mushrooms in a nonstick pan. Toss with cheese.','Відвари пасту, приготуй нарізані гриби на антипригарній пательні та змішай із сиром.'],
  ['dinner',['potato','butter'],'Mashed potatoes','Картопляне пюре','Boil peeled potatoes in water, drain and mash with butter.','Відвари очищену картоплю, злий воду й розімни з вершковим маслом.'],
  ['dinner',['potato','mushroom','onion'],'Potatoes with mushrooms','Картопля з грибами та цибулею','Boil potatoes; simmer chopped mushrooms and onion with a little water until cooked. Combine.','Відвари картоплю, потушкуй гриби та цибулю з невеликою кількістю води до готовності. Змішай.'],
  ['breakfast',['oats','milk','banana'],'Banana porridge','Вівсянка з бананом','Simmer oats in milk until tender and top with sliced banana.','Звари вівсянку на молоці та додай нарізаний банан.'],
  ['snack',['yogurt','banana','apple'],'Fruit yogurt bowl','Йогуртовий боул із фруктами','Wash and chop fruit, then mix with yogurt.','Помий та наріж фрукти, змішай з йогуртом.'],
  ['snack',['yogurt','banana'],'Banana yogurt bowl','Йогурт із бананом','Slice the banana and stir into yogurt.','Наріж банан та змішай з йогуртом.'],
  ['lunch',['tuna','cucumber','tomato'],'Tuna vegetable salad','Овочевий салат із тунцем','Combine cooked or canned tuna with washed, chopped vegetables.','Змішай готового або консервованого тунця з помитими й нарізаними овочами.'],
  ['breakfast',['egg','bread'],'Egg toast','Тост із яйцем','Toast bread and top with a fully cooked egg.','Підсмаж хліб і виклади готове яйце.'],
  ['breakfast',['oats','apple','milk'],'Apple porridge','Вівсянка з яблуком','Simmer oats in milk until tender and stir in chopped apple.','Звари вівсянку на молоці та додай нарізане яблуко.'],
  ['breakfast',['cottage cheese','banana'],'Cottage cheese with banana','Кисломолочний сир із бананом','Slice banana and serve with cottage cheese.','Наріж банан та подавай із кисломолочним сиром.'],
  ['lunch',['lentils','carrot','onion'],'Lentil soup','Сочевичний суп','Simmer rinsed lentils, chopped carrot and onion in water until tender.','Вари промиту сочевицю, нарізану моркву та цибулю у воді до м’якості.'],
  ['lunch',['potato','carrot','onion'],'Vegetable soup','Овочевий суп','Dice vegetables and simmer in water until soft.','Наріж овочі кубиками та вари у воді до м’якості.'],
  ['lunch',['chicken','buckwheat'],'Buckwheat with chicken','Гречка з куркою','Cook buckwheat in water and serve with fully cooked chicken.','Відвари гречку у воді та подавай із повністю готовою куркою.'],
  ['dinner',['salmon','potato'],'Baked salmon and potatoes','Запечений лосось із картоплею','Bake sliced potatoes; add salmon and bake until both are cooked.','Запечи нарізану картоплю, додай лосось і готуй до повної готовності.'],
  ['dinner',['beef','rice','onion'],'Beef and rice skillet','Рис із яловичиною та цибулею','Cook rice in water and gently simmer diced beef with onion until fully cooked and tender; combine.','Відвари рис, протушкуй яловичину з цибулею до повної готовності та м’якості, змішай.'],
  ['dinner',['chicken','pasta','cheese'],'Chicken pasta bake','Запіканка з пастою, куркою та сиром','Boil pasta, fully cook chicken, combine in a baking dish and bake topped with cheese.','Відвари пасту, приготуй курку до готовності, змішай у формі та запечи під сиром.'],
  ['dinner',['rice','mushroom','onion'],'Mushroom rice','Рис із грибами та цибулею','Cook rice; simmer sliced mushrooms and onion with a little water until tender, then combine.','Відвари рис, протушкуй гриби й цибулю з невеликою кількістю води до готовності, змішай.'],
  ['snack',['bread','cheese'],'Cheese toast','Тост із сиром','Toast the bread with cheese until melted.','Підсмаж хліб із сиром до розплавлення.'],
  ['snack',['apple','yogurt'],'Apple yogurt bowl','Йогурт із яблуком','Wash and chop the apple and mix with yogurt.','Помий та наріж яблуко, змішай із йогуртом.'],

]

const ingredientNames: Record<string, [string,string]> = {
  tomato:['Tomatoes','Томати'],cucumber:['Cucumber','Огірки'],potato:['Potatoes','Картопля'],carrot:['Carrots','Морква'],
  onion:['Onion','Цибуля'],garlic:['Garlic','Часник'],egg:['Eggs','Яйця'],milk:['Milk','Молоко'],
  butter:['Butter','Вершкове масло'],chicken:['Chicken','Курка'],rice:['Rice','Рис'],banana:['Banana','Банани'],
  apple:['Apple','Яблука'],avocado:['Avocado','Авокадо'],cheese:['Cheese','Твердий сир'],yogurt:['Yogurt','Йогурт'],
  flour:['Flour','Борошно'],salt:['Salt','Сіль'],couscous:['Couscous','Кускус'],bread:['Bread','Хліб'],
  pasta:['Pasta','Макарони'],mushroom:['Mushrooms','Гриби'],spinach:['Spinach','Шпинат'],oats:['Oats','Вівсянка'],
  tuna:['Tuna','Тунець'],pepper:['Bell pepper','Болгарський перець'],salmon:['Salmon','Лосось'],fish:['Fish','Риба'],
  beef:['Beef','Яловичина'],buckwheat:['Buckwheat','Гречка'],lentils:['Lentils','Сочевиця'],cabbage:['Cabbage','Капуста'],
  'cottage cheese':['Cottage cheese','Кисломолочний сир']
}
export type Recommendation = { recipe: Recipe; mealType: MealType; matched: number; total: number; missing: string[]; source: 'saved'|'idea' }
const requiredIngredients = (detail: string) => Array.from(new Map(detail.split(/(?<!\d),|,(?!\d)|[;\n]+/u).map(s=>s.trim()).filter(Boolean).map(s=>[ingredientKey(s),s])).entries()).filter(([key])=>key)
function classify(recipe: Recipe): MealType {
  if (recipe.mealType && mealTypes.includes(recipe.mealType)) return recipe.mealType
  const name=recipe.name.toLowerCase()
  if (/омлет|яєчн|вівсян|сирник|панкейк|млинец|налисник|тост|omelett|scrambl|porridge|pancake|toast/.test(name)) return 'breakfast'
  if (/закуск|перекус|смузі|йогурт|smoothie|snack|yogurt|yoghurt/.test(name)) return 'snack'
  if (/суп|борщ|салат|боул|кускус|плов|soup|salad|bowl|pilaf|couscous/.test(name)) return 'lunch'
  return 'dinner'
}
export function rankDailyMeals(recipes: readonly Recipe[], fridge: readonly Ingredient[], today: string, lang: 'en'|'uk'): Record<MealType, Recommendation[]> {
  const stock=inventory(fridge,today)
  const result: Record<MealType,Recommendation[]>={breakfast:[],lunch:[],dinner:[],snack:[]}
  for (const recipe of recipes) {
    const needed=requiredIngredients(recipe.detail??'')
    if (!needed.length) continue // Cannot infer missing products without an ingredient list.
    const missing=needed.filter(([key])=>!stock.has(key)).map(([,name])=>name)
    const mealType=classify(recipe)
    result[mealType].push({recipe,mealType,matched:needed.length-missing.length,total:needed.length,missing,source:'saved'})
  }
  rules.forEach(([mealType,keys,en,uk,methodEn,methodUk],index)=>{
    const labels=keys.map(key=>stock.get(key)?.name ?? ingredientNames[key][lang==='uk'?1:0])
    const missing=keys.flatMap((key,i)=>stock.has(key)?[]:[labels[i]])
    const recipe: MealIdea={id:'idea-'+index,name:lang==='uk'?uk:en,detail:labels.join(', '),instructions:lang==='uk'?methodUk:methodEn,mealType}
    // Exact title deduplication lets the user's saved version take precedence.
    if (!result[mealType].some(item=>item.recipe.name.normalize('NFKC').toLowerCase().trim()===recipe.name.normalize('NFKC').toLowerCase().trim())) {
      result[mealType].push({recipe,mealType,matched:keys.length-missing.length,total:keys.length,missing,source:'idea'})
    }
  })
  for (const type of mealTypes) result[type].sort((a,b)=>
    b.matched/b.total-a.matched/a.total || b.matched-a.matched ||
    a.missing.length-b.missing.length || Number(b.source==='saved')-Number(a.source==='saved'))
  return result
}
// Do not add products that are already in the fridge (excluding expired entries)
// or present in the unchecked shopping list, including Ukrainian/English aliases.
export function shoppingNeeds(missing: readonly string[], fridge: readonly Ingredient[], shopping: readonly (Ingredient & {done?: boolean})[], today: string) {
  const seen=new Set([...inventory(fridge,today).keys(),...shopping.filter(i=>!i.done).map(i=>ingredientKey(i.name))])
  return missing.filter(name=>{
    const key=ingredientKey(name)
    if (!key || seen.has(key)) return false
    seen.add(key); return true
  })
}
