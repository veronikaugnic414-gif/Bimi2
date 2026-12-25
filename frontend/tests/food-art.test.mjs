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
test('Custom recipes use the known ingredient; unknown names remain neutral', () => {
  assert.deepEqual(matchRecipe('Мій особливий рецепт', 'томати, сир'), { atlas: 'fridge', index: 0 })
  assert.equal(matchIngredient(''), undefined)
  assert.equal(matchIngredient('Paper towels'), undefined)
  assert.equal(matchRecipe('Нова страва'), undefined)
  assert.equal(matchIngredient('champion'), undefined)
})
