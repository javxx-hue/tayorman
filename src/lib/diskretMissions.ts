// "Diskret tuzilmalar" story: the student joins the routing team. Sets, logic, counting and graphs solve the
// team's real tasks. The right answers come from diskretLab.ts, never typed in by hand.
import { frac } from './algebraLab';
import { Step } from './algebraMissions';
import { arrangements, combinations, dijkstra, Edge, oddVertices, truthRows, wordPermutations } from './diskretLab';

export const DISKRET_BOSS = 'Sardor';

export type DiskretKind = 'venn' | 'logic' | 'count' | 'euler' | 'path';

export interface DiskretMission {
  id: number;
  title: string;
  kind: DiskretKind;
  brief: string[];
  task: string;
  hint: string;
  solution: string;
  success: string[];
  questions: string[];
  steps: Step[];
}

const ints = (...xs: number[]) => xs.map((x) => frac(x));
const q = (...ns: number[]) => ns.map((n) => `q-diskret-${String(n).padStart(3, '0')}`);
// The Telekom group's diskret subject (sub-lib-diskret-tk) has the same missions but its own 300 questions;
// the missions page shows only the ids its subject has, so one list serves both.
const tk = (...ns: number[]) => ns.map((n) => `q-dtk-${String(n).padStart(3, '0')}`);

// ---------------------------------------------------------------- 1. the survey: inclusion and exclusion
export const SURVEY = {
  total: 120,
  sets: [
    { name: 'A', label: 'Kuryer', size: 70 },
    { name: 'B', label: 'Pochtomat', size: 50 },
    { name: 'C', label: "Do'kondan olib ketish", size: 30 },
  ],
  ab: 25,
  ac: 12,
  bc: 10,
  abc: 5,
};
const [A, B, C] = SURVEY.sets.map((s) => s.size);
export const SURVEY_UNION = A + B + C - SURVEY.ab - SURVEY.ac - SURVEY.bc + SURVEY.abc;
// The seven regions of the diagram, each counted once
export const SURVEY_REGIONS = {
  a: A - SURVEY.ab - SURVEY.ac + SURVEY.abc,
  b: B - SURVEY.ab - SURVEY.bc + SURVEY.abc,
  c: C - SURVEY.ac - SURVEY.bc + SURVEY.abc,
  ab: SURVEY.ab - SURVEY.abc,
  ac: SURVEY.ac - SURVEY.abc,
  bc: SURVEY.bc - SURVEY.abc,
  abc: SURVEY.abc,
};

// ---------------------------------------------------------------- 2. the gate: a truth table
export const GATE_FORMULA = 'f = (x ∨ y) ∧ z̄';
export const GATE_ROWS = truthRows(3);
export const GATE_COLUMNS: { label: string; value: (x: number, y: number, z: number) => number }[] = [
  { label: 'x ∨ y', value: (x, y) => x | y },
  { label: 'z̄', value: (_x, _y, z) => 1 - z },
  { label: 'f', value: (x, y, z) => (x | y) & (1 - z) },
];
const gateOpen = GATE_ROWS.filter(([x, y, z]) => GATE_COLUMNS[2].value(x, y, z) === 1).length;

// ---------------------------------------------------------------- 3. codes and groups
export const WORD = 'KURYER';

// ---------------------------------------------------------------- 4. the leaflets: an Euler trail
export const STREETS = {
  vertices: ['A', 'B', 'C', 'D', 'E', 'F'],
  // where each crossroad is drawn, on a 100 × 100 map
  at: { A: [12, 18], B: [52, 10], C: [90, 26], D: [78, 82], E: [38, 90], F: [24, 56] } as Record<string, [number, number]>,
  edges: [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'D'],
    ['D', 'E'],
    ['E', 'F'],
    ['F', 'A'],
    ['A', 'D'],
    ['B', 'F'],
    ['D', 'F'],
  ] as Edge[],
};
const odd = oddVertices(STREETS.vertices, STREETS.edges);

