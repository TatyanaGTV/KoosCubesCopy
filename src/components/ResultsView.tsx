import React from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CLASSIC_PATTERNS, getQualitativeEvaluation } from '../data/patterns';
import { AssessmentProtocol } from '../types/kohs';
import {
  downloadProtocolCsv,
  formatDateRu,
  formatDuration,
} from '../utils/storage';
import { PatternGridPreview } from './CubeFaceSvg';

interface ResultsViewProps {
  protocol: AssessmentProtocol;
  onStartNewDiagnostic: () => void;
  onOpenHistory: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  protocol,
  onStartNewDiagnostic,
  onOpenHistory,
}) => {
  const evaluation = getQualitativeEvaluation(
    protocol.totalPoints,
    protocol.maxPoints
  );

  const solved2x2 = protocol.results.filter((r) => r.size === 2 && r.solved).length;
  const total2x2 = protocol.results.filter((r) => r.size === 2).length;
  const solved3x3 = protocol.results.filter((r) => r.size === 3 && r.solved).length;
  const total3x3 = protocol.results.filter((r) => r.size === 3).length;

  const avgSolvedSeconds =
    protocol.solvedCount > 0
      ? Math.round(
          protocol.results
            .filter((r) => r.solved)
            .reduce((sum, r) => sum + r.elapsedSeconds, 0) / protocol.solvedCount
        )
      : 0;

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8 md:py-12 print-container">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-7 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
            Протокол диагностики · {formatDateRu(protocol.completedAt)}
            {protocol.stoppedByRule ? ' · Завершено по правилу стопа' : ''}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[var(--text-primary)] tracking-tight">
            {protocol.participantName
              ? `Результаты: ${protocol.participantName}`
              : 'Результаты диагностики'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => downloadProtocolCsv(protocol)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Скачать CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Печать
          </button>
          <button
            type="button"
            onClick={onStartNewDiagnostic}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Пройти снова
          </button>
        </div>
      </div>

      {/* Primary Metrics Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs text-[var(--text-muted)] mb-1">Итоговый балл</p>
          <p className="font-mono-num text-3xl font-semibold text-[var(--text-primary)]">
            {protocol.totalPoints}
            <span className="text-base font-normal text-[var(--text-muted)]">
              {' '}
              / {protocol.maxPoints}
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs text-[var(--text-muted)] mb-1">Собрано образцов</p>
          <p className="font-mono-num text-3xl font-semibold text-[var(--text-primary)]">
            {protocol.solvedCount}
            <span className="text-base font-normal text-[var(--text-muted)]">
              {' '}
              / {protocol.totalPatterns}
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs text-[var(--text-muted)] mb-1">Общее время</p>
          <p className="font-mono-num text-3xl font-semibold text-[var(--text-primary)]">
            {formatDuration(protocol.totalSeconds)}
          </p>
        </div>

        <div>
          <p className="text-xs text-[var(--text-muted)] mb-1">Среднее на решённый</p>
          <p className="font-mono-num text-3xl font-semibold text-[var(--text-primary)]">
            {protocol.solvedCount > 0 ? formatDuration(avgSolvedSeconds) : '—'}
          </p>
        </div>
      </section>

      {/* Qualitative Profile */}
      <section className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 print-card">
          <p className="text-xs font-medium text-[var(--text-muted)] mb-1">
            Качественная интерпретация
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-2">
            {evaluation.label}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
            {evaluation.summary}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-4 pt-4 border-t border-[var(--border-hairline)]">
            Примечание: онлайн-прохождение носит ориентировочный характер. Стандартные возрастные оценки субтеста Векслера определяются при очном предъявлении с физическими кубиками.
          </p>
        </div>

        <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 print-card">
          <p className="text-xs font-medium text-[var(--text-muted)] mb-4">
            Точность по сложности
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex items-baseline justify-between text-sm mb-1.5">
                <span className="text-[var(--text-secondary)]">Поле 2×2 (образцы 1–6)</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                  {solved2x2} / {total2x2}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--text-primary)] rounded-full"
                  style={{ width: `${total2x2 > 0 ? (solved2x2 / total2x2) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between text-sm mb-1.5">
                <span className="text-[var(--text-secondary)]">Поле 3×3 (образцы 7–10)</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                  {solved3x3} / {total3x3}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-red)] rounded-full"
                  style={{ width: `${total3x3 > 0 ? (solved3x3 / total3x3) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-baseline justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Всего переключений граней</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {protocol.totalMoves}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Per-Pattern Detailed Breakdown Table */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Детализация по образцам
          </h2>
          <button
            type="button"
            onClick={onOpenHistory}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] cursor-pointer no-print"
          >
            Все протоколы
          </button>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg overflow-x-auto print-card">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)]">
                <th className="py-3 px-4">Образец</th>
                <th className="py-3 px-4">Схема</th>
                <th className="py-3 px-4">Статус</th>
                <th className="py-3 px-4 text-right">Попытки</th>
                <th className="py-3 px-4 text-right">Время</th>
                <th className="py-3 px-4 text-right">Ходы</th>
                <th className="py-3 px-4 text-right">Баллы</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
              {protocol.results.map((result) => {
                const pattern = CLASSIC_PATTERNS.find(
                  (p) => p.id === result.patternId
                );
                return (
                  <tr key={result.patternId} className="hover:bg-[var(--bg-canvas)]/50">
                    <td className="py-3 px-4">
                      <span className="font-mono-num text-xs text-[var(--text-muted)] mr-2">
                        №{result.patternId}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {result.patternTitle}
                      </span>
                      <span className="ml-2 text-xs font-mono-num text-[var(--text-muted)]">
                        {result.size}×{result.size}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {pattern && (
                          <div className="w-9 h-9 rounded-[3px] overflow-hidden border border-[var(--border-hairline)] shrink-0">
                            <PatternGridPreview
                              faces={pattern.faces}
                              size={pattern.size}
                              className="w-full h-full"
                            />
                          </div>
                        )}
                        {!result.solved && result.attempts > 0 && (
                          <div
                            className="w-9 h-9 rounded-[3px] overflow-hidden border border-[var(--accent-red)]/50 shrink-0 opacity-85"
                            title="Состояние поля в конце попытки"
                          >
                            <PatternGridPreview
                              faces={result.finalFaces}
                              size={result.size}
                              showGrid
                              className="w-full h-full"
                            />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {result.solved ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Верно
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-red)]">
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          {result.timedOut ? 'Время вышло' : 'Пропущено'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[var(--text-secondary)]">
                      {result.attempts || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[var(--text-primary)]">
                      {result.elapsedSeconds > 0
                        ? formatDuration(result.elapsedSeconds)
                        : '—'}
                      <span className="text-xs text-[var(--text-muted)]">
                        {' '}
                        / {formatDuration(result.timeLimitSeconds)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[var(--text-secondary)]">
                      {result.moves || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                      {result.points}
                      <span className="font-normal text-[var(--text-muted)]">
                        {' '}
                        / {result.maxPoints}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
