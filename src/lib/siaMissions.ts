// "Sun’iy intellekt asoslari" story: the student joins the company’s AI team. A perceptron, pooling, a regression
// line, k-NN and fuzzy sets run the company’s smart systems. The right answers come from siaLab.ts.
import { parseFrac } from './algebraLab';
import { Step } from './algebraMissions';
import { avgPool, dist2, fuzzyComplement, fuzzyIntersection, fuzzyUnion, knn, learn, leastSquares, maxPool, nearest, neuronSum, Point, round, stepFn } from './siaLab';

export const SIA_BOSS = 'Nilufar';

export type SiaKind = 'neuron' | 'pool' | 'line' | 'knn' | 'fuzzy';

export interface SiaMission {
  id: number;
  title: string;
  kind: SiaKind;
  brief: string[];
  task: string;
  hint: string;
  solution: string;
  success: string[];
  questions: string[];
  steps: Step[];
}

// 1,8 rather than 9/5, both in the check and once found
export const uz = (x: number): string => String(round(x)).replace('.', ',').replace('-', '−');
const nums = (...xs: number[]) => ({ answer: xs.map((x) => parseFrac(String(round(x)))!), shown: xs.map(uz).join('; ') });
const q = (...ns: number[]) => ns.map((n) => `q-sia-${String(n).padStart(3, '0')}`);

// ---------------------------------------------------------------- 1. the order-sorting perceptron
export const NEURON = {
  inputs: ['Premium mijoz (1/0)', 'Dori (1/0)', 'Kechikish, soat'],
  w: [0.4, 0.8, 0.3],
  b: -1,
  orders: [
    [1, 1, 1],
    [0, 1, 0],
  ],
  target: 1, // the second order is medicine: always urgent
  eta: 0.5,
};
const z1 = neuronSum(NEURON.orders[0], NEURON.w, NEURON.b);
const z2 = neuronSum(NEURON.orders[1], NEURON.w, NEURON.b);
const err = NEURON.target - stepFn(z2);
export const LEARNED = learn(NEURON.w, NEURON.b, NEURON.orders[1], err, NEURON.eta);
const z2new = neuronSum(NEURON.orders[1], LEARNED.w, LEARNED.b);

// ---------------------------------------------------------------- 2. the conveyor camera: pooling
export const FEATURE_MAP = [
  [2, 7, 1, 3],
  [4, 5, 8, 0],
  [6, 1, 3, 9],
  [2, 3, 4, 4],
];
export const POOLED = maxPool(FEATURE_MAP);
const avgTopLeft = avgPool(FEATURE_MAP)[0][0];

// ---------------------------------------------------------------- 3. delivery time: least squares
export const TRIPS = { x: [1, 2, 3, 4], y: [6, 9, 10, 15], ask: 6 };
export const FIT = leastSquares(TRIPS.x, TRIPS.y);
export const PREDICTED = round(FIT.a * TRIPS.ask + FIT.b);

// ---------------------------------------------------------------- 4. bike or car: k-NN
export const PARCEL: Point = [4, 4];
export const PARCELS: { at: Point; cls: 'Velo' | 'Mashina' }[] = [
  { at: [3, 3], cls: 'Velo' },
  { at: [2, 4], cls: 'Velo' },
  { at: [1, 1], cls: 'Velo' },
  { at: [1, 5], cls: 'Velo' },
  { at: [2, 8], cls: 'Velo' },
  { at: [4, 5], cls: 'Mashina' },
  { at: [7, 6], cls: 'Mashina' },
  { at: [8, 3], cls: 'Mashina' },
  { at: [8, 7], cls: 'Mashina' },
  { at: [6, 9], cls: 'Mashina' },
];
export const K = 3;
export const NEIGHBOURS = nearest(PARCELS, PARCEL, K);
export const PARCEL_CLASS = knn(PARCELS, PARCEL, K);
const far: Point = [8, 7]; // the point of the distance step: a 3-4-5 triangle

// ---------------------------------------------------------------- 5. the route: fuzzy sets
export const ROUTES = { fast: [0.9, 0.6, 0.3], safe: [0.4, 0.7, 0.8] };
export const ROUTE_SETS = {
  union: fuzzyUnion(ROUTES.fast, ROUTES.safe),
  both: fuzzyIntersection(ROUTES.fast, ROUTES.safe),
  notFast: fuzzyComplement(ROUTES.fast),
};
const bestRoute = ROUTE_SETS.both.indexOf(Math.max(...ROUTE_SETS.both)) + 1;

