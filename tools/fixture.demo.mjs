// A made-up family for testing and screenshots. No real names, accounts or money: safe to commit.
// Dates are relative to "now", so the demo always looks current. Used by check.mjs when fixture.local.json is absent.
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;

// shelf: the server keeps dates for food, chores and savings jars (since version bc). Without it the answers are those of the older server.
export function demoFixture(lang = 'en', now = Date.now(), { shelf = typeof process !== 'undefined' && process.env.SHELF === '1' } = {}) {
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
  const rem = (id, text, r, ts, alerts, more) => ({ id, text: L(text, r), originalText: L(text, r), ts, when: '', soon: soon(ts), by: 'Anna', alerts, leads: [0], repeat: '', repeatCode: 'none', ...more });
  const reminders = [
    rem(11, 'Dentist for Lena', 'Стоматолог для Лены', now + 3 * HOUR, [L('1 hour before', 'за 1 час')]),
    rem(12, 'Take out the recycling', 'Вынести мусор', now + 5 * HOUR, [L('At the time', 'В момент события')], { repeat: L('every week', 'каждую неделю'), repeatCode: 'weekly', by: 'Mark' }),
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
    festive: { on: true, wx: true, from: '12-15', to: '01-14', city: { name: 'Tbilisi', lat: 41.69, lon: 44.83 } }, tgPrefs: { list: true, debts: true, reminders: true, expenses: false, alerts: true, daily: true, asks: true, silent: false, silentUntil: 0, asksUntil: 0 }, voiceIds: [], account: { name: 'Anna', via: 'google' } };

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
  if (shelf) { // one food with a date from its packet, one that is at the end of what is usual, one with time left
    const put = (id, e, n, r, q, w, days, more) => stock.push({ id, e, n: L(n, r), q, w, ts: now - days * DAY, u: '', s: 0, ...more }); stock.forEach(x => { x.u = ''; x.s = 0; });
    Object.assign(stock[2], { u: ymd(now + 4 * DAY), s: 1 }); put('s6', '🥣', 'Sour cream', 'Сметана', '400 g', 'fridge', 2, { u: ymd(now + DAY), s: 1 }); put('s7', '🍅', 'Tomatoes', 'Помидоры', '5', 'fridge', 9, { u: ymd(now) }); put('s8', '🍞', 'Bread', 'Хлеб', '', 'pantry', 5, { u: ymd(now - DAY) });
    const wd = (d0.getDay() + 6) % 7, from = ymd(now - (wd + 7) * DAY), done = (who, ...ago) => ago.map(n => [now - n * DAY, who, 0, ymd(now - n * DAY)]), /* what they have ticked off on the days before */ rec = (id, v, log = []) => ({ id, v, by: 'Anna', ts: now - 9 * DAY, n: log.length, sum: log.reduce((a, e) => a + (+e[2] || 0), 0), log }), all = [1, 2, 3, 4, 5, 6, 7];
    state.shelf = { chores: [rec('c1', { n: L('Trash', 'Мусор'), e: '🗑', who: ['Anna', 'Mark'], days: all, each: 1, o: wd % 2, from, b: 1 }, [...done('Mark', 5, 3), ...done('Anna', 6, 4, 2, 1)].sort((a, b) => a[0] - b[0])), rec('c2', { n: L('Dishes', 'Посуда'), e: '🍽', who: ['Lena', 'Mark', 'Anna'], days: all, from }),
      rec('c3', { n: L('Water the plants', 'Полить цветы'), e: '🪴', who: ['Lena'], days: [3, 6], from }, [1, 2, 3, 4, 5, 6].filter(n => [2, 5].includes((wd - n + 14) % 7)).reverse().flatMap(n => done('Lena', n))), rec('c4', { n: L('Clean the bathroom', 'Убрать ванную'), e: '🛁', who: [], days: [], from })],
      jar: [rec('j1', { n: L('Summer trip', 'Отпуск летом'), e: '🏖', goal: 1000, cur: 'GEL' }, [[now - 20 * DAY, 'Anna', 200, 'k1'], [now - 12 * DAY, 'Mark', 150, 'k2'], [now - 2 * DAY, 'Anna', -30, 'k3']])] };
  }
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

  const person = (id, name, x = {}) => ({ id, name, type: 'telegram', status: 'active', seen: now - 5 * 60000, perm: { role: 'adult' }, manage: true, ...x });
  const accs = [person('u1', 'Anna', { me: true, admin: true, manage: false }), person('u2', 'Mark', { linked: true, email: 'mark@example.com', seen: now - 2 * HOUR }), person('u3', 'Lena', { perm: { role: 'kid' }, seen: now - 26 * HOUR }), person('u4', 'Nino', { type: 'google', email: 'nino@example.com', status: 'paused' }), person('u5', 'Omar', { status: 'invited' })];

  // The made-up server remembers what the app tells it, so the next answer shows it, as the real one does.
  const find = (list, id) => list.find(x => String(x.id) === String(id)) || {}, drop = (list, id) => { const i = list.findIndex(x => String(x.id) === String(id)); if (i >= 0) list.splice(i, 1); }, T = money.totals.GEL; let next = 900;
  const fin = {
    bill_paid: d => { const b = find(money.bills, d.id); if (!b.paid) { b.paid = true; T.billsPaid += b.amount; T.cashSpent += b.amount; T.spent += b.amount; } },
    bill_unpaid: d => { const b = find(money.bills, d.id); if (b.paid) { b.paid = false; T.billsPaid -= b.amount; T.cashSpent -= b.amount; T.spent -= b.amount; } },
    bill_del: d => drop(money.bills, d.id), income_del: d => drop(money.income, d.id),
    income_got: d => { const i = find(money.income, d.id), rest = i.amount - i.got; i.got = i.amount; i.receivedAt = now; T.received += rest; T.expectedRemaining -= rest; } };
  const change = {
    tick: b => Object.assign(find(items, b.id), { done: true, doneAt: now, doneBy: 'Anna' }), untick: b => Object.assign(find(items, b.id), { done: false }), del_item: b => drop(items, b.id), clear_bought: () => { state.items = state.items.filter(i => !i.done); },
    list_manual_add: b => b.names.forEach(n => items.push({ id: next++, e: '🛒', n, g: b.list, by: 'Anna', done: false })), item_edit: b => { find(items, b.id).n = b.name; }, low_add: b => { const x = state.shop.low.find(l => l.k === b.k); state.shop.low = state.shop.low.filter(l => l !== x); if (x) items.push({ id: next++, e: '🛒', n: x.n, g: 'groceries', by: 'Anna', done: false }); }, low_snooze: b => { state.shop.low = state.shop.low.filter(l => l.k !== b.k); }, low_auto: b => { state.autoLow = b.on; },
    cancel_reminder: b => { state.reminders = state.reminders.filter(x => x.id !== b.id); }, reminder_edit: b => { Object.assign(find(state.reminders, b.id), { text: b.text, originalText: b.text, ts: b.ts, repeatCode: b.repeat, leads: b.leads }); state.reminders.sort((a, z) => a.ts - z.ts); }, place_rem_done: b => { state.placeReminders = state.placeReminders.filter(x => !b.ids.includes(x.id)); },
    pend_ok: b => { state.pending.forMe = state.pending.forMe.filter(x => x.id !== b.id); }, pend_no: b => { state.pending.forMe = state.pending.forMe.filter(x => x.id !== b.id); },
    note_add: b => { state.notes.push({ id: 'n' + next++, by: 'Anna', to: b.to || '', text: b.text, ts: now }); return { notes: state.notes }; }, note_del: b => { drop(state.notes, b.id); return { notes: state.notes }; },
    date_del: b => drop(state.dates, b.id), forget: b => { state.debts = state.debts.filter(d => d.key !== b.key); }, person_del: b => { state.debts = state.debts.filter(d => d.key !== b.key); },
    meal_plan: b => { if (b.op === 'pin') meals.plan[b.day] = b.id; if (b.op === 'unpin') meals.plan[b.day] = null; return { meals: { ...meals, scope: b.scope || 'family' } }; }, stock_del: b => { drop(meals.stock, b.id); return { stock: meals.stock.slice() }; }, stock_commit: b => { for (const i of b.items) { drop(meals.stock, meals.stock.find(x => x.n === i.name)?.id); meals.stock.push({ id: 'st' + Math.random().toString(36).slice(2), n: i.name, e: i.emoji, q: i.qty || '', w: i.where, ts: Date.now(), ...(shelf ? { u: i.until || '', s: i.until && !i.guess ? 1 : 0 } : {}) }); } return { found: b.items.length, stock: meals.stock.slice() }; },
    ...(shelf && { stock_until: b => { Object.assign(find(meals.stock, b.id), { u: b.until || '', s: b.until ? 1 : 0 }); return { stock: meals.stock.map(x => ({ ...x })) }; },
      shelf_set: b => { const S = state.shelf[b.shelf] = state.shelf[b.shelf] || [], x = S.find(q => q.id === b.id); if (b.v === null) drop(S, b.id); else if (x) x.v = b.v; else S.push({ id: b.id, v: b.v, by: 'Anna', ts: now, n: 0, sum: 0, log: [] }); return { shelf: JSON.parse(JSON.stringify(state.shelf)) }; },
      shelf_log: b => { const x = find(state.shelf[b.shelf], b.id), num = b.shelf === 'jar'; if (x.log && !x.log.some(e => e[3] === b.k || !num && e[2] === b.x)) { x.log.push([now, 'Anna', num ? +b.x : String(b.x), b.k]); x.n++; if (num) x.sum = Math.round((x.sum + +b.x) * 100) / 100; } return { shelf: JSON.parse(JSON.stringify(state.shelf)) }; },
      shelf_unlog: b => { const x = find(state.shelf[b.shelf], b.id), i = (x.log || []).findIndex(e => e[3] === b.k); if (i >= 0) { const e = x.log.splice(i, 1)[0]; x.n--; if (b.shelf === 'jar') x.sum = Math.round((x.sum - e[2]) * 100) / 100; } return { shelf: JSON.parse(JSON.stringify(state.shelf)) }; } }), diet_save: b => { meals.myNotes = b.notes; return { meals: { ...meals, scope: 'family' } }; },
    diet_mode_save: b => { Object.assign(diet, { on: b.data?.on ?? diet.on, profile: { ...diet.profile, ...b.data } }); return { diet }; }, fin: b => fin[b.op]?.(b.data) };

  const copy = (ts, kind, k = 0) => ({ id: 'c' + ts + kind, ts, kind, homes: { demo: { t: state.household.title, n: [items.filter(i => !i.done).length + k, state.reminders.length, state.dates.length, 84 - k * 3] }, gp: { t: L('Grandparents', 'Бабушка и дедушка'), n: [3, 1, 2, 0] } } }), night = n => { const d = new Date(now - n * DAY); d.setHours(3, 2, 0, 0); return d.getTime(); }, copies = [0, 1, 2, 3, 4, 5, 6].map(n => copy(night(n), 'day', n)).filter(x => x.ts < now); // the copies of the last nights
  // One answer per server action. Unknown actions answer { ok, state } like the real server does after a change.
  return body0 => {
    const { action } = body0, ok = x => ({ ok: true, ...x }); if (change[action]) return ok({ state, ...change[action](body0) });
    switch (action) {
      case 'state': return ok({ state, tag: 'demo' });
      case 'meals_get': return ok({ meals: { ...meals, scope: body0.scope || 'family' } });
      case 'food_get': return ok({ food: foodData });
      case 'body_get': return ok({ body });
      case 'diet_get': return ok({ diet });
      case 'person': return ok({ person: persons[body0.key] || persons.nina });
      case 'receipt_get': return ok({ receipt: receipt(body0.id) });
      case 'expenses': if (body0.cat === '*') { const of = t => { const d = new Date(t + 4 * HOUR); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }; /* the whole month at once: two weeks and a bit */
        return ok({ expenses: { cat: '*', ym: body0.month || ym, e: '📦', name: 'Other', list: recent.concat(exp(106, '🥖', 'Bakery', 'Пекарня', 18.3, 5, 'Mark'), exp(107, '🛒', 'Corner shop', 'Магазин у дома', 41.6, 6, 'Anna'), exp(108, '👟', 'Shoes for Lena', 'Ботинки для Лены', 189, 8, 'Anna'), exp(109, '🛒', 'Carrefour', 'Carrefour', 122.4, 9, 'Mark'), exp(110, '🎬', 'Cinema', 'Кино', 48, 11, 'Anna'), exp(111, '🛒', 'Market', 'Рынок', 66.5, 12, 'Anna'), exp(112, '🚗', 'Fuel', 'Бензин', 95, 16, 'Mark')).filter(r => of(r.ts) === (body0.month || ym)) } }); }
      return body0.cat ? ok({ expenses: { cat: body0.cat, ym: body0.month || ym, ...cats.find(c => c.key === body0.cat), list: recent } })
        : ok({ spending: { ...spending, ym: body0.month || ym, budgets: [] } });
      case 'bank_review': return ok({ rows: [{ id: 501, note: 'Wolt', ts: now - 4 * HOUR, amount: 38.5, cur: 'GEL', cat: 'cafe' }], cats: cats.map(c => ({ k: c.key, e: c.e, n: c.name })) });
      case 'subs': return ok({ subs: [{ name: 'Spotify', amount: 14, cur: 'GEL', next: now + 9 * DAY, times: 6 }, { name: 'iCloud', amount: 8, cur: 'GEL', next: now + 15 * DAY, times: 11 }] });
      case 'grocery_prices': return ok({ offer: { price: [4.6, 2.9, 5.4, 18.5, 9.2][body0.id - 1] || 5, store: ['carrefour', 'nikora', 'spar'][body0.id % 3], name: L('Matched product', 'Похожий товар'), url: 'https://myprices.ge/' } });
      case 'best_store': return ok({ known: 4, count: 5, stores: [{ label: 'Carrefour', n: 4, total: 34.2, missing: [] }, { label: 'Nikora', n: 3, total: 29.8, missing: [L('Sulguni', 'Сулугуни')] }] });
      case 'repeat_buys_get': return ok({ items: [], rows: [] });
      case 'voice_history': return ok({ history: [{ id: 91, ts: now - 3 * HOUR, text: L('Buy milk and rye bread, and remind me at six to call Mom', 'Купи молоко и ржаной хлеб и напомни в шесть позвонить маме') }] });
      case 'health_report': return ok({ name: 'Anna', body: { birth: '1990-05-14', height: 168 }, diet: { bp: true, sugar: false, chol: true, bpMeds: true }, week: { kgNow: 68.4, kgChange: -0.6, bpCount: 5, bpSys: 124, bpDia: 81, measured: 6, saltOk: 4, planned: 14, meals: 11 }, bp: [{ ts: now - 6 * DAY, sys: 131, dia: 85, pulse: 74, level: 'high1' }, { ts: now - DAY, sys: 124, dia: 80, pulse: 70, level: 'elevated' }], weight: [{ ts: now - 20 * DAY, kg: 69.4 }, { ts: now - 6 * DAY, kg: 69 }, { ts: now - DAY, kg: 68.4 }] });
      case 'name_alias_get': return ok({ nameAliases: { names: ['Anna', 'Mark', 'Lena'], aliases: { [L('Mom', 'Мама')]: 'Anna' } } });
      case 'accounts': case 'sign_out_all': return ok({ ...(action === 'sign_out_all' && !body0.id ? { token: 'made-up-new-sign-in' } : {}), accounts: { ...(shelf && { can: { signOut: 1, backup: 1 } }), me: { name: 'Anna', type: 'telegram', linked: false }, provider: 'telegram', admin: true, hasGoogle: true, signups: 'invite', home: { ...state.household, id: 'demo', kind: 'group', members: accs.slice(0, 3) },
        households: [{ id: 'demo', title: state.household.title, kind: 'group', items: 7, members: accs.slice(0, 3) }, { id: 'gp', title: L('Grandparents', 'Бабушка и дедушка'), kind: 'group', items: 3, members: accs.slice(3, 4) }], personal: accs.slice(4) } });
      case 'admin_overview': return ok({ admin: { users: accs, signups: 'invite', adminEmail: '', adminTelegram: true, google: true, usage: [18, 24, 9, 31, 27, 12, 20].map((n, i) => ({ day: ymd(now - (6 - i) * DAY), n })), hook: { pending: 0, error: '', errorAt: 0 } } });
      case 'admin_backup_now': copies.unshift(copy(now, 'day')); return ok({ admin: { backups: copies, last: now, error: '', url: 'https://docs.google.com/spreadsheets/d/made-up' } });
      case 'admin_backup_back': copies.unshift(copy(now, 'before')); return ok({ admin: { backups: copies, last: copies[1]?.ts, error: '', url: 'https://docs.google.com/spreadsheets/d/made-up', back: { entries: 9, rows: 2 } } });
      case 'admin_backups': return ok({ admin: { backups: copies, last: copies[0].ts, error: '', url: 'https://docs.google.com/spreadsheets/d/made-up' } });
      case 'grocery_history_deals': return ok({ receipts: 6, checked: 14, totalItems: 22, failures: 0, deals: [{ name: L('Olive oil 1 l', 'Оливковое масло 1 л'), store: 'Nikora', bought: L('Olive oil', 'Оливковое масло'), price: 24.9, oldPrice: 31.5, url: 'https://myprices.ge/', pack: { size: 1, unit: L('l', 'л'), pricePerUnit: 24.9 } }], matches: [{ name: L('Rice 1 kg', 'Рис 1 кг'), store: 'Carrefour', bought: L('Rice', 'Рис'), price: 5.4, oldPrice: 5.2, url: 'https://myprices.ge/' }], similar: [] });
      default: return ok({ state });
    }
  };
}
