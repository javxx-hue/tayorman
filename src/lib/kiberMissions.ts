// "Kiberxavfsizlik asoslari" story: the student joins the security team. Ciphers, a phishing e-mail, key
// exchange, RSA and a risk audit protect the company. The right answers come from kiberLab.ts.
import { frac } from './algebraLab';
import { Step } from './algebraMissions';
import { ALPHABET, caesar, modInverse, modPow, riskLevel, RiskLevel, vigenere } from './kiberLab';

export const KIBER_BOSS = 'Jasur';

export type KiberKind = 'cipher' | 'phish' | 'dh' | 'rsa' | 'risk';

// A step answered with letters, not a number
export interface WordStep {
  label: string;
  answer: string;
  hint: string;
}

export interface KiberMission {
  id: number;
  title: string;
  kind: KiberKind;
  brief: string[];
  task: string;
  hint: string;
  solution: string;
  success: string[];
  questions: string[];
  steps: Step[];
  words?: WordStep[];
}

const ints = (...xs: number[]) => xs.map((x) => frac(x));
const q = (...ns: number[]) => ns.map((n) => `q-kiber-${String(n).padStart(3, '0')}`);

// ---------------------------------------------------------------- 1. Caesar and Vigenère
export const CIPHER = { caesar: { plain: 'OMBOR', k: 3 }, caught: { plain: 'TUNDA', k: 5 }, vigenere: { plain: 'DORI', key: 'KOD' } };
const caught = caesar(CIPHER.caught.plain, CIPHER.caught.k);
export const WORDS: WordStep[] = [
  { label: `1. ${CIPHER.caesar.plain} so‘zini Sezar usulida shifrlang (k = ${CIPHER.caesar.k})`, answer: caesar(CIPHER.caesar.plain, CIPHER.caesar.k), hint: 'Har harfni alifboda 3 ta oldinga suring: O(14) + 3 = 17 = R.' },
  { label: `2. Ushlangan ${caught} xabarini deshifrlang (k = ${CIPHER.caught.k})`, answer: CIPHER.caught.plain, hint: 'Har harfni 5 ta orqaga suring: Y(24) − 5 = 19 = T.' },
  {
    label: `3. ${CIPHER.vigenere.plain} so‘zini ${CIPHER.vigenere.key} kaliti bilan Vijiner usulida shifrlang`,
    answer: vigenere(CIPHER.vigenere.plain, CIPHER.vigenere.key),
    hint: `Kalitni matn ostiga takrorlab yozing: ${CIPHER.vigenere.plain} / ${CIPHER.vigenere.key.repeat(2).slice(0, CIPHER.vigenere.plain.length)}. Keyin qo‘shing: D(3) + K(10) = 13 = N.`,
  },
];

// ---------------------------------------------------------------- 2. the phishing e-mail
export interface MailPart {
  label: string; // what the line is
  text: string;
  flag: boolean;
  why: string;
}
export const MAIL: MailPart[] = [
  { label: 'Kimdan', text: 'support@tezyetkaz-pay.com', flag: true, why: 'Domen bizniki emas: kompaniyamiz manzili tezyetkaz.uz.' },
  { label: 'Sana', text: 'Dushanba, 09:14', flag: false, why: '' },
  { label: 'Mavzu', text: 'SHOSHILING! Hisobingiz 24 soatda bloklanadi', flag: true, why: 'Shoshiltirish va qo‘rqitish: o‘ylab ko‘rishga vaqt bermaslik uchun.' },
  { label: 'Murojaat', text: 'Hurmatli mijoz,', flag: true, why: 'Ism yo‘q, umumiy murojaat: xat minglab odamga birdaniga yuborilgan.' },
  { label: 'Matn', text: 'Oylik maoshlar ro‘yxatini tekshirib, tasdiqlashingiz kerak.', flag: false, why: '' },
  { label: 'Havola', text: 'tezyetkaz.uz/kirish  (bosib ushlansa: http://tezyetkaz-login.ru)', flag: true, why: 'Havola matni boshqa, haqiqiy manzili boshqa: u soxta saytga olib boradi.' },
  { label: 'Ilova', text: 'maosh_royxati.pdf.exe', flag: true, why: 'Qo‘sh kengaytma: bu PDF emas, ishga tushadigan dastur (troyan).' },
  { label: 'Imzo', text: 'Hurmat bilan, IT bo‘limi', flag: false, why: '' },
];
export const MAIL_ACTIONS = ['Havolani bosib, parolni kiritaman', 'Faylni ochib, ro‘yxatni ko‘raman', 'Hech narsani bosmay, IT bo‘limiga xabar beraman'];
export const MAIL_RIGHT = 2;

