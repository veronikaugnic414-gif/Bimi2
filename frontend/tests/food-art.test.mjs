import assert from 'node:assert/strict'
import test from 'node:test'
import { matchIngredient, matchRecipe } from '../src/foodArtCatalog.ts'

const foodCases = {
  fridge: [
    'Томати', 'Огірки', 'Морква', 'Картопля', 'Цибуля', 'Часник',
    'Перець', 'Броколі', 'Баклажан', 'Кабачок', 'Цвітна капуста', 'Капуста',
    'Шпинат', 'Горошок', 'Кукурудза', 'Гриби', 'Буряк', 'Авокадо',
    'Яблука', 'Банани', 'Апельсин', 'Лимони', 'Полуниця', 'Лохина',
    'Малина', 'Виноград', 'Курка', 'Лосось', 'Риба', 'Креветки',
    'Яйця', 'Молоко', 'Сир', 'Вершкове масло', 'Хліб', 'Рис',
  ],
  extra: [
    'Яловичина', 'Свинина', 'Шинка', 'Ковбаса', 'Бекон',
    'Йогурт', 'Сметана', 'Кисломолочний сир', 'Кефір', 'Вершки',
    'Вівсянка', 'Гречка', 'Макарони', 'Борошно', 'Цукор',
    'Сочевиця', 'Квасоля', 'Нут', 'Олія', 'Петрушка',
    'Груша', 'Персик', 'Ківі', 'Кавун', 'Імбир',
  ],
}
const recipeCases = [
  'Борщ', 'Вареники', 'Сирники', 'Деруни', 'Суп з куркою',
  'Спагеті', 'Лазанья', 'Піцца', 'Ризото', 'Смажений рис',
  'Грецький салат', 'Цезар', 'Тост з авокадо', 'Вівсянка', 'Панкейки',
  'Омлет', 'Курка з картоплею', 'Лосось на грилі', 'Гуляш', 'Пельмені',
  'Гречка', 'Картопляне пюре', 'Сендвіч', 'Шоколадний торт', 'Рис з овочами',
]
for (const [atlas, names] of Object.entries(foodCases)) {
  names.forEach((name, index) => test(`ingredient: ${name}`, () => {
    assert.deepEqual(matchIngredient(name), { atlas, index })
  }))
}
recipeCases.forEach((name, index) => test(`recipe: ${name}`, () => {
  assert.deepEqual(matchRecipe(name), { atlas: 'recipes', index })
}))
test('English, punctuation, case, inflection and specific phrases', () => {
  assert.deepEqual(matchIngredient('TOMATOES (2 kg)'), { atlas: 'fridge', index: 0 })
  assert.deepEqual(matchIngredient("помідорів, 300 г"), { atlas: 'fridge', index: 0 })
  assert.deepEqual(matchIngredient('cottage cheese'), { atlas: 'extra', index: 7 })
  assert.deepEqual(matchIngredient('sour cream'), { atlas: 'extra', index: 6 })
  assert.deepEqual(matchIngredient('olive oil'), { atlas: 'extra', index: 18 })
  assert.deepEqual(matchRecipe('Avocado toast'), { atlas: 'recipes', index: 12 })
  assert.deepEqual(matchRecipe('Chicken noodle soup'), { atlas: 'recipes', index: 4 })
})
test('Custom recipes always use a cooked-dish illustration; unknown groceries remain neutral', () => {
  assert.deepEqual(matchRecipe('Мій особливий рецепт', 'томати, сир'), { atlas: 'wrap-recipes', index: 7 })
  assert.equal(matchIngredient(''), undefined)
  assert.equal(matchIngredient('Paper towels'), undefined)
  assert.deepEqual(matchRecipe('Нова страва'), { atlas: 'wrap-recipes', index: 7 })
  assert.equal(matchIngredient('champion'), undefined)
})

// Names from the actual screenshots (not seeded into the application).
const screenshotRecipes = [
  'Пиріг на картоплі з куркою та грибами',
  'Високобілкова Курка Альфредо (Chicken Alfredo)',
  'Стейк Чімічуррі з хрусткою картоплею',
  'Картопляний Гратен Дофінуа (Gratin Dauphinois)',
  'Класичний Болоньєзе (Mykyta Snovyda)',
  'Салат зі стейком, авокадо та томатами черрі',
  'Салат із хрусткою куркою та запеченою картоплею (Crispy Chicken Salad)',
  'Вершкова паста з куркою, карамелізованою цибулею та часником',
  'Овочевий салат', 'Курка карі', 'Томатний суп', 'Запечена картопля',
  'Запіканка з куркою та грибами', 'Стейк на грилі', 'Chicken wrap', 'Фарширована картопля',
]
screenshotRecipes.forEach((name, index) => test(`custom recipe: ${name}`, () => {
  assert.deepEqual(matchRecipe(name), { atlas: 'home-recipes', index })
}))
test('Mixed and unknown salads remain distinct from individual ingredients', () => {
  assert.deepEqual(matchRecipe('Салат з томатами, огірками та сиром'), { atlas: 'home-recipes', index: 8 })
  assert.deepEqual(matchRecipe('Цезар з куркою'), { atlas: 'recipes', index: 11 })
  assert.deepEqual(matchRecipe('Greek salad'), { atlas: 'recipes', index: 10 })
  assert.deepEqual(matchRecipe('Chicken Alfredo pasta'), { atlas: 'home-recipes', index: 1 })
})

