import React from 'react';
import {
  CLASSIC_PATTERNS,
  FACE_ORDER,
  FACE_SHORT_NAMES,
} from '../data/patterns';
import { CubeFaceSvg, PatternGridPreview } from './CubeFaceSvg';

interface GuideViewProps {
  onStartDiagnostic: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({ onStartDiagnostic }) => {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8 md:py-12">
      <div className="max-w-3xl pb-8 border-b border-[var(--border-hairline)]">
        <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
          Справка по методике · С. Коос (1923), адаптация Д. Векслера
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[var(--text-primary)] tracking-tight mb-4">
          Устройство теста «Кубики Кооса»
        </h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
          Методика оценивает зрительно-пространственный анализ и синтез, умение мысленно расчленять целостный геометрический образ на составные элементы, вращать фигуры и соотносить часть с целым.
        </p>
      </div>

      {/* Six Cube Faces */}
      <section className="py-10 border-b border-[var(--border-hairline)]">
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-2">
          Шесть граней одного кубика
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mb-6 max-w-2xl">
          В классическом наборе каждый кубик имеет две сплошные белые грани, две сплошные красные грани и две диагонально разделённые красно-белые грани. При повороте диагональной грани доступны четыре ориентации.
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 max-w-3xl">
          {FACE_ORDER.map((face, idx) => (
            <div key={face} className="text-center">
              <div className="aspect-square w-full rounded-md overflow-hidden border border-[var(--border-strong)] cube-bevel mb-2">
                <CubeFaceSvg face={face} />
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)]">
                {FACE_SHORT_NAMES[face]}
              </p>
              <p className="text-[11px] font-mono-num text-[var(--text-muted)]">
                клавиша {idx + 1}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring Table */}
      <section className="py-10 border-b border-[var(--border-hairline)]">
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-2">
          Система начисления баллов
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mb-6 max-w-2xl">
          Максимум за диагностическую серию из десяти образцов составляет 52 балла. Проверка выполняется вручную кнопкой «Проверить». При необходимости можно включить сетку-подсказку над образцом. В образцах 1–2 при неудаче даётся вторая попытка, а в сложных узорах 3×3 начисляется бонус за скорость.
        </p>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg overflow-x-auto max-w-4xl">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)]">
                <th className="py-3 px-4">Образцы</th>
                <th className="py-3 px-4">Размер</th>
                <th className="py-3 px-4">Лимит времени</th>
                <th className="py-3 px-4">Правила оценивания</th>
                <th className="py-3 px-4 text-right">Макс.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№1 – №2</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">2×2</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">60 сек</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">
                  1-я попытка: 4 балла · 2-я попытка: 2 балла
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  4
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№3 – №6</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">2×2</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">60 сек</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">
                  Одна попытка без бонуса за скорость
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  4
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№7</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">3×3</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">120 сек</td>
                <td className="py-3 px-4 font-mono-num text-xs text-[var(--text-secondary)]">
                  ≤40с → 7 · ≤50с → 6 · ≤75с → 5 · ≤120с → 4
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  7
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№8</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">3×3</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">120 сек</td>
                <td className="py-3 px-4 font-mono-num text-xs text-[var(--text-secondary)]">
                  ≤45с → 7 · ≤60с → 6 · ≤90с → 5 · ≤120с → 4
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  7
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№9</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">3×3</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">120 сек</td>
                <td className="py-3 px-4 font-mono-num text-xs text-[var(--text-secondary)]">
                  ≤55с → 7 · ≤75с → 6 · ≤100с → 5 · ≤120с → 4
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  7
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">№10</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">3×3</td>
                <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)]">120 сек</td>
                <td className="py-3 px-4 font-mono-num text-xs text-[var(--text-secondary)]">
                  ≤65с → 7 · ≤85с → 6 · ≤105с → 5 · ≤120с → 4
                </td>
                <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                  7
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Catalog of 10 Diagnostic Stimulus Cards */}
      <section className="py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Стимульные карточки диагностики
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Классическая последовательность из десяти образцов (2×2 и 3×3)
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="px-5 py-2 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Начать диагностику
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {CLASSIC_PATTERNS.map((pattern) => (
            <div
              key={pattern.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-3.5"
            >
              <div className="aspect-square w-full overflow-hidden border border-[var(--border-hairline)] mb-3">
                <PatternGridPreview
                  faces={pattern.faces}
                  size={pattern.size}
                  showGrid={false}
                  className="w-full h-full"
                />
              </div>
              <div className="flex items-baseline justify-between text-xs font-mono-num text-[var(--text-muted)]">
                <span>№{pattern.id}</span>
                <span>{pattern.timeLimitSeconds} с</span>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-0.5 truncate">
                {pattern.title}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {pattern.size}×{pattern.size} · {pattern.difficultyLabel}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
