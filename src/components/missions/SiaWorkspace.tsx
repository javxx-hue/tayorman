import React, { useState } from 'react';
import { tr } from '../../lib/i18n';
import { dist2 } from '../../lib/siaLab';
import {
  FEATURE_MAP,
  FIT,
  K,
  LEARNED,
  NEIGHBOURS,
  NEURON,
  PARCEL,
  PARCEL_CLASS,
  PARCELS,
  POOLED,
  PREDICTED,
  ROUTE_SETS,
  ROUTES,
  SiaKind,
  SiaMission,
  TRIPS,
  uz,
} from '../../lib/siaMissions';
import { StepRunner } from './AlgebraWorkspace';
import { benchWorkspace, BenchProps, box, Choice } from './shared';

type Props = BenchProps<SiaMission>;

const Steps: React.FC<Props & { onAll?: () => void }> = ({ mission, lang, done, onStep, onWrong, onSolved, onAll }) => (
  <StepRunner steps={mission.steps} lang={lang} done={done} onStep={onStep} onWrong={onWrong} onAll={onAll ?? onSolved} />
);
const card = 'rounded-2xl border border-border bg-card p-3';
const good = 'text-emerald-600 dark:text-emerald-400 font-bold';

// ---------------------------------------------------------------- 1. the perceptron's inputs and weights
const NeuronBench: React.FC<Props> = (props) => {
  const learned = props.done >= 4;
  const weight = (now: number, before: number) => (learned && now !== before ? <span className={good}>{uz(now)}</span> : uz(before));
  const cell = 'px-2 py-1.5 font-mono text-sm text-foreground text-center';
  return (
    <>
      <div className={`${card} space-y-2 overflow-x-auto`}>
        <table className="w-full">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th className="text-left px-2 py-1 font-semibold">{tr(props.lang, 'Kirish', 'Вход')}</th>
              <th className="px-2 py-1 font-semibold">x, 1-b.</th>
              <th className="px-2 py-1 font-semibold">x, 2-b.</th>
              <th className="px-2 py-1 font-semibold">w</th>
            </tr>
          </thead>
          <tbody>
            {NEURON.inputs.map((name, i) => (
              <tr key={name} className="border-t border-border">
                <td className="px-2 py-1.5 text-xs text-foreground">{name}</td>
                <td className={cell}>{NEURON.orders[0][i]}</td>
                <td className={cell}>{NEURON.orders[1][i]}</td>
                <td className={cell}>{weight(LEARNED.w[i], NEURON.w[i])}</td>
              </tr>
            ))}
            <tr className="border-t border-border">
              <td className="px-2 py-1.5 text-xs text-foreground">{tr(props.lang, 'Siljish b', 'Смещение b')}</td>
              <td />
              <td />
              <td className={cell}>{weight(LEARNED.b, NEURON.b)}</td>
            </tr>
          </tbody>
        </table>
        <div className="text-xs text-muted-foreground space-y-0.5">
          <div className="font-mono">z = w₁x₁ + w₂x₂ + w₃x₃ + b</div>
          <div>{tr(props.lang, 'y = 1, agar z > 0; aks holda y = 0', 'y = 1, если z > 0; иначе y = 0')}</div>
          <div>{tr(props.lang, `2-buyurtmada dori bor, to‘g‘ri javob t = ${NEURON.target}. O‘qitish tezligi η = ${uz(NEURON.eta)}.`, `Во 2-м заказе лекарство: верный ответ t = ${NEURON.target}. η = ${uz(NEURON.eta)}.`)}</div>
        </div>
      </div>
      <Steps {...props} />
    </>
  );
};

// ---------------------------------------------------------------- 2. pooling: the student taps the biggest number of each block
const TINTS = ['bg-sky-500/15 border-sky-500/40', 'bg-emerald-500/15 border-emerald-500/40', 'bg-amber-500/15 border-amber-500/40', 'bg-fuchsia-500/15 border-fuchsia-500/40'];
const blockOf = (r: number, c: number) => Math.floor(r / 2) * 2 + Math.floor(c / 2);
const pooled = (blk: number) => POOLED[Math.floor(blk / 2)][blk % 2];

