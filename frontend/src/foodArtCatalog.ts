// Each index is the row-major cell of an optimized, transparent WebP atlas.
export type FoodMatch = { atlas: 'fridge' | 'extra' | 'recipes' | 'home-recipes' | 'wrap-recipes' | 'grain-recipes'; index: number }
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
const connectors = new Set(['з', 'із', 'зі', 'на', 'та', 'і', 'й', 'with', 'and', 'on'])
const words = (value: string): string[] => (value.normalize('NFKC').toLowerCase()
  .replace(/[’ʼ'`]/g, '').match(/[\p{L}\p{N}]+/gu) ?? []).filter(word => !connectors.has(word))

function find(value: string, sources: readonly [FoodMatch['atlas'], Row[]][]): FoodMatch | undefined {
  const tokens = words(value)
  let best: FoodMatch | undefined
  let bestScore = -1
  for (const [atlas, rows] of sources) {
    rows.forEach(([, aliases], index) => {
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
export function matchRecipe(name: string, _ingredients = ''): FoodMatch | undefined {
  // A recipe card always represents a cooked dish, never a raw ingredient.
  // Specific dishes take precedence; unknown recipes get a neutral plated meal.
  if (!name.trim()) return undefined
  return find(name, [['home-recipes', homeRecipes], ['wrap-recipes', wrapRecipes], ['grain-recipes', grainRecipes], ['recipes', recipes]])
    ?? (words(name).some(word => word.startsWith('салат') || word === 'salad') ? { atlas: 'home-recipes', index: 8 } : undefined)
    ?? (words(name).some(word => word.startsWith('лаваш') || word === 'wrap') ? { atlas: 'wrap-recipes', index: 4 } : undefined)
    ?? { atlas: 'wrap-recipes', index: 7 }
}