// ---------------------------------------------------------------- 3. Diffie–Hellman
export const DH = { p: 23, g: 5, a: 6, b: 9 };
export const DH_A = modPow(DH.g, DH.a, DH.p);
export const DH_B = modPow(DH.g, DH.b, DH.p);
export const DH_K = modPow(DH_B, DH.a, DH.p);

// ---------------------------------------------------------------- 4. RSA with small primes
export const RSA = { p: 5, q: 11, e: 3, word: 'SIR' };
export const RSA_N = RSA.p * RSA.q;
export const RSA_PHI = (RSA.p - 1) * (RSA.q - 1);
export const RSA_D = modInverse(RSA.e, RSA_PHI);
export const RSA_PLAIN = [...RSA.word].map((c) => ALPHABET.indexOf(c));
export const RSA_CIPHER = RSA_PLAIN.map((m) => modPow(m, RSA.e, RSA_N));

// ---------------------------------------------------------------- 5. the risk audit
export const SYSTEMS: { name: string; note: string; t: number; z: number; i: number }[] = [
  { name: 'Kuryerlar ilovasi serveri', note: 'Internetga ochiq, administrator paroli admin123', t: 3, z: 3, i: 3 },
  { name: 'Ombor Wi-Fi tarmog‘i', note: 'Kuchli parol, lekin router dasturi 2 yil yangilanmagan', t: 2, z: 2, i: 2 },
  { name: 'Ofis printeri', note: 'Faqat ichki tarmoqda, muhim ma’lumot yo‘q', t: 1, z: 2, i: 1 },
];
export const SYSTEM_RISK = SYSTEMS.map((s) => s.t * s.z * s.i);
export const SYSTEM_LEVEL: RiskLevel[] = SYSTEM_RISK.map(riskLevel);

