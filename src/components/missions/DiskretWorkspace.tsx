import React, { useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Language, tr } from '../../lib/i18n';
import { freeEdge } from '../../lib/diskretLab';
import {
  DiskretKind,
  DiskretMission,
  GATE_COLUMNS,
  GATE_ROWS,
  ROAD_DIST,
  ROAD_PATH,
  ROADS,
  STREETS,
  SURVEY,
  SURVEY_REGIONS,
} from '../../lib/diskretMissions';
import { StepRunner } from './AlgebraWorkspace';
import { box, HelpButtons, TaskCard, WorkspaceProps } from './shared';

// After this many wrong answers the solution can be opened
const TRIES = 3;

interface BenchProps {
  mission: DiskretMission;
  lang: Language;
  done: number; // steps finished
  onStep: (n: number) => void;
  onWrong: () => void;
  onSolved: () => void;
}

export const DiskretWorkspace: React.FC<WorkspaceProps<DiskretMission>> = ({ mission, lang, solved, onSolved }) => {
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(0);
  const Bench = BENCHES[mission.kind];
  return (
    <>
      <TaskCard lang={lang} task={mission.task} />
      <Bench mission={mission} lang={lang} done={done} onStep={setDone} onWrong={() => setTries((n) => n + 1)} onSolved={onSolved} />
      <HelpButtons lang={lang} hint={mission.hint} solution={mission.solution} tries={tries} need={TRIES} solved={solved} />
    </>
  );
};

const Steps: React.FC<BenchProps & { onAll?: () => void }> = ({ mission, lang, done, onStep, onWrong, onSolved, onAll }) => (
  <StepRunner steps={mission.steps} lang={lang} done={done} onStep={onStep} onWrong={onWrong} onAll={onAll ?? onSolved} />
);

