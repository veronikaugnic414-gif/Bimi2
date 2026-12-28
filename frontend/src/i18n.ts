export type Language = 'en' | 'uk'
const storageKey = 'bimi-language'
export const readLanguage = (): Language => {
  try { return localStorage.getItem(storageKey) === 'uk' ? 'uk' : 'en' } catch { return 'en' }
}
let language = readLanguage()
export function setLanguage(value: Language) {
  language = value
  try { localStorage.setItem(storageKey, value) } catch { /* still usable in private browsing */ }
}
export const locale = () => language === 'uk' ? 'uk-UA' : 'en-GB'
const dictionary = Object.fromEntries(`
Home|Головна
Points|Бали
Calendar|Календар
Food|Їжа
Menu|Меню
Recipes|Рецепти
Fridge|Холодильник
Shopping|Покупки
Budget|Бюджет
Plants|Рослини
Veronika|Вероніка
Dasha|Даша
Choose a profile|Обери профіль
Loading data|Завантаження даних
Close|Закрити
Main navigation|Головна навігація
Sections|Розділи
Calendar settings|Налаштування календаря
Add event|Додати подію
Selected day|Вибраний день
Month calendar|Календар місяця
Today|Сьогодні
Previous month|Попередній місяць
Next month|Наступний місяць
Mo|Пн
Tu|Вт
We|Ср
Th|Чт
Fr|Пт
Sa|Сб
Su|Нд
Agenda|План
Agenda period|Період плану
Day|День
Week|Тиждень
Event type|Тип події
All events|Усі події
Events|Події
Duty|Чергування
Nothing planned|Нічого не заплановано
No matching events|Немає відповідних подій
No expenses|Немає витрат
Add expense|Додати витрату
Expense name|Назва витрати
List is empty|Список порожній
Add item|Додати покупку
What to buy?|Що купити?
No events yet|Подій поки немає
Event name|Назва події
No chores yet|Справ поки немає
Add chore|Додати справу
Chore name|Назва справи
No meals planned|Страви не заплановано
Add meal|Додати страву
Meal name|Назва страви
No recipes|Немає рецептів
Add recipe|Додати рецепт
Recipe name|Назва рецепта
Fridge is empty|Холодильник порожній
Add food|Додати продукт
Food name|Назва продукту
No tasks yet|Завдань поки немає
Add task|Додати завдання
Task name|Назва завдання
Automatic recipe illustration|Автоматична ілюстрація страви
Ingredients|Інгредієнти
Separate with commas|Розділяй комами
Method|Приготування
Empty|Порожньо
Use by|Вжити до
All day|Увесь день
Add plant|Додати рослину
Watered|Полито
Water due|Час поливати
Undo watering|Скасувати полив
Water plant|Полити рослину
Plant name|Назва рослини
Room|Кімната
(optional)|(необов’язково)
e.g. Living room|Наприклад, вітальня
Water every (days)|Поливати кожні (днів)
Next watering|Наступний полив
Light|Освітлення
e.g. Bright, indirect light|Наприклад, яскраве розсіяне світло
Care notes|Нотатки з догляду
Save changes|Зберегти зміни
Chores|Справи
Chores completed|Виконано справ
Shopping items bought|Придбано товарів
Budget used|Використано бюджету
Home analytics|Домашня аналітика
Happy|Радість
Loved|Відчуваю любов
Calm|Спокій
Tired|Втома
Sad|Сум
Stressed|Стрес
Choose your mood|Обери настрій
Note|Нотатка
I could use some support|Мені потрібна підтримка
Clear today’s mood|Стерти сьогоднішній настрій
Save mood|Зберегти настрій
Mood check-in|Як ти сьогодні?
Set mood|Вказати настрій
No mood yet|Настрій не вказано
Edit my mood|Змінити настрій
Add my mood|Додати настрій
You|Ти
How are you feeling today?|Як ти почуваєшся сьогодні?
Could use support|Потребує підтримки
No check-in today.|Сьогодні немає запису.
Spending trend|Динаміка витрат
Spending period|Період витрат
Month|Місяць
Weekly menu|Меню на тиждень
Previous week|Попередній тиждень
This week|Цей тиждень
Next week|Наступний тиждень
Seed|Зернятко
Spark|Іскра
Glow|Сяйво
Sunbeam|Промінчик
Bloom|Цвітіння
Golden Hour|Золота година
Daybreak|Світанок
Evergreen|Вічнозелена
Radiance|Променистість
Aurora|Аврора
North Star|Полярна зірка
Home Legend|Легенда дому
First Spark|Перша іскра
Helping Hand|Рука допомоги
Little Wins|Маленькі перемоги
On a Roll|На хвилі
Go-To Helper|Надійна помічниця
House Rhythm|Домашній ритм
Steady Hands|Умілі руки
Make It Shine|Нехай сяє
Chore Century|Сотня справ
Home MVP|Зірка дому
Glowing Home|Сяючий дім
House Hero|Героїня дому
In Full Bloom|У розквіті
Golden Glow|Золоте сяйво
Triple Hundred|Три сотні
Bright Side|Світла сторона
Past Halfway|Більше половини
Home Aurora|Домашня аврора
Almost Legendary|Майже легенда
The Big 1,000|Велика тисяча
Active days|Активні дні
Back Again|Знову тут
Showing Up|Присутність
Small Steps|Маленькі кроки
Good Habit|Гарна звичка
Everyday Hero|Героїня буднів
Quiet Momentum|Стабільний рух
Part of the Routine|Частина рутини
Active weeks|Активні тижні
Week by Week|Тиждень за тижнем
Four in the Books|Чотири тижні
Finding Your Pace|Свій темп
Keeping It Going|Так тримати
Home Season|Домашній сезон
Active profile|Активний профіль
Points and level|Бали та рівень
Level|Рівень
pts|балів
points|балів
chore|справа
chores|справ
days|днів
weeks|тижнів
Max level|Максимальний рівень
Levels|Рівні
Level progress|Прогрес рівня
Search chores|Пошук справ
Point-earning chores|Справи за бали
No matching chores.|Не знайдено справ.
Clear search|Очистити пошук
Use template|Скористатися шаблоном
Achievements|Досягнення
Unlocked|Відкрито
Points history|Історія балів
Reset household points|Скинути домашні бали
No points earned yet.|Балів поки немає.
Connection unavailable.|З’єднання недоступне.
Enter your household access key.|Введи ключ доступу до дому.
Wait for synchronization before making changes.|Зачекай на синхронізацію перед внесенням змін.
No new ingredients to add.|Немає нових інгредієнтів для додавання.
Amount (₴)|Сума (₴)
Notes (optional)|Нотатки (необов’язково)
Date|Дата
Time|Час
Paid by|Хто оплатив
No duty assigned|Чергування не призначено
Recipe|Рецепт
No linked recipe|Без прив’язаного рецепта
Save|Зберегти
Surprise me|Здивуй мене
Add this week’s ingredients to shopping|Додати інгредієнти тижня до покупок
Food sections|Розділи їжі
Search recipes|Пошук рецептів
Shopping filter|Фільтр покупок
All|Усі
To buy|Купити
Bought|Куплено
No matches|Нічого не знайдено
Reset filter|Скинути фільтр
Clear all shopping items|Очистити всі покупки
Clear all planned meals|Очистити меню
Spent|Витрачено
Monthly limit|Місячний ліміт
Over budget|Перевищення бюджету
Remaining|Залишок
Contributions|Внески
Connect to your household|Підключення до дому
Change household|Змінити дім
Household access key|Ключ доступу до дому
This device will remember your login. Use only on a trusted device.|Цей пристрій запам’ятає вхід. Використовуй лише на довіреному пристрої.
Connect|Підключитися
Try again|Спробувати ще раз
Back|Назад
Profile|Профіль
Bimi has a new version.|Доступна нова версія Bimi.
Reload|Оновити
Connecting to the server. The free server may need about a minute to wake up.|Під’єднуємося до сервера. Для запуску безкоштовного сервера може знадобитися близько хвилини.
Connecting to your household…|Підключення до твого дому…
Last confirmed data · read only until the server reconnects.|Останні підтверджені дані · лише читання до відновлення з’єднання.
Refresh|Оновити
Saving…|Збереження…
Hi,|Привіт,
to water|до поливу
Quick access|Швидкий доступ
Checklist|Список справ
Duty:|Чергування:
Edit budget limit|Змінити ліміт бюджету
Transactions|Транзакції
Clear expenses|Очистити витрати
All Bimi sections|Усі розділи Bimi
Dark mode|Темна тема
Light mode|Світла тема
Switch profile|Змінити профіль
Forget this device & sign out|Забути пристрій і вийти
Duty schedules|Розклад чергувань
Daily|Щодня
Every 3 days|Кожні 3 дні
Weekly|Щотижня
Saturdays|Щосуботи
Clear calendar|Очистити календар
Mark done:|Виконано:
New task|Нова справа
Edit plant|Редагувати рослину
Edit event|Редагувати подію
New event|Нова подія
Edit chore|Редагувати справу
Edit entry|Редагувати запис
Delete recipe|Видалити рецепт
Edit recipe|Редагувати рецепт
Budget limit|Ліміт бюджету
Monthly limit (₴)|Місячний ліміт (₴)
Clear the shopping list?|Очистити список покупок?
Clear all planned meals?|Очистити всі заплановані страви?
Reset household points?|Скинути домашні бали?
Clear entries?|Очистити записи?
This removes every item, including items hidden by filters.|Будуть видалені всі записи, зокрема приховані фільтрами.
This removes meals from every week. Linked recipes are kept.|Усі заплановані страви буде видалено. Рецепти залишаться.
Both profiles lose their points, levels, and achievements. Chores are kept.|Бали, рівні та досягнення обох профілів буде втрачено. Справи залишаться.
This can’t be undone.|Цю дію неможливо скасувати.
Cancel|Скасувати
Clear all|Очистити все
Reset points|Скинути бали
Clear|Очистити
Language|Мова
Meal type|Тип страви
Choose meal type|Обери тип страви
Breakfast|Сніданок
Lunch|Обід
Dinner|Вечеря
Snack|Перекус / закуска
Uncategorized|Без категорії
What to eat today|Що поїсти сьогодні
More|Ще
More {0} ideas|Інші ідеї: {0}
New idea|Нова ідея
Add to shopping|Додати до покупок
Already in shopping list|Уже в списку покупок
Snack ideas|Ідеї перекусів
Hide snack|Приховати перекус
Your fridge has no current ingredients. These ideas need shopping.|У холодильнику немає актуальних продуктів. Для цих страв потрібно зробити покупки.
Cook with what you have|Що приготувати з наявного
New ideas from your fridge|Нові ідеї з холодильника
From your recipes|З твоїх рецептів
All recipes|Усі рецепти
Open fridge|Відкрити холодильник
Add ingredients to your fridge to get meal ideas.|Додай продукти в холодильник, щоб отримати ідеї страв.
No matching meal ideas yet.|Поки немає відповідних ідей страв.
All ingredients found|Усі інгредієнти в холодильнику
Missing:|Не вистачає:
Matches ingredient names, not quantities. Check freshness before cooking.|Збіги за назвами, а не кількістю. Перевір свіжість перед приготуванням.
I’m at the store|Я в магазині
Telegram notification sent.|Сповіщення надіслано в Telegram.
Could not send the Telegram notification.|Не вдалося надіслати сповіщення в Telegram.
Telegram notifications are not configured.|Сповіщення Telegram не налаштовані.
Could not load the shopping list.|Не вдалося завантажити список покупок.
Could not connect to the household server. Try again.|Не вдалося під’єднатися до сервера. Спробуй ще раз.
Connection timed out or is offline. Try again.|Час очікування вичерпано або немає мережі. Спробуй ще раз.
{0}/{1} ingredients|{0}/{1} інгредієнтів
Sign in as {0}|Увійти як {0}
Profile — {0}|Профіль — {0}
Edit {0}|Редагувати {0}
Water {0}|Полити {0}
Undo watering {0}|Скасувати полив {0}
Next watering: {0}|Наступний полив: {0}
View {0}’s mood|Переглянути настрій: {0}
Add meal for {0}|Додати страву на {0}
Delete: {0}|Видалити: {0}
View recipe: {0}|Переглянути рецепт: {0}
{0} pts to {1}|{0} балів до рівня {1}
Achievements · {0}/{1}|Досягнення · {0}/{1}
Unlocked · {0} {1}|Відкрито · {0} {1}
Details for {0}, {1} points|Деталі: {0}, {1} балів
Log {0} for {1} points|Зарахувати {0} за {1} балів
View all achievements, {0} of {1} unlocked|Усі досягнення: відкрито {0} з {1}
Remove points for {0}|Видалити бали за {0}
Last synced {0}. Updating — read only.|Синхронізовано о {0}. Оновлення — лише читання.
Cumulative spending, {0}: {1}|Сумарні витрати, {0}: {1}
`.trim().split('\n').map(line=>line.split('|')))
export function tr<T extends string | undefined>(text: T): T extends undefined ? undefined : string {
  return (language === 'uk' && text ? (Object.hasOwn(dictionary, text) ? dictionary[text] : text) : text) as T extends undefined ? undefined : string
}
export function tf(key: string, ...values: (string | number)[]) {
  return tr(key).replace(/\{(\d+)\}/g,(_,index)=>String(values[Number(index)]??''))
}
