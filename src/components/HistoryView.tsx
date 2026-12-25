import React, { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { AssessmentProtocol } from '../types/kohs';
import {
  downloadAllProtocolsCsv,
  formatDateRu,
  formatDuration,
} from '../utils/storage';

interface HistoryViewProps {
  protocols: AssessmentProtocol[];
  onSelectProtocol: (protocol: AssessmentProtocol) => void;
  onDeleteProtocol: (id: string) => void;
  onClearAll: () => void;
  onStartDiagnostic: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  protocols,
  onSelectProtocol,
  onDeleteProtocol,
  onClearAll,
  onStartDiagnostic,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)] tracking-tight">
            Архив протоколов
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Результаты сохраняются локально в этом браузере.
          </p>
        </div>

        {protocols.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadAllProtocolsCsv(protocols)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Экспорт CSV
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-red)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Очистить архив
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 bg-[var(--accent-red-soft)] px-3 py-1.5 rounded-md border border-[var(--accent-red)]/30">
                <span className="text-xs font-medium text-[var(--accent-red)]">
                  Удалить все?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-semibold text-[var(--accent-red)] underline underline-offset-2 cursor-pointer"
                >
                  Да
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {protocols.length === 0 ? (
        <div className="mt-10 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mb-2">
            Сохранённых протоколов пока нет
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
            Пройдите полную диагностическую серию из десяти образцов, чтобы получить развёрнутый протокол и сохранить его здесь.
          </p>
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer"
          >
            Начать диагностику
          </button>
        </div>
      ) : (
        <div className="mt-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)]">
                <th className="py-3 px-4">Дата и время</th>
                <th className="py-3 px-4">Испытуемый</th>
                <th className="py-3 px-4 text-right">Баллы</th>
                <th className="py-3 px-4 text-right">Собрано</th>
                <th className="py-3 px-4 text-right">Время</th>
                <th className="py-3 px-4 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
              {protocols.map((protocol) => (
                <tr
                  key={protocol.id}
                  className="hover:bg-[var(--bg-canvas)]/60 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono-num text-xs text-[var(--text-secondary)]">
                    {formatDateRu(protocol.completedAt)}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                    {protocol.participantName || 'Без имени'}
                    {protocol.stoppedByRule && (
                      <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                        · стоп
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                    {protocol.totalPoints}
                    <span className="font-normal text-[var(--text-muted)]">
                      {' '}
                      / {protocol.maxPoints}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-[var(--text-secondary)]">
                    {protocol.solvedCount} / {protocol.totalPatterns}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-[var(--text-secondary)]">
                    {formatDuration(protocol.totalSeconds)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProtocol(protocol)}
                        className="text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] hover:decoration-[var(--accent-red)] cursor-pointer"
                      >
                        Открыть
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProtocol(protocol.id)}
                        title="Удалить протокол"
                        aria-label="Удалить протокол"
                        className="text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};