// ---------------------------------------------------------------- 5. the urgent order: Dijkstra
export const ROADS = {
  start: 'Ombor',
  goal: 'Shifoxona',
  vertices: ['Ombor', 'A', 'B', 'C', 'D', 'Shifoxona'],
  // the long names are written under their circles, so the roads into them leave room for the minutes
  at: { Ombor: [14, 50], A: [36, 16], B: [36, 84], C: [66, 30], D: [60, 86], Shifoxona: [86, 50] } as Record<string, [number, number]>,
  edges: [
    ['Ombor', 'A', 4],
    ['Ombor', 'B', 2],
    ['B', 'A', 1],
    ['A', 'C', 5],
    ['B', 'C', 8],
    ['B', 'D', 10],
    ['C', 'D', 2],
    ['C', 'Shifoxona', 6],
    ['D', 'Shifoxona', 3],
  ] as [string, string, number][],
};
export const ROAD_DIST = dijkstra(ROADS.vertices, ROADS.edges, ROADS.start);
// The shortest route, walked back from the goal
export const ROAD_PATH = (() => {
  const path = [ROADS.goal];
  while (path[0] !== ROADS.start) {
    const v = path[0];
    const [a, b] = ROADS.edges.find(([a, b, w]) => (a === v || b === v) && ROAD_DIST[a === v ? b : a] + w === ROAD_DIST[v])!;
    path.unshift(a === v ? b : a);
  }
  return path;
})();

