import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CLASSIC_PATTERNS, MAX_TOTAL_POINTS } from '../data/patterns';
import { PatternGridPreview } from './CubeFaceSvg';

interface LandingViewProps {
  participantName: string;
  onChangeParticipantName: (name: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartDiagnostic: () => void;
  onOpenGuide: () => void;
  protocolCount: number;
  onOpenHistory: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/kohs_wooden_blocks_hero_1798112770200.jpg';

export const LandingView: React.FC<LandingViewProps> = ({
  participantName,
  onChangeParticipantName,
  soundEnabled,
  onToggleSound,
  onStartDiagnostic,
  onOpenGuide,
  protocolCount,
  onOpenHistory,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10 md:py-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-[var(--text-muted)] tracking-wide mb-4">
            Субтест Векслера · Наглядно-действенное мышление
          </p>

          <h1
            className="font-display font-semibold text-[var(--text-primary)] leading-[1.12] tracking-tight mb-5"
            style={{
              fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)',
              textWrap: 'balance',
            }}
          >
            Пространственный интеллект в десяти образцах
          </h1>

          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-[54ch] mb-8">
            Перетаскивайте красно-белые кубики и поворачивайте грани, собирая узоры вплотную друг к другу. Классическая диагностическая серия с таймером, ручной проверкой выполнения, сеткой-подсказкой и сохранением протоколов.
          </p>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 mb-6 max-w-lg">
            <div className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="participant-name"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                >
                  Имя испытуемого для протокола (необязательно)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="participant-name"
                    type="text"
                    value={participantName}
                    onChange={(e) => onChangeParticipantName(e.target.value)}
                    placeholder="Например: Анна М."
                    maxLength={60}
                    className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-red)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-red)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={onToggleSound}
                    title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
                    aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
                    className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onStartDiagnostic}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-red)]"
                >
                  Начать диагностику
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
            <button
              type="button"
              onClick={onOpenGuide}
              className="hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] cursor-pointer transition-colors"
            >
              Правила и таблица баллов
            </button>
            {protocolCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] cursor-pointer transition-colors"
                >
                  Сохранённые протоколы ({protocolCount})
                </button>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-tray)] flex items-center justify-center min-h-[320px]">
            {!imageError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Деревянные красно-белые кубики Кооса на льняном столе"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="p-10 w-full flex flex-col items-center justify-center gap-6">
                <div className="w-56 h-56 shadow-md rounded-sm overflow-hidden border border-[var(--border-strong)]">
                  <PatternGridPreview
                    faces={CLASSIC_PATTERNS[6].faces}
                    size={3}
                    showGrid
                    className="w-full h-full"
                  />
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Образец 7 · Трёхполосная диагональ (3×3)
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-14 pt-8 border-t border-[var(--border-hairline)] grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <p className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            {CLASSIC_PATTERNS.length}
          </p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            классических образцов по возрастанию сложности
          </p>
        </div>
        <div>
          <p className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            2×2 и 3×3
          </p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            сплошная сборка без зазоров между кубиками
          </p>
        </div>
        <div>
          <p className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            60–120 с
          </p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            таймер прохождения и ручная проверка
          </p>
        </div>
        <div>
          <p className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            до {MAX_TOTAL_POINTS}
          </p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            баллов с сохранением протокола в CSV и печати
          </p>
        </div>
      </section>

      <section className="mt-14 pt-10 border-t border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Образцы диагностической серии
          </h2>
          <button
            type="button"
            onClick={onOpenGuide}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] cursor-pointer transition-colors"
          >
            Правила и система оценивания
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
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-mono-num text-[var(--text-muted)]">
                  №{pattern.id}
                </span>
                <span className="text-xs font-mono-num text-[var(--text-muted)]">
                  {pattern.size}×{pattern.size}
                </span>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] truncate mt-0.5">
                {pattern.title}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