export const KIBER_MISSIONS: KiberMission[] = [
  {
    id: 1,
    title: 'Kuryerlarga maxfiy xabar',
    kind: 'cipher',
    brief: [
      'Salom! Men Jasur, axborot xavfsizligi bo‘limidaman. Raqobatchilar kuryerlarimizning xabarlarini o‘qiyotgan ekan.',
      'Bugun eng oddiy shifrlardan boshlaymiz: Sezar va Vijiner. Ular eski, lekin zamonaviy shifrlar ham shu g‘oyaga tayanadi.',
    ],
    task: 'Alifbo jadvali va siljitish lentasi yordamida uchta xabarni shifrlang yoki deshifrlang. Javobni lotin bosh harflarida yozing.',
    hint: 'Alifbo: A = 0, B = 1, …, Z = 25. Sezar: C = (P + k) mod 26, deshifrlash: P = (C − k) mod 26. Vijiner: kalit matn ostida takrorlanadi, C = (P + K) mod 26.',
    solution: WORDS.map((w) => `${w.label}: ${w.answer}`).join('\n'),
    success: [
      'Xabarlar shifrlandi! Lekin Sezar shifrini atigi 25 ta urinishda buzish mumkin, shuning uchun muhim ma’lumotga kuchliroq shifr kerak.',
      'Vijiner shifrida har harf o‘z kalit harfiga qarab har xil siljiydi. Shuning uchun uni harflar chastotasi bilan buzish qiyinroq.',
    ],
    questions: q(123, 129, 135, 137, 143),
    steps: [],
    words: WORDS,
  },
  {
    id: 2,
    title: 'Shubhali xat',
    kind: 'phish',
    brief: [
      'Bosh hisobchimiz Gulnora opa g‘alati xat oldi. Xat go‘yo bizning kompaniyadan kelgan.',
      'Hech narsani bosmasdan oldin xatni birga tekshiramiz. Eslatma: kompaniyamiz manzili tezyetkaz.uz.',
    ],
    task: `Xatdagi fishing belgilarini toping: shubhali qatorlarni bosing (${MAIL.filter((m) => m.flag).length} ta belgi bor). Keyin nima qilish kerakligini tanlang.`,
    hint: 'Yuboruvchi domeniga, shoshiltirishga, umumiy murojaatga, havolaning haqiqiy manziliga va fayl kengaytmasiga qarang.',
    solution: `${MAIL.filter((m) => m.flag).map((m) => `${m.label}: ${m.why}`).join('\n')}\nTo‘g‘ri harakat: ${MAIL_ACTIONS[MAIL_RIGHT]}`,
    success: [
      'Barakalla! Bu fishing xat ekan. IT bo‘limi uni blokladi va hamma xodimlarni ogohlantirdi.',
      'Fishing ijtimoiy muhandislik turi: u texnikani emas, odamning ishonchini aldaydi. Asosiy himoya: tekshirish, ikki bosqichli kirish (MFA) va xodimlarni o‘qitish.',
    ],
    questions: q(237, 87, 27, 85, 86),
    steps: [],
  },
  {
    id: 3,
    title: 'Ombor bilan maxfiy kalit',
    kind: 'dh',
    brief: [
      'Ofis va ombor kompyuterlari internet orqali gaplashadi. Shifrlash uchun ikkalasida bir xil maxfiy kalit bo‘lishi kerak, lekin uni ochiq kanaldan yuborib bo‘lmaydi.',
      'Diffie–Hellman usuli yordam beradi: ikki tomon faqat ochiq sonlar almashadi, lekin oxirida bir xil sirli kalitga ega bo‘ladi.',
    ],
    task: `p = ${DH.p}, g = ${DH.g}. Ofis maxfiy a = ${DH.a}, ombor maxfiy b = ${DH.b} sonini tanladi. Ochiq kalitlar A va B ni, keyin ikkala tomonning umumiy kalitini hisoblang.`,
    hint: `A = gᵃ mod p, B = gᵇ mod p. Ofis: K = Bᵃ mod p, ombor: K = Aᵇ mod p. Darajani bo‘lib hisoblang: 5² = 25 ≡ 2 (mod 23).`,
    solution: `A = ${DH.g}^${DH.a} mod ${DH.p} = ${DH_A}\nB = ${DH.g}^${DH.b} mod ${DH.p} = ${DH_B}\nOfis: K = ${DH_B}^${DH.a} mod ${DH.p} = ${DH_K}\nOmbor: K = ${DH_A}^${DH.b} mod ${DH.p} = ${modPow(DH_A, DH.b, DH.p)}`,
    success: [
      `Ikkala tomon bir xil K = ${DH_K} oldi! Hujumchi p, g, A va B ni ko‘rsa ham, a va b ni topa olmaydi.`,
      'Bu diskret logarifm masalasining qiyinligiga tayanadi. Lekin Diffie–Hellman tomonlarni tekshirmaydi: o‘rtadagi odam (MITM) hujumidan himoya uchun raqamli imzo kerak.',
    ],
    questions: q(191, 192, 193, 194, 196),
    steps: [
      { label: '1. Ochiq kalitlar', fields: ['A', 'B'], answer: ints(DH_A, DH_B), hint: '5⁶ = 5²·5²·5² ≡ 2·2·2 = 8 (mod 23). B uchun 5⁹ = 5⁶·5³ dan foydalaning.' },
      { label: '2. Umumiy kalit', fields: ['ofis: Bᵃ', 'ombor: Aᵇ'], answer: ints(DH_K, DH_K), hint: 'Ikkala hisob bir xil son berishi kerak. Har ko‘paytirishdan keyin 23 ga bo‘lib, qoldiqni oling.' },
    ],
  },
  {
    id: 4,
    title: 'Kuryer ilovasi uchun RSA',
    kind: 'rsa',
    brief: [
      'Kuryer ilovasi serverga maxfiy kod yuboradi. RSA kalitlarini yaratamiz: ochiq kalit bilan har kim shifrlaydi, lekin faqat yopiq kalit egasi o‘qiydi.',
      `O‘rganish uchun kichik tub sonlar olamiz: p = ${RSA.p}, q = ${RSA.q}, e = ${RSA.e}.`,
    ],
    task: `n va φ(n) ni, keyin yopiq kalit d ni toping. So‘ng ${RSA.word} so‘zining har bir harfini (A = 0, …, Z = 25) C = Mᵉ mod n bilan shifrlang.`,
    hint: 'n = p·q, φ(n) = (p − 1)(q − 1). d shunday sonki e·d mod φ(n) = 1. Shifrlash: C = Mᵉ mod n, har harf alohida.',
    solution: `n = ${RSA.p}·${RSA.q} = ${RSA_N}, φ(n) = ${RSA.p - 1}·${RSA.q - 1} = ${RSA_PHI}\nd = ${RSA_D}, chunki ${RSA.e}·${RSA_D} = ${RSA.e * RSA_D} ≡ 1 (mod ${RSA_PHI})\n${[...RSA.word].map((c, i) => `${c} = ${RSA_PLAIN[i]}: ${RSA_PLAIN[i]}³ mod ${RSA_N} = ${RSA_CIPHER[i]}`).join('\n')}`,
    success: [
      `Kod shifrlandi: ${RSA_CIPHER.join(', ')}. Endi uni faqat d = ${RSA_D} ni biladigan server o‘qiy oladi: M = Cᵈ mod n.`,
      'Haqiqiy RSA da p va q yuzlab raqamli tub sonlar. n ni ko‘paytuvchilarga ajratish juda qiyin, shuning uchun d ni topib bo‘lmaydi.',
    ],
    questions: q(206, 207, 101, 97, 95),
    steps: [
      { label: '1. Modul va Eyler funksiyasi', fields: ['n', 'φ(n)'], answer: ints(RSA_N, RSA_PHI), hint: 'n = 5·11, φ(n) = 4·10.' },
      { label: '2. Yopiq kalit d =', fields: ['d'], answer: ints(RSA_D), hint: '3·d ni 40 ga bo‘lganda qoldiq 1 chiqsin. 3·d = 41, 81, 121 … sonlarini sinab ko‘ring.' },
      { label: `3. ${RSA.word} ni shifrlang: C = M³ mod ${RSA_N}`, fields: [...RSA.word], answer: ints(...RSA_CIPHER), hint: `S = 18: 18³ = 5832, 5832 mod 55 = ${RSA_CIPHER[0]}. I = 8 va R = 17 ni ham shunday hisoblang.` },
    ],
  },
  {
    id: 5,
    title: 'Xavfsizlik auditi',
    kind: 'risk',
    brief: [
      'Rahbariyat so‘radi: qaysi tizimimiz eng xavfli? Pul cheklangan, shuning uchun avval eng katta riskni yopamiz.',
      'Kursdagi formula: Risk = Tahdid × Zaiflik × Ta’sir, har biri 1 dan 3 gacha. 1–4 past, 6–12 o‘rta, 18–27 yuqori.',
    ],
    task: 'Har bir tizim uchun riskni hisoblang, keyin uning darajasini tanlang va «Tekshirish» tugmasini bosing.',
    hint: 'Uchala sonni ko‘paytiring. Masalan, 3 × 2 × 3 = 18, bu yuqori daraja.',
    solution: SYSTEMS.map((s, i) => `${s.name}: ${s.t} × ${s.z} × ${s.i} = ${SYSTEM_RISK[i]}, ${SYSTEM_LEVEL[i]}`).join('\n'),
    success: [
      'Hisobot tayyor! Avval admin123 parolini almashtiramiz va ikki bosqichli kirishni yoqamiz.',
      'Tahdid, zaiflik yoki ta’sirdan bittasi yo‘qolsa, risk ham yo‘qoladi. Shuning uchun zaiflikni yopish riskni kamaytirishning eng tez yo‘li.',
    ],
    questions: q(236, 92, 12, 37, 241),
    steps: [{ label: '1. Risk = T × Z × Ta’sir', fields: ['server', 'Wi-Fi', 'printer'], answer: ints(...SYSTEM_RISK), hint: 'Server: 3 × 3 × 3. Wi-Fi: 2 × 2 × 2. Printer: 1 × 2 × 1.' }],
  },
];