const routes = ['1-marshrut', '2-marshrut', '3-marshrut'];

export const SIA_MISSIONS: SiaMission[] = [
  {
    id: 1,
    title: 'Buyurtma saralovchi neyron',
    kind: 'neuron',
    brief: [
      'Salom! Men Nilufar, sun’iy intellekt bo‘limidaman. Tizimimiz har bir buyurtmani o‘zi saralaydi: shoshilinch buyurtmani dron olib ketadi.',
      'Saralashni bitta sun’iy neyron, ya’ni perseptron qiladi. Kecha u dori buyurtmasini oddiy deb xato qildi. Shuni birga tuzatamiz.',
    ],
    task: 'Perseptron hisobini qo‘lda bajaring: ikkala buyurtma uchun z va y ni toping, xatoni hisoblang va o‘qitish qoidasi bilan og‘irliklarni yangilang.',
    hint: 'z = w₁x₁ + w₂x₂ + w₃x₃ + b. z > 0 bo‘lsa y = 1, aks holda y = 0. Xato e = t − y. O‘qitish: wᵢ ← wᵢ + η·e·xᵢ, b ← b + η·e.',
    solution: `1-buyurtma: z = ${uz(z1)}, y = ${stepFn(z1)}\n2-buyurtma: z = ${uz(z2)}, y = ${stepFn(z2)}\ne = ${NEURON.target} − ${stepFn(z2)} = ${err}\nw₂ = ${uz(LEARNED.w[1])}, b = ${uz(LEARNED.b)}\nYangi z = ${uz(z2new)}, y = ${stepFn(z2new)}`,
    success: [
      'Endi dori buyurtmasi to‘g‘ri saralanadi va dron bilan ketadi!',
      'Perseptron xato qilganda og‘irliklarni to‘g‘ri javob tomonga suradi. Javob to‘g‘ri bo‘lsa e = 0 va og‘irlik o‘zgarmaydi. η katta bo‘lsa o‘qish sakraydi, kichik bo‘lsa juda sekin boradi.',
    ],
    questions: q(91, 95, 175, 236, 239),
    steps: [
      { label: '1. 1-buyurtma: z va y', fields: ['z', 'y'], ...nums(z1, stepFn(z1)), hint: 'z = 0,4·1 + 0,8·1 + 0,3·1 + (−1). z > 0 bo‘lsa y = 1.' },
      { label: '2. 2-buyurtma: z va y', fields: ['z', 'y'], ...nums(z2, stepFn(z2)), hint: 'z = 0,4·0 + 0,8·1 + 0,3·0 + (−1). Manfiy son chiqadi, demak y = 0.' },
      { label: '3. Xato: e = t − y =', fields: ['e'], ...nums(err), hint: 'Dori doim shoshilinch, demak t = 1. Perseptron esa y = 0 berdi.' },
      { label: `4. Yangi og‘irliklar (η = ${uz(NEURON.eta)})`, fields: ['w₂', 'b'], ...nums(LEARNED.w[1], LEARNED.b), hint: 'w₂ ← 0,8 + 0,5·1·1, b ← −1 + 0,5·1. x₁ = x₃ = 0, shuning uchun w₁ va w₃ o‘zgarmaydi.' },
      { label: '5. Yangi og‘irliklar bilan 2-buyurtma: z va y', fields: ['z', 'y'], ...nums(z2new, stepFn(z2new)), hint: 'Endi w₂ = 1,3 va b = −0,5: z = 1,3·1 − 0,5.' },
    ],
  },
  {
    id: 2,
    title: 'Konveyer kamerasi',
    kind: 'pool',
    brief: [
      'Omborda konveyer ustida kamera turibdi. Konvolyutsion neyron tarmoq (CNN) quti suratidan yorliqni topadi.',
      'Filtr suratdan 4×4 belgi xaritasini chiqardi. Tarmoq tez ishlashi uchun xaritani kichraytirish kerak. Bu pooling qatlamining ishi.',
    ],
    task: '2×2 max pooling (qadam = 2) qo‘llang: har bir rangli 2×2 blokda eng katta sonni bosing. Keyin chap yuqori blok uchun average pooling ni hisoblang.',
    hint: 'Max pooling har blokdan eng katta sonni oladi. Average pooling esa blokdagi to‘rtta sonning o‘rtachasini oladi. Bloklar ustma-ust tushmaydi.',
    solution: `Max pooling: [[${POOLED[0].join(', ')}], [${POOLED[1].join(', ')}]]\nAverage (chap yuqori): (2 + 7 + 4 + 5) / 4 = ${uz(avgTopLeft)}`,
    success: [
      'Xarita 4×4 dan 2×2 ga kichraydi, lekin eng kuchli belgilar saqlandi. Kamera endi tezroq ishlaydi!',
      'Pooling qatlamida o‘qitiladigan parametr yo‘q. U o‘lchamni kamaytiradi va tarmoqni kichik siljishlarga chidamli qiladi.',
    ],
    questions: q(187, 188, 111, 110, 109),
    steps: [{ label: 'Chap yuqori blok uchun average pooling =', fields: ['o‘rtacha'], ...nums(avgTopLeft), hint: 'To‘rtta sonni qo‘shib, 4 ga bo‘ling.' }],
  },
  {
    id: 3,
    title: 'Yetkazish vaqti bashorati',
    kind: 'line',
    brief: [
      'Mijozlar so‘rayapti: buyurtma qachon keladi? Kuryerlarning oxirgi 4 ta safarini yozib oldik: masofa (km) va vaqt (daqiqa).',
      `Shu ma’lumotdan chiziqli regressiya y = ax + b quramiz va ${TRIPS.ask} km uzoqlikdagi mijozga vaqtni aytamiz.`,
    ],
    task: `Eng kichik kvadratlar usuli bilan yig‘indilarni, a va b ni toping. Keyin x = ${TRIPS.ask} km uchun bashorat qiling.`,
    hint: 'a = (n∑xy − ∑x∑y) / (n∑x² − (∑x)²), b = (∑y − a∑x) / n, bu yerda n = 4.',
    solution: `∑x = ${FIT.sx}, ∑y = ${FIT.sy}, ∑xy = ${FIT.sxy}, ∑x² = ${FIT.sxx}\na = (4·${FIT.sxy} − ${FIT.sx}·${FIT.sy}) / (4·${FIT.sxx} − ${FIT.sx}²) = ${uz(FIT.a)}\nb = (${FIT.sy} − ${uz(FIT.a)}·${FIT.sx}) / 4 = ${uz(FIT.b)}\nŷ(${TRIPS.ask}) = ${uz(FIT.a)}·${TRIPS.ask} + ${uz(FIT.b)} = ${uz(PREDICTED)}`,
    success: [
      `Ilova endi mijozga yozadi: «Buyurtmangiz taxminan ${uz(PREDICTED)} daqiqada keladi».`,
      'Eng kichik kvadratlar usuli shunday chiziq topadiki, nuqtalardan chiziqqacha bo‘lgan xatolar (qoldiqlar) kvadratlarining yig‘indisi eng kichik bo‘ladi.',
    ],
    questions: q(157, 256, 71, 262, 254),
    steps: [
      { label: '1. Yig‘indilar', fields: ['∑x', '∑y', '∑xy', '∑x²'], ...nums(FIT.sx, FIT.sy, FIT.sxy, FIT.sxx), hint: '∑xy = 1·6 + 2·9 + 3·10 + 4·15. ∑x² = 1 + 4 + 9 + 16.' },
      { label: '2. Chiziq koeffitsiyentlari', fields: ['a', 'b'], ...nums(FIT.a, FIT.b), hint: 'a = (4·114 − 10·40) / (4·30 − 10²). Keyin b = (40 − a·10) / 4.' },
      { label: `3. Bashorat: ŷ(${TRIPS.ask}) =`, fields: ['daqiqa'], ...nums(PREDICTED), hint: `x = ${TRIPS.ask} ni y = ax + b ga qo‘ying.` },
    ],
  },
  {
    id: 4,
    title: 'Velo yoki mashina?',
    kind: 'knn',
    brief: [
      'Har bir posilkani kim olib ketishini tanlash kerak: velokuryer yoki mashina. Oldingi posilkalar grafikda: og‘irligi va o‘lchami (1–10 ball).',
      `Yangi posilka P(${PARCEL.join('; ')}) qora yulduzcha bilan belgilangan. Uni k-NN (k eng yaqin qo‘shni) algoritmi bilan sinflaymiz, k = ${K}.`,
    ],
    task: `Avval yangi posilkadan bitta nuqtagacha Evklid masofasini hisoblang. Keyin grafikda P ga eng yaqin ${K} ta posilkani bosing va sinfni tanlang.`,
    hint: 'd = √((x₁ − x₂)² + (y₁ − y₂)²). Eng yaqin k ta qo‘shni orasida qaysi sinf ko‘p bo‘lsa, yangi obyekt o‘sha sinfga beriladi.',
    solution: `d(P, M(8; 7)) = √(4² + 3²) = 5\nEng yaqin ${K} ta: ${NEIGHBOURS.map((n) => `${n.cls}(${n.at.join('; ')}), d = √${dist2(n.at, PARCEL)}`).join(', ')}\nSinf: ${PARCEL_CLASS}`,
    success: [
      `Posilka velokuryerga berildi: ${K} ta qo‘shnidan 2 tasi velo.`,
      'Agar k = 1 bo‘lsa, eng yaqin bitta qo‘shni mashina bo‘lgani uchun javob boshqacha chiqardi. k kichik bo‘lsa model shovqinga sezgir, juda katta bo‘lsa farqlarni yo‘qotadi. Odatda toq k tanlanadi.',
    ],
    questions: q(73, 234, 74, 164, 232),
    steps: [{ label: `1. P(${PARCEL.join('; ')}) dan M(${far.join('; ')}) gacha masofa: d =`, fields: ['d'], ...nums(Math.sqrt(dist2(PARCEL, far))), hint: '(8 − 4)² + (7 − 4)² = 16 + 9 = 25. Endi ildizdan chiqaring.' }],
  },
  {
    id: 5,
    title: 'Eng yaxshi marshrut',
    kind: 'fuzzy',
    brief: [
      'Kuryer uchun 3 ta marshrut bor. «Tez» va «xavfsiz» degan tushunchalar aniq emas: marshrut biroz tez yoki juda xavfsiz bo‘lishi mumkin.',
      'Shuning uchun noravshan to‘plamlardan foydalanamiz: har marshrutning to‘plamga tegishlilik darajasi μ 0 dan 1 gacha.',
    ],
    task: 'A (tez) va B (xavfsiz) noravshan to‘plamlari uchun A∪B, A∩B va A ning to‘ldiruvchisini toping. Keyin ham tez, ham xavfsiz marshrutni tanlang.',
    hint: 'Birlashma: μ = max(μA, μB). Kesishma: μ = min(μA, μB). To‘ldiruvchi: μ = 1 − μA. Har bir marshrut alohida hisoblanadi.',
    solution: `A∪B = {${ROUTE_SETS.union.map(uz).join('; ')}}\nA∩B = {${ROUTE_SETS.both.map(uz).join('; ')}}\nA′ = {${ROUTE_SETS.notFast.map(uz).join('; ')}}\nA∩B eng katta: ${bestRoute}-marshrut`,
    success: [
      `${bestRoute}-marshrut tanlandi: u ham yetarlicha tez, ham xavfsiz.`,
      'Noravshan to‘plamlarni 1965-yilda Lotfi Zade taklif qilgan. μ faqat 0 yoki 1 bo‘lsa, bu amallar oddiy to‘plam amallariga aylanadi.',
    ],
    questions: q(147, 148, 149, 58, 56),
    steps: [
      { label: '1. A∪B', fields: routes, ...nums(...ROUTE_SETS.union), hint: 'Har marshrut uchun ikki sondan kattasini oling: max(0,9; 0,4) = 0,9.' },
      { label: '2. A∩B', fields: routes, ...nums(...ROUTE_SETS.both), hint: 'Har marshrut uchun ikki sondan kichigini oling: min(0,9; 0,4) = 0,4.' },
      { label: '3. A′ (tez emas)', fields: routes, ...nums(...ROUTE_SETS.notFast), hint: '1 dan A ning darajasini ayiring: 1 − 0,9 = 0,1.' },
      { label: '4. Ham tez, ham xavfsiz marshrut raqami', fields: ['№'], ...nums(bestRoute), hint: 'A∩B qatorida qaysi marshrutning darajasi eng katta?' },
    ],
  },
];