const lavashRecipes = [
  'Солоні налисники з куркою та сиром',
  'Запечений лаваш із куркою, сулугуні та томатами',
  'Лаваш із тунцем, яйцем, сиром та свіжим огірком',
  'Солодкий запечений лаваш із сиром, бананом та корицею',
]
lavashRecipes.forEach((name, index) => test(`lavash or crepes: ${name}`, () => {
  assert.deepEqual(matchRecipe(name), { atlas: 'wrap-recipes', index })
}))
test('Unknown dishes never use raw grocery art', () => {
  assert.deepEqual(matchRecipe('Смачний обід з картоплею', 'томати, картопля'), { atlas: 'wrap-recipes', index: 7 })
  assert.equal(matchRecipe(''), undefined)
  assert.deepEqual(matchRecipe('Лаваш на сніданок'), { atlas: 'wrap-recipes', index: 4 })
})

test('Pilaf, toast, and couscous are illustrated as their own cooked dishes', () => {
  assert.deepEqual(matchRecipe('Плов з куркою'), { atlas: 'grain-recipes', index: 0 })
  assert.deepEqual(matchRecipe('Тост з сиром'), { atlas: 'grain-recipes', index: 1 })
  assert.deepEqual(matchRecipe('Салат з кускусом та овочами'), { atlas: 'grain-recipes', index: 2 })
  assert.deepEqual(matchRecipe('Кускус'), { atlas: 'grain-recipes', index: 3 })
  assert.deepEqual(matchRecipe('Тост з авокадо'), { atlas: 'recipes', index: 12 })
  assert.deepEqual(matchRecipe('Couscous salad'), { atlas: 'grain-recipes', index: 2 })
  assert.deepEqual(matchRecipe('Plov'), { atlas: 'grain-recipes', index: 0 })
})

const fullMealCases = [
  'Рисовий боул з куркою, яйцем та овочами',
  'Кускус із куркою та йогуртовим соусом',
  'Домашні солодкі налисники з сиром та бананом',
  'Курка в спеціях з рисом та овочевим салатом',
  'Гарячі тости з сиром та шинкою',
  'Плов із яловичиною/індичкою та томатною ноткою',
  'Швидкий плов із курячим фаршем та вершковим маслом',
  '2 Яйця з сиром',
  'Ніжний плов із куркою та морквою',
  'Сковитий плов із курячими стегнами та сухофруктами',
  'Курячі нагетси в хрусткій паніровці з запеченою картоплею',
  '❄️ [Заморозка] Вареники з картоплею та смаженим луком/вершковим маслом',
]
fullMealCases.forEach((name, index) => test(`complete meal: ${name}`, () => {
  assert.deepEqual(matchRecipe(name), { atlas: 'full-meals', index })
}))
test('Main dish has priority over a side dish anywhere in the name', () => {
  assert.deepEqual(matchRecipe('Вареники з картоплею і смаженим луком'), { atlas: 'full-meals', index: 11 })
  assert.deepEqual(matchRecipe('Курячі нагетси з картоплею'), { atlas: 'full-meals', index: 10 })
  assert.deepEqual(matchRecipe('Плов з індичкою та запеченою картоплею'), { atlas: 'grain-recipes', index: 0 })
  assert.deepEqual(matchRecipe('Салат із куркою та рисом'), { atlas: 'home-recipes', index: 8 })
  assert.deepEqual(matchRecipe('Курка з овочевим салатом'), { atlas: 'recipes', index: 16 })
})

const newDishes = [
  'Курячі котлети з картопляним пюре', 'Бургер з яловичиною', 'Суші з лососем', 'Fish tacos with salsa',
  'Рамен з яйцем', 'Грибний крем-суп', 'Запечена риба з картоплею', 'Тефтелі з томатним соусом',
  'Чізкейк із ягодами', 'Шоколадне печиво', 'Вафлі з полуницею', 'Круасан з вершковим сиром',
  'Фаршировані перці з рисом', 'Голубці з м’ясом', 'Хумус з пітою', 'Боул з кіноа та овочами',
]
newDishes.forEach((name, index) => test(`new recipe: ${name}`, () => {
  assert.deepEqual(matchRecipe(name), { atlas: 'world-recipes', index })
}))
test('English leading ingredients never override the prepared dish', () => {
  assert.deepEqual(matchRecipe('Chicken salad with grilled potatoes'), { atlas: 'home-recipes', index: 8 })
  assert.deepEqual(matchRecipe('Chicken cutlets with cheese'), { atlas: 'world-recipes', index: 0 })
  assert.deepEqual(matchRecipe('Salmon sushi with avocado'), { atlas: 'world-recipes', index: 2 })
})
test('Creative recipe name can use an explicit dish in the method, but not ingredients alone', () => {
  assert.deepEqual(matchRecipe('Улюблена вечеря', 'курка, сир, картопля', 'Сформуйте котлети, потім обсмажте.'), { atlas: 'world-recipes', index: 0 })
  assert.deepEqual(matchRecipe('Улюблений десерт', 'борошно, яйця', 'Випікайте печиво 15 хвилин.'), { atlas: 'world-recipes', index: 9 })
  assert.deepEqual(matchRecipe('Улюблена вечеря', 'курка, сир, картопля'), { atlas: 'wrap-recipes', index: 7 })
  assert.deepEqual(matchRecipe('Улюблений обід з рисом', 'курка, сир'), { atlas: 'wrap-recipes', index: 7 })
})