export const DISKRET_MISSIONS: DiskretMission[] = [
  {
    id: 1,
    title: "Mijozlar so'rovnomasi",
    kind: 'venn',
    brief: [
      "Xush kelibsiz! Men Sardor, marshrutlash bo'limidaman. Bugun mijozlar qaysi xizmatimizdan foydalanishini hisoblaymiz.",
      "So'rovnomada 120 mijoz qatnashdi. Ba'zilar bir nechta xizmatdan foydalanadi, shuning uchun sonlarni shunchaki qo'shib bo'lmaydi.",
    ],
    task: "Kiritish va chiqarish qoidasi bilan hisoblang: nechta mijoz kamida bitta xizmatdan foydalanadi, nechtasi hech biridan foydalanmaydi va nechtasi faqat pochtomatdan foydalanadi.",
    hint: "|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|. Faqat B: |B| − |A∩B| − |B∩C| + |A∩B∩C|.",
    solution: `|A ∪ B ∪ C| = 70 + 50 + 30 − 25 − 12 − 10 + 5 = ${SURVEY_UNION}; hech biri: 120 − ${SURVEY_UNION} = ${SURVEY.total - SURVEY_UNION}; faqat B: 50 − 25 − 10 + 5 = ${SURVEY_REGIONS.b}`,
    success: [
      `Hisobot tayyor! Endi xizmatimizdan foydalanmaydigan ${SURVEY.total - SURVEY_UNION} ta mijozga taklif yuboramiz.`,
      "Kesishmalar ikki marta sanalmasligi uchun ayiriladi, uchala to'plam kesishmasi esa qayta qo'shiladi. Bu kiritish va chiqarish qoidasi.",
    ],
    questions: [...q(6, 10, 97, 179, 9), ...tk(84, 280, 143, 281, 279)],
    steps: [
      { label: '1. Kamida bitta xizmatdan foydalanadi: |A ∪ B ∪ C| =', fields: ['soni'], answer: ints(SURVEY_UNION), hint: "Uchala to'plamni qo'shing, juft kesishmalarni ayiring, uchlik kesishmani qo'shing." },
      { label: '2. Hech qaysi xizmatdan foydalanmaydi =', fields: ['soni'], answer: ints(SURVEY.total - SURVEY_UNION), hint: "Jami mijozlardan birlashmani ayiring." },
      { label: '3. Faqat pochtomatdan foydalanadi =', fields: ['soni'], answer: ints(SURVEY_REGIONS.b), hint: "|B| dan A∩B va B∩C ni ayiring. A∩B∩C ikki marta ayirildi, uni bir marta qo'shing." },
    ],
  },
  {
    id: 2,
    title: 'Ombor darvozasi',
    kind: 'logic',
    brief: [
      "Ombor darvozasi avtomatik ochiladi. Dasturchi qoidani yozib ketgan, lekin u hamma holatda to'g'ri ishlashini hech kim tekshirmagan.",
      `x — mashina raqami bazada bor, y — yuk uchun to'lov qilingan, z — xavf signali yongan. Qoida: ${GATE_FORMULA}.`,
    ],
    task: "Chinlik jadvalini to'ldiring: har satrda x ∨ y, z̄ va f ustunlaridagi katakchalarni bosib, 0 yoki 1 qo'ying. Keyin «Tekshirish» tugmasini bosing.",
    hint: "x ∨ y faqat x = 0 va y = 0 bo'lganda 0. z̄ — z ning teskarisi. f = 1 faqat x ∨ y = 1 va z̄ = 1 bo'lganda.",
    solution: `x y z | x∨y z̄ f\n${GATE_ROWS.map(([x, y, z]) => `${x} ${y} ${z} |  ${GATE_COLUMNS.map((c) => c.value(x, y, z)).join('   ')}`).join('\n')}`,
    success: [
      `Jadval to'g'ri! Darvoza ${gateOpen} ta holatda ochiladi va xavf signali yonganda hech qachon ochilmaydi.`,
      "f = 1 bo'lgan satrlardan MDNSh yig'iladi: x̄yz̄ ∨ xȳz̄ ∨ xyz̄. Murakkab formulani ham shunday, ustunma-ustun hisoblaysiz.",
    ],
    questions: [...q(265, 270, 268, 54, 29), ...tk(40, 41, 43, 7, 8)],
    steps: [],
  },
  {
    id: 3,
    title: 'Kirish kodlari',
    kind: 'count',
    brief: [
      "Ombor eshiklariga yangi elektron qulf qo'yildi. Har bir qulf 4 xonali raqamli kod bilan ochiladi.",
      "Xavfsizlik bo'limi so'rayapti: kodlar qanchalik ko'p? Navbatchilar jadvalini ham tuzishimiz kerak.",
    ],
    task: "Hisoblang: kodlar soni (raqamlar takrorlanishi mumkin, 0 bilan boshlanishi ham mumkin), raqamlari har xil kodlar soni, 8 kuryerdan 3 kishilik navbatchi guruhlar soni va KURYER so'zi harflaridan hosil bo'ladigan so'zlar soni.",
    hint: "Tartib muhim bo'lsa o'rinlashtirish, muhim bo'lmasa guruhlash. Takrorli o'rinlashtirish: nᵏ. Aₙᵏ = n!/(n − k)!. Cₙᵏ = Aₙᵏ/k!.",
    solution: `10⁴ = ${10 ** 4}; A₁₀⁴ = 10·9·8·7 = ${arrangements(10, 4)}; C₈³ = 8·7·6/3! = ${combinations(8, 3)}; 6!/2! = ${wordPermutations(WORD)}`,
    success: [
      `Hisobot xavfsizlik bo'limiga ketdi. Raqamlari har xil kodlar ${arrangements(10, 4)} ta, hamma kodlar esa ${10 ** 4} ta.`,
      "Takrorlanadigan harflar o'rin almashsa yangi so'z chiqmaydi, shuning uchun n! ularning soni faktorialiga bo'linadi.",
    ],
    questions: [...q(103, 100, 101, 123, 96), ...tk(266, 244, 271, 265, 275)],
    steps: [
      { label: '1. Hamma kodlar: takrorli o\'rinlashtirish =', fields: ['soni'], answer: ints(10 ** 4), hint: "Har bir xonaga 10 ta raqamdan biri: 10·10·10·10." },
      { label: '2. Raqamlari har xil kodlar: A₁₀⁴ =', fields: ['soni'], answer: ints(arrangements(10, 4)), hint: "Birinchi xonaga 10 ta raqam, ikkinchisiga qolgan 9 ta, keyin 8 ta, keyin 7 ta." },
      { label: '3. 8 kuryerdan 3 kishilik guruhlar: C₈³ =', fields: ['soni'], answer: ints(combinations(8, 3)), hint: "Guruhda tartib muhim emas: A₈³ = 8·7·6 ni 3! ga bo'ling." },
      { label: "4. KURYER so'zi harflarining o'rin almashtirishlari =", fields: ['soni'], answer: ints(wordPermutations(WORD)), hint: "6 ta harf, R ikki marta takrorlanadi: 6! / 2!." },
    ],
  },
  {
    id: 4,
    title: 'Reklama varaqlari',
    kind: 'euler',
    brief: [
      "Kuryer mahallaning har bir ko'chasiga reklama varaqlari tarqatishi kerak. Benzin qimmat: har bir ko'chadan faqat bir marta o'tsin.",
      "Xaritada 6 ta chorraha va 9 ta ko'cha bor. Bunday yo'l Eyler zanjiri deyiladi.",
    ],
    task: "Avval nechta chorrahaning darajasi toq ekanini toping. Keyin xaritada chorrahalarni ketma-ket bosib, har bir ko'chadan bir martadan o'tadigan yo'l chizing.",
    hint: "Bog'lamli grafda Eyler zanjiri bor, agar toq darajali uchlar 0 yoki 2 ta bo'lsa. 2 ta bo'lsa, yo'l ulardan birida boshlanib, ikkinchisida tugaydi.",
    solution: `Toq darajali chorrahalar: ${odd.join(', ')}. Masalan: A → B → C → D → E → F → A → D → F → B`,
    success: [
      "Varaqlar tarqatildi, kuryer birorta ko'chadan ikki marta o'tmadi!",
      "Eyler teoremasi: bog'lamli grafda toq darajali uchlar 2 ta bo'lsa, Eyler zanjiri bor va u shu uchlarda boshlanib tugaydi. 0 ta bo'lsa, Eyler sikli bor.",
    ],
    questions: [...q(160, 161, 129, 155, 154), ...tk(165, 168, 73, 71, 76)],
    steps: [
      { label: '1. Nechta chorrahaning darajasi toq?', fields: ['soni'], answer: ints(odd.length), hint: "Har bir chorrahadan nechta ko'cha chiqishini sanang. Masalan, A dan 3 ta: B, F va D ga." },
    ],
  },
  {
    id: 5,
    title: 'Shoshilinch buyurtma',
    kind: 'path',
    brief: [
      "Shoshilinch buyurtma: dori shifoxonaga 15 daqiqada yetishi kerak! Navigator ishlamayapti.",
      "Xaritada yo'llar va ularni bosib o'tish vaqti (daqiqa) berilgan. Eng tez yo'lni Deykstra algoritmi bilan topamiz.",
    ],
    task: "Deykstra algoritmi bilan Ombordan A, B, C, D chorrahalarigacha eng qisqa vaqtni toping, keyin Shifoxonagacha eng qisqa vaqtni yozing.",
    hint: "Har qadamda hali tanlanmagan, eng kichik belgili uchni oling va qo'shnilarining belgisini yangilang: yangi = min(eski, joriy + yo'l).",
    solution: `d(A) = ${ROAD_DIST.A}, d(B) = ${ROAD_DIST.B}, d(C) = ${ROAD_DIST.C}, d(D) = ${ROAD_DIST.D}, d(Shifoxona) = ${ROAD_DIST.Shifoxona}. Yo'l: ${ROAD_PATH.join(' → ')}`,
    success: [
      `Dori ${ROAD_DIST.Shifoxona} daqiqada yetib bordi! To'g'ri ko'ringan yo'l doim eng qisqasi emas ekan.`,
      "Deykstra algoritmi har qadamda eng yaqin uchni belgilab, qo'shnilarini yangilaydi. Yo'l uzunliklari manfiy bo'lmasa, u doim eng qisqa yo'lni topadi.",
    ],
    questions: [...q(166, 165, 158, 167, 168), ...tk(182, 171, 169, 77, 183)],
    steps: [
      {
        label: '1. Ombordan eng qisqa vaqtlar',
        fields: ['A', 'B', 'C', 'D'],
        answer: ints(ROAD_DIST.A, ROAD_DIST.B, ROAD_DIST.C, ROAD_DIST.D),
        hint: "B gacha 2 daqiqa. A gacha to'g'ri yo'l 4, lekin B orqali 2 + 1 = 3. C va D uchun ham hamma yo'llarni solishtiring.",
      },
      { label: '2. Shifoxonagacha eng qisqa vaqt =', fields: ['daqiqa'], answer: ints(ROAD_DIST.Shifoxona), hint: "C orqali va D orqali kelishni solishtiring: d(C) + 6 va d(D) + 3." },
    ],
  },
];
