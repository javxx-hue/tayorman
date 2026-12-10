import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Button } from '../ui/Button';
import { Language, tr } from '../../lib/i18n';

// What every mission workspace gets from the mission page
export interface WorkspaceProps<M> {
  mission: M;
  lang: Language;
  solved: boolean;
  onSolved: () => void;
}

export const chip = 'px-2.5 py-1 rounded-lg border border-border bg-card text-xs font-mono text-foreground hover:bg-secondary active:translate-y-[1px]';
export const pick = (on: boolean) =>
  `px-3 py-1.5 rounded-xl text-xs font-bold border ${on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground border-border'}`;
export const box = {
  task: 'rounded-2xl border border-primary/40 bg-primary/5 p-4 space-y-3',
  hint: 'rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-foreground',
  bad: 'rounded-2xl bg-destructive/10 border border-destructive/30 p-3 text-sm text-foreground',
  good: 'rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-sm text-foreground',
};

export const TaskCard: React.FC<{ lang: Language; task: string; children?: React.ReactNode }> = ({ lang, task, children }) => (
  <div className={box.task}>
    <div className="text-xs font-bold text-primary">{tr(lang, 'Topshiriq', 'Задание')}</div>
    <p className="text-sm text-foreground leading-relaxed">{task}</p>
    {children}
  </div>
);

// Hint, then after enough tries the solution
export const HelpButtons: React.FC<{ lang: Language; hint: string; solution: string; tries: number; need: number; solved: boolean }> = ({ lang, hint, solution, tries, need, solved }) => {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {!showHint && (
          <Button variant="outline" icon={<Lightbulb size={14} />} onClick={() => setShowHint(true)}>
            {tr(lang, 'Yordam', 'Подсказка')}
          </Button>
        )}
        {tries >= need && !showSolution && !solved && (
          <Button variant="ghost" onClick={() => setShowSolution(true)}>{tr(lang, "Yechimni ko'rish", 'Показать решение')}</Button>
        )}
      </div>
      {showHint && <div className={box.hint}>{hint}</div>}
      {showSolution && (
        <div className="rounded-2xl border border-border bg-card p-3 space-y-2">
          <pre className="font-mono text-xs text-foreground whitespace-pre-wrap">{solution}</pre>
          <p className="text-xs text-muted-foreground">{tr(lang, "Uni o'zingiz bajarib, tekshirib ko'ring: qo'l bilan qilingani yaxshiroq eslab qolinadi.", 'Сделайте это сами и проверьте: так лучше запоминается.')}</p>
        </div>
      )}
    </>
  );
};

// What a mission's own workbench gets: how many of its steps are done, and the callbacks
export interface BenchProps<M> {
  mission: M;
  lang: Language;
  done: number;
  onStep: (n: number) => void;
  onWrong: () => void;
  onSolved: () => void;
}

// A workspace that shows the task, the bench of the mission's kind, then the hint and (after enough tries) the solution
export function benchWorkspace<M extends { kind: string; task: string; hint: string; solution: string }>(
  benches: Record<M['kind'], React.FC<BenchProps<M>>>,
  need = 3
): React.FC<WorkspaceProps<M>> {
  return function Workspace({ mission, lang, solved, onSolved }) {
    const [tries, setTries] = useState(0);
    const [done, setDone] = useState(0);
    const Bench: React.FC<BenchProps<M>> = benches[mission.kind as M['kind']];
    return (
      <>
        <TaskCard lang={lang} task={mission.task} />
        <Bench mission={mission} lang={lang} done={done} onStep={setDone} onWrong={() => setTries((n) => n + 1)} onSolved={onSolved} />
        <HelpButtons lang={lang} hint={mission.hint} solution={mission.solution} tries={tries} need={need} solved={solved} />
      </>
    );
  };
}

// One question with a few buttons; a wrong pick explains itself, the right one locks the buttons
export const Choice: React.FC<{ lang: Language; question: string; options: string[]; answer: number; wrong: string; onWrong: () => void; onRight: () => void }> = ({
  lang,
  question,
  options,
  answer,
  wrong,
  onWrong,
  onRight,
}) => {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === answer;
  const choose = (i: number) => {
    if (right) return;
    setPicked(i);
    if (i === answer) onRight();
    else onWrong();
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-3 space-y-2.5">
      <div className="text-sm font-semibold text-foreground">{question}</div>
      <div className="flex flex-col gap-2">
        {options.map((o, i) => (
          <button
            key={o}
            onClick={() => choose(i)}
            className={`text-left rounded-xl border px-3 py-2.5 text-sm text-foreground ${
              picked === i ? (right ? 'border-emerald-500/50 bg-emerald-500/15' : 'border-destructive bg-destructive/10') : 'border-border bg-secondary'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && !right && <div className={box.bad}>{wrong}</div>}
      {right && <div className={box.good}>{tr(lang, 'To‘g‘ri!', 'Верно!')}</div>}
    </div>
  );
};