const PoolBench: React.FC<Props> = (props) => {
  const { lang, onWrong } = props;
  const [found, setFound] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const tap = (r: number, c: number) => {
    const blk = blockOf(r, c);
    if (found.includes(blk)) return;
    if (FEATURE_MAP[r][c] === pooled(blk)) {
      setFound([...found, blk]);
      return setMessage('');
    }
    setMessage(tr(lang, `${FEATURE_MAP[r][c]} bu blokdagi eng katta son emas. Shu rangdagi to‘rtta sonni solishtiring.`, `${FEATURE_MAP[r][c]} — не самое большое число блока.`));
    onWrong();
  };
  const tile = 'w-10 h-10 rounded-lg border flex items-center justify-center font-mono text-sm font-bold text-foreground';
  return (
    <>
      <div className={`${card} space-y-2`}>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="grid grid-cols-4 gap-1">
            {FEATURE_MAP.flatMap((row, r) =>
              row.map((v, c) => {
                const blk = blockOf(r, c);
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => tap(r, c)}
                    aria-label={`${r + 1}-qator, ${c + 1}-ustun: ${v}`}
                    className={`${tile} ${TINTS[blk]} ${found.includes(blk) && v === pooled(blk) ? 'ring-2 ring-emerald-500' : ''}`}
                  >
                    {v}
                  </button>
                );
              })
            )}
          </div>
          <span className="text-muted-foreground" aria-hidden>→</span>
          <div className="grid grid-cols-2 gap-1">
            {[0, 1, 2, 3].map((blk) => (
              <div key={blk} className={`${tile} ${TINTS[blk]}`}>{found.includes(blk) ? pooled(blk) : '?'}</div>
            ))}
          </div>
        </div>
        <div className="text-xs text-muted-foreground text-center">{tr(lang, `Topilgan bloklar: ${found.length} / 4`, `Найдено блоков: ${found.length} / 4`)}</div>
      </div>
      {message && <div className={box.bad}>{message}</div>}
      {found.length === 4 && <Steps {...props} />}
    </>
  );
};

// ---------------------------------------------------------------- 3. the trips on a chart, the line once found
const LineBench: React.FC<Props> = (props) => {
  const { lang, done } = props;
  const X = (x: number) => 10 + x * 13.5;
  const Y = (y: number) => 92 - y * 3.4;
  const line = (x: number) => FIT.a * x + FIT.b;
  return (
    <>
      <div className={`${card} space-y-2`}>
        <div className="text-sm text-foreground font-mono">
          <div>x, km: {TRIPS.x.join('  ')}</div>
          <div>y, {tr(lang, 'daq', 'мин')}: {TRIPS.y.join('  ')}</div>
        </div>
        <svg viewBox="0 0 112 100" className="w-full max-w-sm mx-auto rounded-xl bg-secondary/40 text-foreground" aria-label={tr(lang, 'masofa va vaqt grafigi', 'график расстояния и времени')}>
          <line x1={X(0)} y1={Y(0)} x2={X(7)} y2={Y(0)} stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.5" />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(25)} stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.5" />
          {[1, 2, 3, 4, 5, 6, 7].map((x) => (
            <text key={x} x={X(x)} y={Y(0) + 5} fontSize="4" textAnchor="middle" fill="currentColor" fillOpacity="0.6">{x}</text>
          ))}
          {[5, 10, 15, 20, 25].map((y) => (
            <text key={y} x={X(0) - 2} y={Y(y) + 1.4} fontSize="4" textAnchor="end" fill="currentColor" fillOpacity="0.6">{y}</text>
          ))}
          {done >= 2 && <line x1={X(0)} y1={Y(line(0))} x2={X(7)} y2={Y(line(7))} stroke="#10b981" strokeWidth="0.9" />}
          {TRIPS.x.map((x, i) => (
            <circle key={x} cx={X(x)} cy={Y(TRIPS.y[i])} r="1.8" fill="#3b82f6" />
          ))}
          {done >= 3 && (
            <>
              <circle cx={X(TRIPS.ask)} cy={Y(PREDICTED)} r="2.2" fill="#f59e0b" />
              <text x={X(TRIPS.ask)} y={Y(PREDICTED) - 4} fontSize="4.5" textAnchor="middle" fill="#f59e0b" fontWeight={700}>{uz(PREDICTED)}</text>
            </>
          )}
        </svg>
      </div>
      <Steps {...props} />
    </>
  );
};

