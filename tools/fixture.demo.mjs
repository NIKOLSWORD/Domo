// A made-up family for testing and screenshots. No real names, accounts or money: safe to commit.
// Dates are relative to "now", so the demo always looks current. Used by check.mjs when fixture.local.json is absent.
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;

export function demoFixture(lang = 'en', now = Date.now()) {
  const ru = lang === 'ru', L = (en, r) => (ru ? r : en), d0 = new Date(now);
  const ymd = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const at = (days, h, m = 0) => { const d = new Date(now + days * DAY); d.setHours(h, m, 0, 0); return d.getTime(); };
  const ym = ymd(now).slice(0, 7), monthName = d0.toLocaleDateString(ru ? 'ru-RU' : 'en-GB', { month: 'long' });
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(d0.getFullYear(), d0.getMonth() - i, 15); return ymd(d.getTime()).slice(0, 7); });
  const soon = ms => { const h = Math.round((ms - now) / HOUR); return h < 24 ? L('in ' + Math.max(1, h) + ' h', 'через ' + Math.max(1, h) + ' ч') : L('in ' + Math.round(h / 24) + ' d', 'через ' + Math.round(h / 24) + ' дн.'); };

  const item = (id, e, n, r, g, by, more) => ({ id, e, n: L(n, r), g, by, done: false, ...more });
  const items = [
    item(1, '🥛', 'Milk 2 l', 'Молоко 2 л', 'groceries', 'Anna'),
    item(2, '🍞', 'Rye bread', 'Ржаной хлеб', 'groceries', 'Mark', { cl: 'Mark' }),
    item(3, '🍅', 'Tomatoes 1 kg', 'Помидоры 1 кг', 'groceries', 'Anna'),
    item(4, '🧀', 'Sulguni cheese', 'Сыр сулугуни', 'groceries', 'Anna'),
    item(5, '🥚', 'Eggs × 10', 'Яйца × 10', 'groceries', 'Lena'),
    item(6, '🧴', 'Dish soap', 'Средство для посуды', 'home', 'Mark'),
    item(7, '💊', 'Vitamin D', 'Витамин D', 'pharmacy', 'Anna'),
    item(8, '🍌', 'Bananas', 'Бананы', 'groceries', 'Anna', { done: true, doneAt: now - HOUR, doneBy: 'Mark' }),
    item(9, '☕', 'Coffee beans', 'Кофе в зёрнах', 'groceries', 'Mark', { done: true, doneAt: now - 2 * HOUR, doneBy: 'Mark' }),
  ];
  const rem = (id, text, r, ts, alerts, more) => ({ id, text: L(text, r), ts, when: '', soon: soon(ts), by: 'Anna', alerts, repeat: '', ...more });
  const reminders = [
    rem(11, 'Dentist for Lena', 'Стоматолог для Лены', now + 3 * HOUR, [L('1 hour before', 'за 1 час')]),
    rem(12, 'Take out the recycling', 'Вынести мусор', now + 5 * HOUR, [L('At the time', 'В момент события')], { repeat: L('every week', 'каждую неделю'), by: 'Mark' }),
    rem(13, 'Riding lesson', 'Урок верховой езды', at(2, 14), [L('1 day before', 'за 1 день'), L('2 hours before', 'за 2 часа')]),
    rem(14, 'Renew the car insurance before it runs out', 'Продлить страховку на машину, пока не закончилась', at(6, 10), [L('2 days before', 'за 2 дня')], { by: 'Mark' }),
  ].sort((a, b) => a.ts - b.ts);

  const cat = (key, e, n, r, amount) => ({ key, e, name: L(n, r), amount, cur: 'GEL' });
  const cats = [cat('food', '🛒', 'Groceries', 'Продукты', 842.4), cat('home', '🏠', 'Home', 'Дом', 310), cat('car', '🚗', 'Transport', 'Транспорт', 186.5), cat('cafe', '☕', 'Eating out', 'Кафе', 148.2), cat('health', '💊', 'Health', 'Здоровье', 64)];
  const total = cats.reduce((a, c) => a + c.amount, 0);
  const exp = (id, e, note, r, amount, days, who) => ({ id, e, note: L(note, r), amount, cur: 'GEL', ts: now - days * DAY - HOUR, who, isReceipt: id % 2 === 1, hasTotal: true });
  const recent = [exp(101, '🛒', 'Carrefour', 'Carrefour', 86.4, 0, 'Anna'), exp(102, '☕', 'Coffee with Nina', 'Кофе с Ниной', 14.5, 1, 'Anna'), exp(103, '🚗', 'Fuel', 'Бензин', 90, 2, 'Mark'), exp(104, '💊', 'Pharmacy', 'Аптека', 32, 3, 'Mark'), exp(105, '🛒', 'Farmers’ market', 'Рынок', 57.2, 4, 'Anna')];
  const spending = { ym, month: monthName, months, totals: [{ amount: total, cur: 'GEL' }], cats, recent, unexpected: {},
    allCats: cats.concat(cat('fun', '🎉', 'Fun', 'Развлечения', 0), cat('kids', '🧸', 'Kids', 'Дети', 0)),
    budgets: [{ ...cat('food', '🛒', 'Groceries', 'Продукты', 1000), spent: 842.4 }, { ...cat('cafe', '☕', 'Eating out', 'Кафе', 140), spent: 148.2 }] };

  const day = days => { const d = new Date(now + days * DAY); return d.getDate(); };
  const bill = (id, emoji, name, r, amount, inDays, more) => ({ id, emoji, name: L(name, r), amount, cur: 'GEL', day: day(inDays), inDays, months: 0, paid: false, lastPaid: now - 28 * DAY, kind: 'bill', ...more });
  const money = { month: monthName, monthKey: ym, wallets: [{ name: 'Anna', mine: true, amounts: { GEL: { cents: 184000, at: now - DAY } } }], unexpected: {},
    totals: { GEL: { received: 4200, expected: 4800, expectedRemaining: 600, spent: total, cashSpent: total + 150, repayments: 150, friendCardSpent: 0, bills: 940, billsPaid: 640, otherIncome: 200 } },
    income: [{ id: 21, person: 'Anna', name: L('Salary', 'Зарплата'), amount: 2600, cur: 'GEL', days: [5], got: 2600, receivedAt: now - 10 * DAY, next: 5 },
      { id: 22, person: 'Mark', name: L('Salary', 'Зарплата'), amount: 2200, cur: 'GEL', days: [10, 25], got: 1600, receivedAt: now - 9 * DAY, next: 25 }],
    incomeLog: [{ id: 'x1', kind: 'gift', person: 'Anna', source: L('Grandma', 'Бабушка'), ts: now - 6 * DAY, amount: 200, cur: 'GEL' }, { id: 'x2', incomeId: 21, person: 'Anna', ts: now - 10 * DAY, amount: 2600, cur: 'GEL' }],
    bills: [bill(31, '💡', 'Electricity', 'Электричество', 64, -2, { kind: 'utility' }), bill(32, '🌐', 'Internet', 'Интернет', 50, 2), bill(33, '🏦', 'Car loan', 'Кредит на машину', 186, 7, { months: 14, kind: 'loan' }), bill(34, '🏠', 'Rent', 'Аренда', 640, 12, { paid: true, kind: 'rent' })] };

  const debt = (key, person, amount) => ({ key, person, amount, cur: 'GEL' });
  const debts = [debt('nina', L('Nina', 'Нина'), -120), debt('omar', L('Omar', 'Омар'), -45.5), debt('sofia', L('Sofia', 'София'), 80)];
  const state = { me: 'Anna', needsSetup: false, deviceAccountKey: 'demo', household: { id: 'demo', title: L('The Demo family', 'Семья Демо'), kind: 'household', members: ['Anna', 'Mark', 'Lena'] },
    lists: [{ key: 'groceries', e: '🥦', name: L('Groceries', 'Продукты') }, { key: 'pharmacy', e: '💊', name: L('Pharmacy', 'Аптека') }, { key: 'home', e: '🧹', name: L('Household', 'Для дома') }],
    items, reminders, debts, money, spending, admin: false, autoLow: false, hasGoogle: true,
    placeReminders: [{ id: 41, text: L('Pick up the parcel', 'Забрать посылку'), place: 'Work' }],
    dates: [{ id: 'd1', e: '🎂', name: 'Lena', kind: 'birthday', d: new Date(now + 5 * DAY).getDate(), m: new Date(now + 5 * DAY).getMonth() + 1, y: 2015, turns: 11, inDays: 5, scope: 'family' },
      { id: 'd2', e: '💍', name: L('Anna & Mark', 'Анна и Марк'), kind: 'anniversary', d: new Date(now + 40 * DAY).getDate(), m: new Date(now + 40 * DAY).getMonth() + 1, y: 2012, turns: 14, inDays: 40, scope: 'family' }],
    notes: [{ id: 'n1', by: 'Mark', to: 'Anna', text: L('Back at 7, dinner is on me ❤️', 'Буду в 7, ужин на мне ❤️'), ts: now - 2 * HOUR }], progress: [],
    perm: { role: 'adult', voice: true, lv: { list: 'full', money: 'full', reminders: 'full', spent: 'full', meals: 'full', diary: 'full', notes: 'full' } },
    badges: { Anna: { badge: 'mom', role: 'adult' }, Mark: { badge: 'dad', role: 'adult' }, Lena: { badge: 'daughter', role: 'kid' } },
    pending: { forMe: [{ id: 'p1', who: 'Lena', text: L('Add “strawberry yogurt” to the list', 'Добавить «клубничный йогурт» в список'), ts: now - HOUR }], mine: [] },
    shop: { low: [{ k: 'butter', n: L('Butter', 'Масло'), every: 12, ago: 11 }, { k: 'rice', n: L('Rice', 'Рис'), every: 30, ago: 31 }], tips: {},
      deals: [{ n: L('Olive oil 1 l', 'Оливковое масло 1 л'), best: { s: 'Nikora', p: 24.9 }, worst: { s: 'Spar', p: 31.5 }, cur: 'GEL', save: 21 }] },
    festive: { on: true, wx: true, from: '12-15', to: '01-14', city: { name: 'Tbilisi', lat: 41.69, lon: 44.83 } }, tgPrefs: null, voiceIds: [], account: { name: 'Anna', via: 'google' } };

  const ing = (emoji, name, r, qty, have) => ({ emoji, name: L(name, r), qty, have });
  const meal = (id, emoji, title, r, minutes, tags, ingredients) => ({ id, emoji, title: L(title, r), minutes, servings: 3, tags, ingredients, why: L('Uses what you already have', 'Из того, что уже есть дома'), steps: [L('Prepare the ingredients.', 'Подготовьте продукты.'), L('Cook gently for 20 minutes.', 'Готовьте на слабом огне 20 минут.'), L('Serve with herbs.', 'Подавайте с зеленью.')] });
  const quick = L('quick', 'быстро'), veg = L('vegetarian', 'без мяса');
  const list = [
    meal('m1', '🍲', 'Bean stew with herbs', 'Лобио с зеленью', 35, [veg], [ing('🫘', 'Red beans', 'Красная фасоль', '300 g', true), ing('🧅', 'Onion', 'Лук', '1', true), ing('🌿', 'Coriander', 'Кинза', '1', false)]),
    meal('m2', '🍝', 'Tomato pasta', 'Паста с томатами', 20, [quick, veg], [ing('🍝', 'Pasta', 'Паста', '250 g', true), ing('🍅', 'Tomatoes', 'Помидоры', '4', true)]),
    meal('m3', '🐟', 'Baked trout', 'Запечённая форель', 40, [L('light', 'лёгкое')], [ing('🐟', 'Trout', 'Форель', '2', false), ing('🍋', 'Lemon', 'Лимон', '1', false), ing('🥔', 'Potatoes', 'Картофель', '500 g', true)]),
    meal('m4', '🥗', 'Buckwheat and beet salad', 'Салат с гречкой и свёклой', 25, [veg, quick], [ing('🌾', 'Buckwheat', 'Гречка', '200 g', true), ing('🥬', 'Beetroot', 'Свёкла', '2', false)]),
    meal('m5', '🍗', 'Chicken with walnuts', 'Курица с орехами', 50, [L('Sunday', 'воскресенье')], [ing('🍗', 'Chicken', 'Курица', '1 kg', false), ing('🌰', 'Walnuts', 'Грецкие орехи', '200 g', true)]),
    meal('m6', '🍳', 'Omelette with cheese', 'Омлет с сыром', 12, [quick], [ing('🥚', 'Eggs', 'Яйца', '4', true), ing('🧀', 'Cheese', 'Сыр', '80 g', true)])];
  const plan = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [ymd(now + i * DAY), [ 'm2', '', 'm1', '', '', 'm5', '' ][i]]));
  const stock = [['🧈', 'Butter', 'Масло', '200 g', 'fridge'], ['🥕', 'Carrots', 'Морковь', '6', 'fridge'], ['🥛', 'Kefir', 'Кефир', '1 l', 'fridge'], ['🍝', 'Pasta', 'Паста', '500 g', 'pantry'], ['🍚', 'Rice', 'Рис', '1 kg', 'pantry'], ['🥟', 'Khinkali', 'Хинкали', '20', 'freezer']]
    .map(([e, n, r, q, w], i) => ({ id: 's' + i, e, n: L(n, r), q, w, ts: now - DAY }));
  const meals = { scope: 'family', list, plan, favorites: ['m1', 'm6'], savedMeals: list.slice(), stock, myNotes: L('No pork, more fish', 'Без свинины, больше рыбы'), family: [{ name: 'Anna', me: true, notes: '' }, { name: 'Mark', notes: L('Loves spicy food', 'Любит острое') }, { name: 'Lena', notes: '' }] };

  const per = (kcal, protein, carbs, fat, fiber) => ({ kcal, protein, carbs, fat, fiber });
  const food = (id, emoji, title, r, mealName, h, eaters, p) => ({ id, emoji, title: L(title, r), meal: mealName, ts: at(0, h), eaters, per: p, foods: [{ name: L(title, r), qty: '1', kcal: p.kcal }], by: 'Anna' });
  const entries = [food('f1', '🥣', 'Oatmeal with berries', 'Овсянка с ягодами', 'breakfast', 8, ['Anna', 'Lena'], per(340, 12, 58, 7, 8)), food('f2', '🍲', 'Chicken soup and bread', 'Куриный суп с хлебом', 'lunch', 13, ['Anna', 'Mark'], per(520, 34, 48, 18, 6))];
  const people = { Anna: per(860, 46, 106, 25, 14), Mark: per(520, 34, 48, 18, 6), Lena: per(340, 12, 58, 7, 8) };
  const foodData = { family: ['Anna', 'Mark', 'Lena'], days: Array.from({ length: 7 }, (_, i) => ({ day: ymd(now - i * DAY), entries: i % 3 === 2 ? [] : entries.map(e => ({ ...e, id: e.id + '-' + i, ts: e.ts - i * DAY })), people: i % 3 === 2 ? {} : people })) };
  const body = { current: 68.4, start: 72, goal: 65, bmi: 24.2, height: 168, birth: 1988, sex: 'female', activity: 'light', log: [72, 71.4, 70.9, 70.1, 69.6, 69, 68.4].map((kg, i) => ({ ts: now - (42 - i * 7) * DAY, kg })),
    forecast: { daysLogged: 6, intake: 1720, burn: 2010, perWeek: -.3, at: [['w1', 68.1], ['w2', 67.8], ['m1', 67.1], ['m3', 65], ['m6', 63.2]].map(([k, kg]) => ({ k, kg })) } };

  const slot = (slotName, time, emoji, title, r, kcal, minutes) => ({ slot: slotName, time, emoji, title: L(title, r), tagline: L('Light and filling', 'Легко и сытно'), minutes, kcal, portion: L('1 bowl', '1 тарелка') });
  const targets = { kcal: 1700, sodium: 1500, sugar: 25, perWeek: -.4, milestone: 66, goal: 65, weeks: 9, slots: [{ slot: 'breakfast', time: '08:30' }, { slot: 'lunch', time: '13:30' }, { slot: 'dinner', time: '19:00' }] };
  const diet = { on: false, day: ymd(now), targets, profile: { bp: true, sugar: false, chol: false, bpRemind: false }, eaten: { kcal: 860, sodium: 780, sugar: 14, measured: 2 },
    today: { done: ['breakfast'], tip: L('Season with lemon and herbs instead of salt.', 'Вместо соли — лимон и травы.'), meals: [slot('breakfast', '08:30', '🥣', 'Oatmeal with berries', 'Овсянка с ягодами', 340, 10), slot('lunch', '13:30', '🥗', 'Buckwheat bowl', 'Гречка с овощами', 520, 25), slot('dinner', '19:00', '🐟', 'Baked trout and greens', 'Форель с зеленью', 480, 35)] },
    bp: [{ ts: now - 3 * HOUR, sys: 124, dia: 79, pulse: 68, level: 'elevated' }, { ts: now - DAY, sys: 121, dia: 78, pulse: 70, level: 'elevated' }], week: null };

  const persons = Object.fromEntries(debts.map(d => [d.key, { key: d.key, name: d.person, amount: d.amount, cur: d.cur, history: [{ ts: now - 3 * DAY, amount: Math.abs(d.amount), cur: 'GEL', dir: d.amount < 0 ? 'we_owe' : 'owed', note: L('Theatre tickets', 'Билеты в театр'), who: 'Anna' }] }]));
  const receipt = id => { const r = recent.find(x => x.id === id) || recent[0]; return { ...r, store: r.note, paidBy: [], ticked: [L('Bananas', 'Бананы')], hasPhoto: false, manual: !r.isReceipt, items: [{ name: L('Bananas', 'Бананы'), qty: '1', price: 6.4 }, { name: L('Coffee beans', 'Кофе в зёрнах'), qty: '1', price: 42 }, { name: L('Cheese', 'Сыр'), qty: '2', price: 38 }] }; };

  // One answer per server action. Unknown actions answer { ok, state } like the real server does after a change.
  return body0 => {
    const { action } = body0, ok = x => ({ ok: true, ...x });
    switch (action) {
      case 'state': return ok({ state, tag: 'demo' });
      case 'meals_get': case 'meal_plan': return ok({ meals: { ...meals, scope: body0.scope || 'family' } });
      case 'food_get': return ok({ food: foodData });
      case 'body_get': return ok({ body });
      case 'diet_get': return ok({ diet });
      case 'diet_mode_save': return ok({ diet: { ...diet, on: body0.data?.on ?? diet.on, profile: { ...diet.profile, ...body0.data } } });
      case 'person': return ok({ person: persons[body0.key] || persons.nina });
      case 'receipt_get': return ok({ receipt: receipt(body0.id) });
      case 'expenses': return body0.cat ? ok({ expenses: { cat: body0.cat, ym: body0.month || ym, ...cats.find(c => c.key === body0.cat), list: recent } })
        : ok({ spending: { ...spending, ym: body0.month || ym, budgets: [] } });
      case 'bank_review': return ok({ rows: [{ id: 501, note: 'Wolt', ts: now - 4 * HOUR, amount: 38.5, cur: 'GEL', cat: 'cafe' }], cats: cats.map(c => ({ k: c.key, e: c.e, n: c.name })) });
      case 'subs': return ok({ subs: [{ name: 'Spotify', amount: 14, cur: 'GEL', next: now + 9 * DAY, times: 6 }, { name: 'iCloud', amount: 8, cur: 'GEL', next: now + 15 * DAY, times: 11 }] });
      case 'grocery_prices': return ok({ offer: { price: [4.6, 2.9, 5.4, 18.5, 9.2][body0.id - 1] || 5, store: ['carrefour', 'nikora', 'spar'][body0.id % 3], name: L('Matched product', 'Похожий товар'), url: 'https://myprices.ge/' } });
      case 'best_store': return ok({ known: 4, count: 5, stores: [{ label: 'Carrefour', n: 4, total: 34.2, missing: [] }, { label: 'Nikora', n: 3, total: 29.8, missing: [L('Sulguni', 'Сулугуни')] }] });
      case 'repeat_buys_get': return ok({ items: [], rows: [] });
      case 'voice_history': return ok({ list: [], history: [] });
      case 'name_alias_get': return ok({ aliases: [], rows: [] });
      default: return ok({ state });
    }
  };
}
