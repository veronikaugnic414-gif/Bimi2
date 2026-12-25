// Each index is the row-major cell of an optimized, transparent WebP atlas.
export type FoodMatch = { atlas: 'fridge' | 'extra' | 'recipes' | 'home-recipes' | 'wrap-recipes' | 'grain-recipes' | 'full-meals' | 'world-recipes'; index: number }
type Row = readonly [id: string, aliases: string]
// ~ denotes a word stem, useful for Ukrainian inflections. Other words match exactly.
const fridge: Row[] = [
  ['tomato','~томат|~помідор|tomato|tomatoes|cherry tomato'],
  ['cucumber','~огір|cucumber|cucumbers|gherkin|gherkins'],
  ['carrot','~моркв|carrot|carrots'],
  ['potato','~картопл|~бульб|potato|potatoes'],
  ['onion','~цибул|onion|onions|shallot|shallots'],
  ['garlic','~часник|garlic'],
  ['pepper','~перець|~перц|bell pepper|pepper|peppers|capsicum'],
  ['broccoli','~брокол|broccoli'],
  ['eggplant','~баклаж|eggplant|eggplants|aubergine|aubergines'],
  ['zucchini','~кабач|~цукін|zucchini|courgette|courgettes'],
  ['cauliflower','~цвітн ~капуст|cauliflower'],
  ['cabbage','~капуст|cabbage|cabbages'],
  ['spinach','~шпинат|spinach'],
  ['peas','~горох|~горош|peas|pea'],
  ['corn','~кукурудз|corn|sweetcorn'],
  ['mushroom','~гриб|~печериц|~шампіньйон|mushroom|mushrooms|champignon'],
  ['beetroot','~буряк|~бурак|beet|beets|beetroot'],
  ['avocado','~авокад|avocado|avocados'],
  ['apple','~яблук|~яблуч|apple|apples'],
  ['banana','~банан|banana|bananas'],
  ['orange','~апельсин|orange|oranges'],
  ['lemon','~лимон|lemon|lemons'],
  ['strawberry','~полуниц|~суниц|strawberry|strawberries'],
  ['blueberries','~чорниц|~лохин|blueberry|blueberries'],
  ['raspberry','~малин|raspberry|raspberries'],
  ['grapes','~виноград|grape|grapes'],
  ['chicken','~курк|~куряч|~курятин|chicken|chickens'],
  ['salmon','~лосос|~сьомг|~форел|salmon|trout'],
  ['fish','~риб|~тунец|~тунц|~скумбр|~оселед|fish|tuna|mackerel|herring|cod'],
  ['shrimp','~кревет|shrimp|shrimps|prawn|prawns'],
  ['egg','~яйц|egg|eggs'],
  ['milk','~молок|milk'],
  ['cheese','сир|сиру|сири|сиром|~сирн|~моцарел|~пармезан|~бринз|cheese|cheddar|mozzarella|parmesan|feta'],
  ['butter','~вершков ~масл|масло|масла|маслом|butter'],
  ['bread','~хліб|~батон|~багет|bread|baguette|loaf'],
  ['rice','рис|рису|рисом|~рисов|rice'],
]
const extra: Row[] = [
  ['beef','~ялович|~теляти|beef|steak|veal'],
  ['pork','~свинин|~свиняч|pork'],
  ['ham','~шинк|ham'],
  ['sausages','~ковбас|~сосиск|~сардель|sausage|sausages|salami'],
  ['bacon','~бекон|bacon'],
  ['yogurt','~йогурт|yogurt|yoghurt'],
  ['sour-cream','~сметан|sour cream'],
  ['cottage-cheese','~кисломолочн ~сир|~домашн ~сир|творог|~творог|cottage cheese|curd|curds'],
  ['kefir','~кефір|kefir'],
  ['cream','~вершк|cream|heavy cream|whipping cream'],
  ['oats','~вівсян|~вівс|oats|oat|oatmeal'],
  ['buckwheat','~гречк|~гречан|buckwheat'],
  ['pasta','~макарон|~спагет|паста|пасти|пастою|pasta|spaghetti|noodles'],
  ['flour','~борошн|~мук|flour'],
  ['sugar','~цукор|~цукру|~цукром|sugar'],
  ['lentils','~сочевиц|lentil|lentils'],
  ['beans','~квасол|~фасол|beans|bean|kidney beans'],
  ['chickpeas','нут|нуту|chickpea|chickpeas|garbanzo'],
  ['oil','~олій|олія|олію|oil|olive oil|sunflower oil'],
  ['herbs','~кріп|~кроп|~петруш|~зелень|~зелені|~базилік|~кінз|dill|parsley|basil|herbs|cilantro'],
  ['pear','~груш|pear|pears'],
  ['peach','~персик|peach|peaches'],
  ['kiwi','~ківі|kiwi|kiwifruit'],
  ['watermelon','~кавун|watermelon'],
  ['ginger','~імбир|ginger'],
]
const recipes: Row[] = [
  ['borscht','~борщ|borscht|borshch|borsch'],
  ['varenyky','~вареник|varenyky|pierogi|perogies'],
  ['syrnyky','~сирник|syrnyky|syrniki|cheese pancakes|cottage cheese pancakes'],
  ['deruny','~дерун|~драник|deruny|potato pancakes|potato fritters'],
  ['chicken-soup','~куряч ~суп|~суп ~кур|~куряч ~бульйон|chicken soup|chicken noodle soup'],
  ['spaghetti','~спагет|~болоньєз|~карбонар|spaghetti|bolognese|carbonara|~макарон|паста|пасти|пасту|pasta'],
  ['lasagna','~лазань|~лазан|lasagna|lasagne'],
  ['pizza','~піца|~піци|~піц|pizza'],
  ['risotto','~ризот|~різот|risotto'],
  ['fried-rice','~смажен рис|~рис ~смажен|fried rice'],
  ['greek-salad','~грецьк ~салат|~салат ~грецьк|greek salad'],
  ['caesar','~цезар|caesar salad|caesar'],
  ['avocado-toast','~тост ~авокад|~авокад ~тост|avocado toast|~брускет ~авокад'],
  ['oatmeal','~вівсян|oatmeal|porridge|~гранол|granola'],
  ['pancakes','~млинц|~панкейк|~олад|pancake|pancakes|crepes|crepe'],
  ['omelette','~омлет|~яєчн|~яєшн|omelet|omelette|scrambled eggs'],
  ['roast-chicken','~запечен ~кур|~кур ~картопл|roast chicken|roasted chicken|baked chicken|chicken and potatoes'],
  ['grilled-salmon','~лосос ~грил|~запечен ~лосос|grilled salmon|baked salmon|~стейк ~лосос'],
  ['beef-stew','~гуляш|~тушкован ~ялович|beef stew|goulash'],
  ['pelmeni','~пельмен|pelmeni|dumplings'],
  ['buckwheat','~гречан ~каш|~гречк|buckwheat'],
  ['mashed-potatoes','~картоплян ~пюре|пюре ~картопл|mashed potatoes|~пюре'],
  ['sandwich','~сендвіч|~сандвіч|~бутерброд|sandwich|sandwiches|toast'],
  ['chocolate-cake','~шоколадн ~торт|~шоколадн ~кекс|chocolate cake|brownie|brownies'],
  ['vegetable-rice','рис ~овоч|~овоч ~рис|vegetable rice|rice bowl'],
]
const homeRecipes: Row[] = [
  ['chicken-mushroom-pie','~пиріг&~кур&~гриб|~пирог&~кур&~гриб|chicken&mushroom&pie|~кур&~гриб&~пиріг'],
  ['chicken-alfredo','~альфредо|alfredo'],
  ['chimichurri-steak','~чімічур|~чимичур|chimichurri'],
  ['potato-gratin','~гратен|~дофінуа|gratin|dauphinois'],
  ['bolognese','~болоньєз|~болонез|bolognese'],
  ['steak-avocado-salad','~салат&~стейк&~авокад|steak&avocado&salad|~салат&~ялович&~авокад'],
  ['crispy-chicken-salad','~салат&~кур&~хруст|crispy&chicken&salad'],
  ['creamy-chicken-pasta','~паст&~кур&~вершк|~макарон&~кур&~вершк|creamy&chicken&pasta|~паст&~кур&~карамеліз'],
  ['vegetable-salad','~овочев&~салат|vegetable&salad|mixed&salad'],
  ['chicken-curry','~кур&~карі|~кур&~каррі|chicken&curry'],
  ['tomato-soup','~томат&~суп|~помідор&~суп|tomato&soup'],
  ['roasted-potatoes','~запечен&~картопл|~смажен&~картопл|roasted&potatoes|crispy&potatoes'],
  ['chicken-mushroom-casserole','~запікан&~кур&~гриб|~кур&~гриб&~вершк|chicken&mushroom&casserole'],
  ['grilled-steak','~стейк&~грил|grilled&steak|~стейк&~овоч'],
  ['chicken-wrap','~шаурм&~кур|~рол&~кур|~тортил&~кур|chicken&wrap|chicken&burrito'],
  ['stuffed-potato','~фарширован&~картопл|~картопл&~начинк|stuffed&potato|loaded&potato'],
]
const wrapRecipes: Row[] = [
  ['savory-chicken-crepes','~налисник&~кур|~млинц&~кур|savory&chicken&crepes|chicken&crepes'],
  ['baked-chicken-lavash','~лаваш&~кур&~томат|~лаваш&~кур&~сулугун|baked&chicken&lavash'],
  ['tuna-lavash','~лаваш&~тунц|~лаваш&~тунец|tuna&wrap|tuna&lavash'],
  ['sweet-banana-lavash','~лаваш&~банан|~лаваш&~солодк|banana&lavash|sweet&lavash'],
  ['chicken-wrap','~лаваш&~кур|chicken&lavash|toasted&wrap'],
  ['sweet-crepes','~налисник&~сир|~налисник&~солодк|sweet&crepes|~налисник'],
  ['casserole','~запіканк|casserole'],
  ['generic-meal',''],
  ['vegetable-stew','~рагу|vegetable&stew'],
]
const grainRecipes: Row[] = [
  ['pilaf','~плов|~пілаф|~пілав|pilaf|pilau|plov'],
  ['toast','~тост|toast|~брускет|bruschetta'],
  ['couscous-salad','~салат&~кускус|couscous&salad|~табул|tabbouleh'],
  ['couscous','~кускус|couscous|куcкус'],
]
const fullMeals: Row[] = [
  ['rice-chicken-egg-bowl','~боул&~рис&~кур|~рис&~боул&~яйц|rice&bowl&chicken|rice&bowl&egg'],
  ['chicken-yogurt-couscous','~кускус&~кур&~йогурт|couscous&chicken&yogurt|~кускус&~кур'],
  ['banana-cheese-crepes','~налисник&~банан&~сир|~млинц&~банан&~сир|banana&crepes&cheese'],
  ['spiced-chicken-rice-salad','~кур&~рис&~салат|chicken&rice&salad|~кур&~спеці&~рис'],
  ['ham-cheese-toast','~тост&~сир&~шинк|toast&ham&cheese|~тост&~шинк'],
  ['tomato-beef-pilaf','~плов&~ялович&~томат|~плов&~індич&~томат|~плов&~томат|pilaf&beef&tomato|plov&beef'],
  ['ground-chicken-pilaf','~плов&~кур&~фарш|~плов&~фарш&~масл|pilaf&ground&chicken'],
  ['cheese-eggs','~яйц&~сир|eggs&cheese|~яєчн&~сир'],
  ['chicken-carrot-pilaf','~плов&~кур&~моркв|pilaf&chicken&carrot'],
  ['thigh-dried-fruit-pilaf','~плов&~стегн&~сухофрукт|~плов&~сухофрукт|pilaf&chicken&fruit'],
  ['chicken-nuggets','~нагетс|~наггетс|~нагет|nuggets|nugget'],
  ['potato-varenyky','~вареник&~картопл|pierogi&potato|varenyky&potato'],
]
const worldRecipes: Row[] = [
  ['cutlets','~котлет|~биточ|~шніцел|cutlet|cutlets|schnitzel|patty|patties'],
  ['burger','~бургер|~гамбургер|~чизбургер|burger|burgers|hamburger|cheeseburger'],
  ['sushi','~суші|~макі|sushi|maki|nigiri'],
  ['tacos','~тако|taco|tacos'],
  ['ramen','~рамен|ramen|pho'],
  ['mushroom-soup','~гриб&~суп|~печериц&~суп|mushroom&soup'],
  ['fish-dish','~риб|~тріск|~хек|~дорад|fish|cod|hake|sea&bass'],
  ['meatballs','~тефтел|~фрикадел|~мітбол|meatball|meatballs'],
  ['cheesecake','~чізкейк|~чизкейк|~сирн&~торт|cheesecake'],
  ['cookies','~печив|cookie|cookies|biscuit|biscuits'],
  ['waffles','~вафл|waffle|waffles'],
  ['croissant','~круасан|~круассан|croissant|croissants'],
  ['stuffed-peppers','~фарширован&~пер|stuffed&pepper|stuffed&peppers'],
  ['cabbage-rolls','~голубц|~голубець|cabbage&rolls|cabbage&roll'],
  ['hummus','~хумус|~гумус|hummus'],
  ['quinoa-bowl','~кіноа|quinoa|~булгур|bulgur|~боул|bowl'],
]
const connectors = new Set(['з', 'із', 'зі', 'на', 'та', 'і', 'й', 'with', 'and', 'on'])
const words = (value: string): string[] => (value.normalize('NFKC').toLowerCase()
  .replace(/[’ʼ'`]/g, '').match(/[\p{L}\p{N}]+/gu) ?? []).filter(word => !connectors.has(word))

function find(value: string, sources: readonly [FoodMatch['atlas'], Row[]][], allowedIds?: readonly string[]): FoodMatch | undefined {
  const tokens = words(value)
  let best: FoodMatch | undefined
  let bestScore = -1
  for (const [atlas, rows] of sources) {
    rows.forEach(([id, aliases], index) => {
      if (allowedIds && !allowedIds.includes(id)) return
      for (const alias of aliases.split('|').filter(Boolean)) {
        const unordered = alias.includes('&')
        const parts = alias.split(unordered ? '&' : ' ').filter(word => !connectors.has(word))
        const tokenMatches = (part: string, token?: string) => !!token && (part.startsWith('~') ? token.startsWith(part.slice(1)) : token === part)
        const matches = unordered
          ? parts.every(part => tokens.some(token => tokenMatches(part, token)))
          : tokens.some((_, start) => parts.every((part, offset) => tokenMatches(part, tokens[start + offset])))
        // Multi-word names beat ambiguous single ingredients (e.g. cottage cheese).
        const score = parts.length * 100 + alias.replaceAll('~','').length + (atlas === 'wrap-recipes' && index < 4 ? 800 : atlas === 'home-recipes' && index < 8 ? 500 : 0)
        if (matches && score > bestScore) { best = { atlas, index }; bestScore = score }
      }
    })
  }
  return best
}
export function matchIngredient(name: string): FoodMatch | undefined {
  return find(name, [['fridge', fridge], ['extra', extra]])
}
// Identify the main dish BEFORE looking at its ingredients or side dishes.
// The first dish noun wins: e.g. "вареники з картоплею" are dumplings,
// "курячі нагетси ... з картоплею" are nuggets, and "курка ... з салатом" is chicken.
type DishFamily = { pattern: RegExp; ids: readonly string[]; fallback?: FoodMatch }
const families: DishFamily[] = [
  { pattern: /^(?:вареник|varenyky|pierogi|perogies)/, ids: ['varenyky','potato-varenyky'] },
  { pattern: /^(?:плов|пілаф|пілав|pilaf|pilau|plov)/, ids: ['pilaf','tomato-beef-pilaf','ground-chicken-pilaf','chicken-carrot-pilaf','thigh-dried-fruit-pilaf'] },
  { pattern: /^(?:нагет|наггет|nugget)/, ids: ['chicken-nuggets'] },
  { pattern: /^(?:боул|bowl)/, ids: ['rice-chicken-egg-bowl','vegetable-rice','quinoa-bowl'], fallback: { atlas: 'world-recipes', index: 15 } },
  { pattern: /^(?:кускус|кус-кус|couscous)/, ids: ['couscous','couscous-salad','chicken-yogurt-couscous'] },
  { pattern: /^(?:тост|брускет|toast|bruschetta)/, ids: ['toast','avocado-toast','ham-cheese-toast'] },
  { pattern: /^(?:сендвіч|сандвіч|бутерброд|sandwich)/, ids: ['sandwich'] },
  { pattern: /^(?:налисник|млинц|crepe)/, ids: ['savory-chicken-crepes','sweet-crepes','banana-cheese-crepes','pancakes'] },
  { pattern: /^(?:лаваш|шаурм|тортил|рол|wrap|lavash|burrito)/, ids: ['baked-chicken-lavash','tuna-lavash','sweet-banana-lavash','chicken-wrap'], fallback: { atlas: 'wrap-recipes', index: 4 } },
  { pattern: /^(?:салат|цезар|salad|caesar|tabbouleh|табул)/, ids: ['greek-salad','caesar','steak-avocado-salad','crispy-chicken-salad','vegetable-salad','couscous-salad'], fallback: { atlas: 'home-recipes', index: 8 } },
  { pattern: /^(?:курка|курку|курки|куркою|курятин|chicken)/, ids: ['roast-chicken','chicken-alfredo','chicken-curry','spiced-chicken-rice-salad','chicken-mushroom-casserole','chicken-soup','chicken-wrap','chicken-nuggets','chicken-yogurt-couscous','rice-chicken-egg-bowl','savory-chicken-crepes'], fallback: { atlas: 'recipes', index: 16 } },
  { pattern: /^(?:яйц|яєчн|яєшн|омлет|egg|omelet)/, ids: ['cheese-eggs','omelette'], fallback: { atlas: 'recipes', index: 15 } },
  { pattern: /^(?:пиріг|пирог|pie$)/, ids: ['chicken-mushroom-pie'] },
  { pattern: /^(?:суп|бульйон|борщ|soup|borsh|borsch)/, ids: ['borscht','chicken-soup','tomato-soup','mushroom-soup','ramen'], fallback: { atlas: 'recipes', index: 4 } },
  { pattern: /^(?:спагет|болоньєз|болонез|карбонар|макарон|паста|пасти|пасту|pasta|spaghetti|bolognese|carbonara|alfredo|альфредо)/, ids: ['spaghetti','bolognese','chicken-alfredo','creamy-chicken-pasta'] },
  { pattern: /^(?:рис$|рису$|рисом$|rice$)/, ids: ['fried-rice','vegetable-rice','rice-chicken-egg-bowl'], fallback: { atlas: 'recipes', index: 24 } },
  { pattern: /^(?:картопля$|картоплі$|картоплею$|картоплю$|пюре|гратен|дофінуа|potato|gratin|dauphinois)/, ids: ['roasted-potatoes','stuffed-potato','mashed-potatoes','potato-gratin'] },
  { pattern: /^(?:стейк|steak|чімічур|chimichurri)/, ids: ['chimichurri-steak','grilled-steak'] },
  { pattern: /^(?:запікан|casserole)/, ids: ['chicken-mushroom-casserole','casserole'] },
  { pattern: /^(?:котлет|биточ|шніцел|cutlet|patty|patties|schnitzel)/, ids: ['cutlets'] },
  { pattern: /^(?:бургер|гамбургер|чизбургер|burger|hamburger|cheeseburger)/, ids: ['burger'] },
  { pattern: /^(?:суші|макі|sushi|maki|nigiri)/, ids: ['sushi'] },
  { pattern: /^(?:тако|taco)/, ids: ['tacos'] },
  { pattern: /^(?:рамен|ramen|pho)/, ids: ['ramen'] },
  { pattern: /^(?:тефтел|фрикадел|мітбол|meatball)/, ids: ['meatballs'] },
  { pattern: /^(?:чізкейк|чизкейк|cheesecake)/, ids: ['cheesecake'] },
  { pattern: /^(?:печив|cookie|biscuit)/, ids: ['cookies'] },
  { pattern: /^(?:вафл|waffle)/, ids: ['waffles'] },
  { pattern: /^(?:круасан|круассан|croissant)/, ids: ['croissant'] },
  { pattern: /^(?:перець|перці|перцями|pepper)/, ids: ['stuffed-peppers'] },
  { pattern: /^(?:голубц|голубець)/, ids: ['cabbage-rolls'] },
  { pattern: /^(?:хумус|гумус|hummus)/, ids: ['hummus'] },
  { pattern: /^(?:кіноа|quinoa|булгур|bulgur)/, ids: ['quinoa-bowl'] },
  { pattern: /^(?:риба|рибою|рибу|тріск|хек|дорад|fish|cod|hake)/, ids: ['fish-dish'] },
  { pattern: /^(?:вівсян|гранол|oatmeal|porridge|granola)/, ids: ['oatmeal'] },
  { pattern: /^(?:гречк|buckwheat)/, ids: ['buckwheat'] },
  { pattern: /^(?:панкейк|олад|pancake)/, ids: ['pancakes'] },
  { pattern: /^(?:рагу|stew)/, ids: ['vegetable-stew','beef-stew'], fallback: { atlas: 'wrap-recipes', index: 8 } },
  { pattern: /^(?:піца|піци|піц|pizza)/, ids: ['pizza'] },
  { pattern: /^(?:лазан|lasagn)/, ids: ['lasagna'] },
  { pattern: /^(?:ризот|різот|risotto)/, ids: ['risotto'] },
  { pattern: /^(?:пельмен|pelmeni|dumpling)/, ids: ['pelmeni'] },
  { pattern: /^(?:дерун|драник|deruny)/, ids: ['deruny'] },
  { pattern: /^(?:сирник|syrnyky|syrniki)/, ids: ['syrnyky'] },
  { pattern: /^(?:лосос|сьомг|salmon)/, ids: ['grilled-salmon'] },
  { pattern: /^(?:гуляш|goulash)/, ids: ['beef-stew'] },
  { pattern: /^(?:торт|cake|brownie)/, ids: ['chocolate-cake'] },
]
const cookedSources: readonly [FoodMatch['atlas'], Row[]][] = [
  ['full-meals', fullMeals], ['world-recipes', worldRecipes], ['home-recipes', homeRecipes], ['wrap-recipes', wrapRecipes], ['grain-recipes', grainRecipes], ['recipes', recipes],
]
const neutralMeal: FoodMatch = { atlas: 'wrap-recipes', index: 7 }
// The dish head normally precedes a side introduced by з/із/with/etc.
// In English, ingredients often precede the dish noun (chicken salad, fish tacos).
const ingredientHeads = /^(?:chicken|fish|salmon|egg|rice|potato|pepper)/
function dishFamily(name: string): DishFamily | undefined {
  const head = name.split(/\s+(?:з|із|зі|with|served with|on the side|та|and)\s+/iu)[0]
  const tokens = words(head)
  const candidates = tokens.map(token => ({ token, family: families.find(rule => rule.pattern.test(token)) })).filter(x => x.family)
  const first = candidates[0]
  if (!first) return undefined
  if (ingredientHeads.test(first.token) && candidates.length > 1) {
    const next = candidates.find(x => !ingredientHeads.test(x.token))
    if (next) return next.family
  }
  return first.family
}
export function matchRecipe(name: string, ingredients = '', instructions = ''): FoodMatch | undefined {
  if (!name.trim()) return undefined
  const family = dishFamily(name)
  if (family) {
    const titleMatch = find(name, cookedSources, family.ids)
    // The recipe's name defines the dish. Ingredients refine a known dish only,
    // never independently select a raw product or a side.
    return titleMatch ?? find(name + ' ' + ingredients, cookedSources, family.ids) ?? family.fallback ?? neutralMeal
  }
  const titleMatch = find(name, cookedSources)
  if (titleMatch) {
    // Side-dish words after a connector cannot define an otherwise unknown meal.
    const head = name.split(/\s+(?:з|із|зі|with|served with|та|and)\s+/iu)[0]
    if (find(head, cookedSources)) return titleMatch
  }
  // When a creative name is used, infer only an explicit cooked dish from the
  // preparation method (not an ingredient list). Ambiguous methods stay neutral.
  const explicitDish = instructions.match(/(?:сформу(?:йте|вати)\s+(?:невеликі\s+)?(?:котлет\p{L}*|тефтел\p{L}*)|(?:спечіть|випікайте|приготуйте|зваріть|зліпіть|сформуйте)\s+(?:вареник\p{L}*|піцу|сирник\p{L}*|млинц\p{L}*|печив\p{L}*|вафл\p{L}*|плов|борщ|омлет|суп|голубц\p{L}*)|(?:make|shape|bake|cook|prepare)\s+(?:the\s+)?(?:meatballs|cutlets|pancakes|waffles|cookies|pizza|dumplings|omelette|pilaf|ramen))/iu)
  return (explicitDish && find(explicitDish[0], cookedSources)) || neutralMeal
}