// ---------------------------------------------------------------- 4. k-NN: the student taps the nearest parcels
const KnnBench: React.FC<Props> = (props) => {
  const { lang, done, onWrong, onSolved } = props;
  const [picks, setPicks] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const X = (x: number) => 5 + x * 10;
  const Y = (y: number) => 105 - y * 10;
  const tap = (i: number) => {
    if (done < 1 || picks.includes(i) || picks.length === K) return;
    if (NEIGHBOURS.includes(PARCELS[i])) {
      setPicks([...picks, i]);
      return setMessage('');
    }
    const d2 = dist2(PARCELS[i].at, PARCEL);
    setMessage(tr(lang, `Bu posilka uzoqroq: d = √${d2} ≈ ${uz(Math.round(Math.sqrt(d2) * 10) / 10)}. P ga yaqinroqlarini toping.`, `Эта посылка дальше: d = √${d2}.`));
    onWrong();
  };
  return (
    <>
      <div className={`${card} space-y-2`}>
        <svg viewBox="0 0 110 110" className="w-full max-w-sm mx-auto rounded-xl bg-secondary/40 text-foreground" aria-label={tr(lang, 'posilkalar grafigi', 'график посылок')}>
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v} stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.4">
              <line x1={X(v)} y1={Y(0)} x2={X(v)} y2={Y(10)} />
              <line x1={X(0)} y1={Y(v)} x2={X(10)} y2={Y(v)} />
            </g>
          ))}
          {[2, 4, 6, 8].map((v) => (
            <g key={v} fontSize="3.5" fill="currentColor" fillOpacity="0.6">
              <text x={X(v)} y={Y(0) + 4} textAnchor="middle">{v}</text>
              <text x={X(0) - 1.5} y={Y(v) + 1.2} textAnchor="end">{v}</text>
            </g>
          ))}
          {picks.map((i) => (
            <line key={i} x1={X(PARCEL[0])} y1={Y(PARCEL[1])} x2={X(PARCELS[i].at[0])} y2={Y(PARCELS[i].at[1])} stroke="#10b981" strokeWidth="0.7" strokeDasharray="2 1.5" />
          ))}
          {PARCELS.map((p, i) => {
            const [x, y] = [X(p.at[0]), Y(p.at[1])];
            return (
              <g key={i} onClick={() => tap(i)} className={done >= 1 ? 'cursor-pointer' : undefined} role="button" aria-label={`${p.cls} (${p.at.join('; ')})`}>
                <circle cx={x} cy={y} r="5" fill="transparent" />
                {picks.includes(i) && <circle cx={x} cy={y} r="4.2" fill="none" stroke="#10b981" strokeWidth="1" />}
                {p.cls === 'Velo' ? <circle cx={x} cy={y} r="2.4" fill="#3b82f6" /> : <rect x={x - 2.3} y={y - 2.3} width="4.6" height="4.6" fill="#f59e0b" />}
              </g>
            );
          })}
          <text x={X(PARCEL[0])} y={Y(PARCEL[1]) + 2.8} fontSize="8" textAnchor="middle" fill="currentColor">★</text>
          <text x={X(PARCEL[0]) + 4} y={Y(PARCEL[1]) + 6} fontSize="4" fill="currentColor" fontWeight={700}>P</text>
        </svg>
        <div className="flex flex-wrap justify-center gap-x-4 text-xs text-muted-foreground">
          <span><span className="text-sky-500">●</span> Velo</span>
          <span><span className="text-amber-500">■</span> {tr(lang, 'Mashina', 'Машина')}</span>
          <span>★ {tr(lang, 'yangi posilka', 'новая посылка')}</span>
        </div>
        {done >= 1 && (
          <div className="text-sm text-foreground text-center">
            {tr(lang, `P ga eng yaqin ${K} ta posilkani bosing: ${picks.length} / ${K}`, `Нажмите ${K} ближайшие посылки: ${picks.length} / ${K}`)}
          </div>
        )}
      </div>
      <Steps {...props} onAll={() => undefined} />
      {message && <div className={box.bad}>{message}</div>}
      {picks.length === K && (
        <Choice
          lang={lang}
          question={tr(lang, `k = ${K}: yangi posilkani kim olib ketadi?`, `k = ${K}: кто повезёт посылку?`)}
          options={['Velo', 'Mashina']}
          answer={PARCEL_CLASS === 'Velo' ? 0 : 1}
          wrong={tr(lang, 'Qo‘shnilarni sanang: qaysi belgi ko‘p?', 'Посчитайте соседей: каких больше?')}
          onWrong={onWrong}
          onRight={onSolved}
        />
      )}
    </>
  );
};

// ---------------------------------------------------------------- 5. fuzzy sets: the rows appear as the student finds them
const FuzzyBench: React.FC<Props> = (props) => {
  const { done } = props;
  const rows: [string, number[], boolean][] = [
    ['A: tez', ROUTES.fast, true],
    ['B: xavfsiz', ROUTES.safe, true],
    ['A∪B', ROUTE_SETS.union, done >= 1],
    ['A∩B', ROUTE_SETS.both, done >= 2],
    ['A′', ROUTE_SETS.notFast, done >= 3],
  ];
  const best = done >= 4 ? ROUTE_SETS.both.indexOf(Math.max(...ROUTE_SETS.both)) : -1;
  return (
    <>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-center">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th className="text-left px-2 py-1 font-semibold">μ</th>
              {[1, 2, 3].map((n) => (
                <th key={n} className={`px-2 py-1 font-semibold ${best === n - 1 ? good : ''}`}>{n}-marshrut</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, values, shown]) => (
              <tr key={name} className="border-t border-border">
                <td className="text-left px-2 py-1.5 text-xs text-foreground whitespace-nowrap">{name}</td>
                {values.map((v, i) => (
                  <td key={i} className={`px-2 py-1.5 font-mono text-sm text-foreground ${best === i ? 'bg-emerald-500/15' : ''}`}>{shown ? uz(v) : '?'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Steps {...props} />
    </>
  );
};

const BENCHES: Record<SiaKind, React.FC<Props>> = {
  neuron: NeuronBench,
  pool: PoolBench,
  line: LineBench,
  knn: KnnBench,
  fuzzy: FuzzyBench,
};

export const SiaWorkspace = benchWorkspace<SiaMission>(BENCHES);
