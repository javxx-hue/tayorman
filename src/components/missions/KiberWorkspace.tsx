import React, { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Language, tr } from '../../lib/i18n';
import { ALPHABET, caesar, RISK_LEVELS, RiskLevel } from '../../lib/kiberLab';
import {
  DH,
  DH_A,
  DH_B,
  DH_K,
  KiberKind,
  KiberMission,
  MAIL,
  MAIL_ACTIONS,
  MAIL_RIGHT,
  RSA,
  RSA_D,
  RSA_N,
  SYSTEM_LEVEL,
  SYSTEMS,
  WordStep,
} from '../../lib/kiberMissions';
import { StepRunner } from './AlgebraWorkspace';
import { benchWorkspace, BenchProps, box, Choice, pick } from './shared';

type Props = BenchProps<KiberMission>;

const Steps: React.FC<Props & { onAll?: () => void }> = ({ mission, lang, done, onStep, onWrong, onSolved, onAll }) => (
  <StepRunner steps={mission.steps} lang={lang} done={done} onStep={onStep} onWrong={onWrong} onAll={onAll ?? onSolved} />
);
const card = 'rounded-2xl border border-border bg-card p-3';

// The alphabet with its numbers; with a shift, the letter each one turns into
const Alphabet: React.FC<{ shift?: number }> = ({ shift }) => {
  const shifted = shift === undefined ? '' : caesar(ALPHABET, shift);
  return (
    <div className="flex flex-wrap justify-center gap-1">
      {[...ALPHABET].map((c, i) => (
        <div key={c} className="w-8 rounded-md bg-secondary py-0.5 text-center leading-tight">
          <div className="text-[10px] text-muted-foreground">{i}</div>
          <div className="font-mono text-sm font-bold text-foreground">{c}</div>
          {shifted && <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">{shifted[i]}</div>}
        </div>
      ))}
    </div>
  );
};

// Steps answered with letters
const WordRunner: React.FC<{ steps: WordStep[]; lang: Language; done: number; onStep: (n: number) => void; onWrong: () => void; onAll: () => void }> = ({
  steps,
  lang,
  done,
  onStep,
  onWrong,
  onAll,
}) => {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const step = steps[done];
  const check = () => {
    const got = value.toUpperCase().replace(/[^A-Z]/g, '');
    if (!got) return setMessage(tr(lang, 'Javobni lotin harflarida yozing.', 'Напишите ответ латинскими буквами.'));
    if (got !== step.answer) {
      setMessage(`${tr(lang, 'Hali to‘g‘ri emas.', 'Пока неверно.')} ${step.hint}`);
      return onWrong();
    }
    setMessage('');
    setValue('');
    onStep(done + 1);
    if (done + 1 === steps.length) onAll();
  };
  return (
    <div className={`${card} space-y-3`}>
      {steps.slice(0, done).map((s) => (
        <div key={s.label} className="flex items-start gap-2 text-sm">
          <Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />
          <span className="text-foreground">
            {s.label}: <span className="font-mono font-bold">{s.answer}</span>
          </span>
        </div>
      ))}
      {step && (
        <div className="space-y-2">
          <div className="text-sm font-semibold text-foreground">{step.label}</div>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') check();
            }}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            className="w-40 rounded-xl border border-border bg-card px-2.5 py-2 font-mono text-sm uppercase text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div>
            <Button variant="primary" size="sm" onClick={check}>{tr(lang, 'Tekshirish', 'Проверить')}</Button>
          </div>
          {message && <div className={box.bad}>{message}</div>}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- 1. Caesar and Vigenère with a shift ruler
const CipherBench: React.FC<Props> = ({ mission, lang, done, onStep, onWrong, onSolved }) => {
  const [k, setK] = useState(3);
  const turn = (d: number) => setK((v) => (v + d + 26) % 26);
  return (
    <>
      <div className={`${card} space-y-2.5`}>
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" icon={<Minus size={14} />} onClick={() => turn(-1)} aria-label={tr(lang, 'siljishni kamaytirish', 'уменьшить сдвиг')} />
          <span className="font-mono text-sm font-bold text-foreground w-24 text-center">k = {k}</span>
          <Button variant="outline" size="sm" icon={<Plus size={14} />} onClick={() => turn(1)} aria-label={tr(lang, 'siljishni oshirish', 'увеличить сдвиг')} />
        </div>
        <Alphabet shift={k} />
        <p className="text-xs text-muted-foreground text-center">
          {tr(lang, 'Yuqorida harf va uning raqami, pastda k ta siljitilgan harf (yashil). Deshifrlashda yashil harfdan yuqoriga qarang.', 'Сверху буква и её номер, снизу буква со сдвигом k (зелёная).')}
        </p>
      </div>
      <WordRunner steps={mission.words ?? []} lang={lang} done={done} onStep={onStep} onWrong={onWrong} onAll={onSolved} />
    </>
  );
};

// ---------------------------------------------------------------- 2. the e-mail: the student taps the warning signs
const PhishBench: React.FC<Props> = ({ lang, onWrong, onSolved }) => {
  const [found, setFound] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const flags = MAIL.filter((m) => m.flag).length;
  const tap = (i: number) => {
    if (found.includes(i) || found.length === flags) return;
    if (MAIL[i].flag) {
      setFound([...found, i]);
      return setMessage('');
    }
    setMessage(tr(lang, `«${MAIL[i].label}» qatorida shubhali narsa yo‘q. Boshqa qatorlarni ko‘ring.`, `В строке «${MAIL[i].label}» нет ничего подозрительного.`));
    onWrong();
  };
  return (
    <>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden">
        {MAIL.map((m, i) => {
          const hit = found.includes(i);
          return (
            <button key={m.label} onClick={() => tap(i)} className={`w-full text-left px-3 py-2.5 ${hit ? 'bg-destructive/10 shadow-[inset_4px_0_0_0_#ef4444]' : 'hover:bg-secondary/50'}`}>
              <div className="text-[11px] text-muted-foreground">{m.label}</div>
              <div className="text-sm text-foreground break-words">{m.text}</div>
              {hit && <div className="text-xs text-foreground mt-1">⚠ {m.why}</div>}
            </button>
          );
        })}
      </div>
      <div className="text-xs text-muted-foreground text-center">{tr(lang, `Topilgan belgilar: ${found.length} / ${flags}`, `Найдено признаков: ${found.length} / ${flags}`)}</div>
      {message && <div className={box.bad}>{message}</div>}
      {found.length === flags && (
        <Choice
          lang={lang}
          question={tr(lang, 'Gulnora opa endi nima qilishi kerak?', 'Что теперь делать?')}
          options={MAIL_ACTIONS}
          answer={MAIL_RIGHT}
          wrong={tr(lang, 'Yo‘q! Hujumchi aynan shuni kutyapti: parol yoki kompyuter uning qo‘liga o‘tadi.', 'Нет! Именно этого ждёт злоумышленник.')}
          onWrong={onWrong}
          onRight={onSolved}
        />
      )}
    </>
  );
};

// ---------------------------------------------------------------- 3. Diffie–Hellman: who knows what
const DhBench: React.FC<Props> = (props) => {
  const { lang, done } = props;
  const v = (n: number, shown: boolean) => (shown ? n : '?');
  const col = 'rounded-xl bg-secondary p-2 space-y-1 font-mono text-xs text-foreground';
  const head = 'font-sans text-[11px] font-bold text-muted-foreground';
  return (
    <>
      <div className={`${card} space-y-2`}>
        <div className="grid grid-cols-3 gap-2">
          <div className={col}>
            <div className={head}>{tr(lang, 'Ofis', 'Офис')}</div>
            <div>a = {DH.a} 🔒</div>
            <div>A = {v(DH_A, done >= 1)}</div>
            <div>K = {v(DH_K, done >= 2)}</div>
          </div>
          <div className={`${col} bg-amber-500/10`}>
            <div className={head}>{tr(lang, 'Ochiq kanal', 'Открытый канал')}</div>
            <div>p = {DH.p}</div>
            <div>g = {DH.g}</div>
            <div>A = {v(DH_A, done >= 1)}</div>
            <div>B = {v(DH_B, done >= 1)}</div>
          </div>
          <div className={col}>
            <div className={head}>{tr(lang, 'Ombor', 'Склад')}</div>
            <div>b = {DH.b} 🔒</div>
            <div>B = {v(DH_B, done >= 1)}</div>
            <div>K = {v(DH_K, done >= 2)}</div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{tr(lang, 'Ochiq kanaldagi hamma sonni hujumchi ham ko‘radi. a va b esa hech qachon yuborilmaydi.', 'Всё в открытом канале видит и злоумышленник. a и b не передаются.')}</p>
      </div>
      <Steps {...props} />
    </>
  );
};

// ---------------------------------------------------------------- 4. RSA: the keys appear as the student finds them
const RsaBench: React.FC<Props> = (props) => {
  const { lang, done } = props;
  return (
    <>
      <div className={`${card} space-y-2.5`}>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-emerald-500/10 p-2">
            <div className="text-[11px] font-bold text-muted-foreground">{tr(lang, 'Ochiq kalit (e, n)', 'Открытый ключ (e, n)')}</div>
            <div className="font-mono font-bold text-foreground">({RSA.e}, {done >= 1 ? RSA_N : '?'})</div>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-2">
            <div className="text-[11px] font-bold text-muted-foreground">{tr(lang, 'Yopiq kalit d', 'Закрытый ключ d')}</div>
            <div className="font-mono font-bold text-foreground">{done >= 2 ? RSA_D : '?'} 🔒</div>
          </div>
        </div>
        <Alphabet />
      </div>
      <Steps {...props} />
    </>
  );
};

// ---------------------------------------------------------------- 5. the risk audit: score, then level
const RiskBench: React.FC<Props> = (props) => {
  const { lang, done, onWrong, onSolved } = props;
  const [levels, setLevels] = useState<(RiskLevel | null)[]>(SYSTEMS.map(() => null));
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState('');
  const solved = checked && levels.every((l, i) => l === SYSTEM_LEVEL[i]);
  const set = (i: number, l: RiskLevel) => {
    if (solved) return;
    setLevels((all) => all.map((x, j) => (j === i ? l : x)));
    setChecked(false);
  };
  const check = () => {
    if (levels.some((l) => !l)) return setMessage(tr(lang, 'Har bir tizim uchun darajani tanlang.', 'Выберите уровень для каждой системы.'));
    setChecked(true);
    const wrong = levels.filter((l, i) => l !== SYSTEM_LEVEL[i]).length;
    if (!wrong) {
      setMessage('');
      return onSolved();
    }
    setMessage(tr(lang, `${wrong} ta daraja noto‘g‘ri. Eslatma: 1–4 past, 6–12 o‘rta, 18–27 yuqori.`, `Неверных уровней: ${wrong}. 1–4 низкий, 6–12 средний, 18–27 высокий.`));
    onWrong();
  };
  return (
    <>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {SYSTEMS.map((s, i) => (
          <div key={s.name} className="p-3 space-y-1.5">
            <div className="text-sm font-semibold text-foreground">{s.name}</div>
            <div className="text-xs text-muted-foreground">{s.note}</div>
            <div className="text-xs font-mono text-foreground">
              {tr(lang, 'Tahdid', 'Угроза')} {s.t} · {tr(lang, 'Zaiflik', 'Уязвимость')} {s.z} · {tr(lang, 'Ta’sir', 'Влияние')} {s.i}
            </div>
            {done >= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {RISK_LEVELS.map((l) => (
                  <button
                    key={l}
                    onClick={() => set(i, l)}
                    className={`${pick(levels[i] === l)} ${checked && levels[i] === l && l !== SYSTEM_LEVEL[i] ? 'ring-2 ring-destructive' : ''}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <Steps {...props} onAll={() => undefined} />
      {done >= 1 && !solved && (
        <Button variant="primary" onClick={check}>
          {tr(lang, 'Tekshirish', 'Проверить')}
        </Button>
      )}
      {message && <div className={box.bad}>{message}</div>}
    </>
  );
};

const BENCHES: Record<KiberKind, React.FC<Props>> = {
  cipher: CipherBench,
  phish: PhishBench,
  dh: DhBench,
  rsa: RsaBench,
  risk: RiskBench,
};

export const KiberWorkspace = benchWorkspace<KiberMission>(BENCHES);