// ---------------------------------------------------------------- 1. the survey on an Euler–Venn diagram
const VennBench: React.FC<BenchProps> = (props) => {
  const shown = props.done >= props.mission.steps.length;
  const r = SURVEY_REGIONS;
  const label = (x: number, y: number, n: number) => (
    <text x={x} y={y} fontSize="7" textAnchor="middle" fill="currentColor" fontWeight={700}>
      {shown ? n : '?'}
    </text>
  );
  return (
    <>
      <div className="rounded-2xl border border-border bg-card p-3 space-y-2">
        <div className="text-sm text-foreground space-y-0.5">
          <div>{tr(props.lang, `Jami so'ralgan: ${SURVEY.total} mijoz`, `Всего опрошено: ${SURVEY.total}`)}</div>
          {SURVEY.sets.map((s) => (
            <div key={s.name}>
              {s.name} — {s.label}: <span className="font-mono font-bold">{s.size}</span>
            </div>
          ))}
          <div className="pt-1 grid grid-cols-2 gap-x-3">
            {(
              [
                ['A ∩ B', SURVEY.ab],
                ['A ∩ C', SURVEY.ac],
                ['B ∩ C', SURVEY.bc],
                ['A ∩ B ∩ C', SURVEY.abc],
              ] as const
            ).map(([k, n]) => (
              <div key={k}>
                {k}: <span className="font-mono font-bold">{n}</span>
              </div>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 120 105" className="w-full max-w-xs mx-auto text-foreground" aria-label={tr(props.lang, 'Eyler–Venn diagrammasi', 'Диаграмма Эйлера–Венна')}>
          <rect x="1" y="1" width="118" height="103" rx="6" fill="none" stroke="currentColor" strokeOpacity="0.3" />
          <circle cx="44" cy="40" r="27" fill="#3b82f6" fillOpacity="0.18" stroke="#3b82f6" strokeWidth="0.8" />
          <circle cx="76" cy="40" r="27" fill="#10b981" fillOpacity="0.18" stroke="#10b981" strokeWidth="0.8" />
          <circle cx="60" cy="66" r="27" fill="#f59e0b" fillOpacity="0.18" stroke="#f59e0b" strokeWidth="0.8" />
          <text x="18" y="16" fontSize="7" fill="#3b82f6" fontWeight={700}>A</text>
          <text x="98" y="16" fontSize="7" fill="#10b981" fontWeight={700}>B</text>
          <text x="86" y="98" fontSize="7" fill="#f59e0b" fontWeight={700}>C</text>
          {label(34, 34, r.a)}
          {label(86, 34, r.b)}
          {label(60, 84, r.c)}
          {label(60, 30, r.ab)}
          {label(44, 64, r.ac)}
          {label(76, 64, r.bc)}
          {label(60, 52, r.abc)}
          {shown && (
            <text x="8" y="100" fontSize="6" fill="currentColor">
              {tr(props.lang, 'hech biri', 'ни одной')}: {SURVEY.total - Object.values(r).reduce((a, b) => a + b, 0)}
            </text>
          )}
        </svg>
      </div>
      <Steps {...props} />
    </>
  );
};

// ---------------------------------------------------------------- 2. the gate: the student fills the truth table
const LogicBench: React.FC<BenchProps> = ({ lang, onWrong, onSolved }) => {
  // null: not filled in yet
  const [cells, setCells] = useState<(number | null)[][]>(() => GATE_ROWS.map(() => GATE_COLUMNS.map(() => null)));
  // cells the last check found wrong; a cell loses its mark once the student changes it, the others keep theirs
  const [marked, setMarked] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState('');
  const right = (r: number, c: number) => cells[r][c] === GATE_COLUMNS[c].value(GATE_ROWS[r][0], GATE_ROWS[r][1], GATE_ROWS[r][2]);

  const toggle = (r: number, c: number) => {
    if (solved) return;
    setCells((all) => all.map((row, i) => (i === r ? row.map((v, j) => (j === c ? (v === 0 ? 1 : 0) : v)) : row)));
    setMarked((m) => m.filter((k) => k !== `${r}-${c}`));
  };
  const check = () => {
    const empty = cells.flat().filter((v) => v === null).length;
    if (empty) return setMessage(tr(lang, `Yana ${empty} ta katakcha bo'sh. Bosib 0 yoki 1 qo'ying.`, `Ещё ${empty} пустых клеток.`));
    const wrong = cells.flatMap((row, r) => row.map((_, c) => (right(r, c) ? '' : `${r}-${c}`))).filter(Boolean);
    setMarked(wrong);
    if (!wrong.length) {
      setMessage('');
      setSolved(true);
      return onSolved();
    }
    setMessage(tr(lang, `${wrong.length} ta katakcha noto'g'ri, ular qizil bilan belgilandi.`, `Неверных клеток: ${wrong.length}, они отмечены красным.`));
    onWrong();
  };

  const head = 'px-2 py-1.5 text-xs font-mono font-bold text-muted-foreground';
  return (
    <>
      <div className="rounded-2xl border border-border bg-card p-2 overflow-x-auto">
        <table className="mx-auto text-center">
          <thead>
            <tr>
              {['x', 'y', 'z'].map((v) => (
                <th key={v} className={head}>{v}</th>
              ))}
              {GATE_COLUMNS.map((c) => (
                <th key={c.label} className={`${head} text-primary`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GATE_ROWS.map((row, r) => (
              <tr key={r} className="border-t border-border">
                {row.map((v, i) => (
                  <td key={i} className="px-2 py-1 font-mono text-sm text-muted-foreground">{v}</td>
                ))}
                {GATE_COLUMNS.map((c, j) => {
                  const v = cells[r][j];
                  const bad = marked.includes(`${r}-${j}`);
                  return (
                    <td key={c.label} className="px-1 py-1">
                      <button
                        onClick={() => toggle(r, j)}
                        aria-label={`${c.label}, ${r + 1}-satr`}
                        className={`w-10 h-9 rounded-lg border font-mono text-sm font-bold ${
                          bad ? 'border-destructive bg-destructive/15 text-foreground' : solved ?'border-emerald-500/50 bg-emerald-500/15 text-foreground' : 'border-border bg-secondary text-foreground'
                        }`}
                      >
                        {v ?? '·'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!solved && (
        <Button variant="primary" onClick={check}>
          {tr(lang, 'Tekshirish', 'Проверить')}
        </Button>
      )}
      {message && <div className={box.bad}>{message}</div>}
    </>
  );
};

// ---------------------------------------------------------------- 3. counting
const CountBench: React.FC<BenchProps> = (props) => <Steps {...props} />;

// ---------------------------------------------------------------- maps for the graph missions
interface MapProps {
  at: Record<string, [number, number]>;
  edges: { a: string; b: string; text?: string; on?: boolean }[];
  marked?: (v: string) => boolean;
  note?: (v: string) => string | undefined;
  onPick?: (v: string) => void;
  label: string;
}

const CityMap: React.FC<MapProps> = ({ at, edges, marked, note, onPick, label }) => (
  <svg viewBox="-4 -4 108 112" className="w-full max-w-sm mx-auto rounded-xl bg-secondary/40 text-foreground" aria-label={label}>
    {edges.map(({ a, b, text, on }, i) => {
      const [x1, y1] = at[a];
      const [x2, y2] = at[b];
      return (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? '#10b981' : 'currentColor'} strokeOpacity={on ? 1 : 0.35} strokeWidth={on ? 2.2 : 1.2} strokeLinecap="round" />
          {text && (
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 1.5} fontSize="5" textAnchor="middle" fill="currentColor" fontWeight={700} paintOrder="stroke" stroke="hsl(var(--card))" strokeWidth="1.5">
              {text}
            </text>
          )}
        </g>
      );
    })}
    {Object.entries(at).map(([v, [x, y]]) => {
      const short = v.length === 1;
      return (
        <g key={v} onClick={onPick ? () => onPick(v) : undefined} className={onPick ? 'cursor-pointer' : undefined} role={onPick ? 'button' : undefined} aria-label={v}>
          <circle cx={x} cy={y} r="5.5" fill={marked?.(v) ? '#10b981' : 'hsl(var(--card))'} stroke="currentColor" strokeWidth="0.8" />
          <text x={x} y={short ? y + 2 : y + 11} fontSize={short ? 5.5 : 4.5} textAnchor="middle" fill="currentColor" fontWeight={700}>
            {v}
          </text>
          {note?.(v) && (
            // under the circles of the bottom row, where the roads come in from above
            <text x={x} y={y > 60 ? y + 10.5 : y - 7.5} fontSize="4.5" textAnchor="middle" fill="#f59e0b" fontWeight={700}>
              {note(v)}
            </text>
          )}
        </g>
      );
    })}
  </svg>
);

// ---------------------------------------------------------------- 4. the leaflets: the student walks an Euler trail
const EulerBench: React.FC<BenchProps> = (props) => {
  const { lang, done, onWrong, onSolved } = props;
  const [route, setRoute] = useState<string[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const all = used.length === STREETS.edges.length;
  const here = route[route.length - 1];

  const pick = (v: string) => {
    if (all) return;
    if (!here) {
      setRoute([v]);
      return setMessage('');
    }
    const e = freeEdge(STREETS.edges, used, here, v);
    if (e < 0)
      return setMessage(
        freeEdge(STREETS.edges, [], here, v) < 0
          ? tr(lang, `${here} va ${v} orasida ko'cha yo'q. Kulrang chiziq bilan ulangan chorrahani bosing.`, `Между ${here} и ${v} нет улицы.`)
          : tr(lang, `${here}–${v} ko'chasidan allaqachon o'tdingiz. Yashil ko'chalardan qayta o'tib bo'lmaydi.`, `Улица ${here}–${v} уже пройдена.`)
      );
    const nextUsed = [...used, e];
    setUsed(nextUsed);
    setRoute([...route, v]);
    if (nextUsed.length === STREETS.edges.length) {
      setMessage('');
      return onSolved();
    }
    const stuck = STREETS.vertices.every((w) => freeEdge(STREETS.edges, nextUsed, v, w) < 0);
    if (stuck) {
      setMessage(tr(lang, `Tiqilib qoldingiz: ${v} dan o'tilmagan ko'cha qolmadi, lekin ${STREETS.edges.length - nextUsed.length} ta ko'cha qoldi. Qaysi chorrahadan boshlash kerakligini o'ylang va qaytadan urinib ko'ring.`, 'Тупик: начните заново с другой вершины.'));
      onWrong();
    } else setMessage('');
  };
  const undo = () => {
    setRoute(route.slice(0, -1));
    setUsed(route.length > 1 ? used.slice(0, -1) : used);
    setMessage('');
  };
  const reset = () => {
    setRoute([]);
    setUsed([]);
    setMessage('');
  };

  return (
    <>
      <CityMap
        at={STREETS.at}
        edges={STREETS.edges.map(([a, b], i) => ({ a, b, on: used.includes(i) }))}
        marked={(v) => v === here}
        onPick={done >= 1 ? pick : undefined}
        label={tr(lang, 'mahalla xaritasi', 'карта района')}
      />
      {done < 1 ? (
        <Steps {...props} onAll={() => undefined} />
      ) : (
        <div className="rounded-2xl border border-border bg-card p-3 space-y-2.5">
          <div className="text-sm text-foreground">
            {route.length === 0
              ? tr(lang, "Qaysi chorrahadan boshlaysiz? Xaritada bosing.", 'С какого перекрёстка начнёте? Нажмите на карте.')
              : `${route.join(' → ')}`}
          </div>
          <div className="text-xs text-muted-foreground">
            {tr(lang, `O'tilgan ko'chalar: ${used.length} / ${STREETS.edges.length}`, `Пройдено улиц: ${used.length} / ${STREETS.edges.length}`)}
          </div>
          {!all && route.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" icon={<Undo2 size={14} />} onClick={undo}>{tr(lang, 'Orqaga', 'Отменить')}</Button>
              <Button variant="ghost" size="sm" icon={<RotateCcw size={14} />} onClick={reset}>{tr(lang, 'Qaytadan', 'Заново')}</Button>
            </div>
          )}
          {message && <div className={box.bad}>{message}</div>}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- 5. the urgent order: Dijkstra
const PathBench: React.FC<BenchProps> = (props) => {
  const { lang, done, mission } = props;
  const solved = done >= mission.steps.length;
  const onPath = (a: string, b: string) => solved && ROAD_PATH.some((v, i) => i > 0 && ((ROAD_PATH[i - 1] === a && v === b) || (ROAD_PATH[i - 1] === b && v === a)));
  return (
    <>
      <CityMap
        at={ROADS.at}
        edges={ROADS.edges.map(([a, b, w]) => ({ a, b, text: `${w}`, on: onPath(a, b) }))}
        marked={(v) => solved && ROAD_PATH.includes(v)}
        // the distances appear as the student finds them: A–D after step 1, the hospital after step 2
        note={(v) => (v === ROADS.start || (v === ROADS.goal ? done >= 2 : done >= 1) ? `${ROAD_DIST[v]}` : undefined)}
        label={tr(lang, "yo'llar xaritasi, daqiqalarda", 'карта дорог в минутах')}
      />
      <Steps {...props} />
    </>
  );
};

const BENCHES: Record<DiskretKind, React.FC<BenchProps>> = {
  venn: VennBench,
  logic: LogicBench,
  count: CountBench,
  euler: EulerBench,
  path: PathBench,
};
