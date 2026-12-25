import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Grid2x2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  CLASSIC_PATTERNS,
  FACE_ORDER,
  FACE_SHORT_NAMES,
  calculatePatternScore,
  createEmptyBoard,
  cycleFace,
  isPatternMatch,
  rotateFace,
} from '../data/patterns';
import {
  AssessmentProtocol,
  BlockFace,
  GridSize,
  PatternResult,
} from '../types/kohs';
import {
  playBlockClick,
  playBlockRotate,
  playMismatchTone,
  playSuccessChime,
  playTimeoutTone,
} from '../utils/sound';
import { formatDuration } from '../utils/storage';
import { CubeFaceSvg, PatternGridPreview } from './CubeFaceSvg';

interface WorkspaceViewProps {
  participantName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onFinishDiagnostic: (protocol: AssessmentProtocol) => void;
  onExit: () => void;
}

type RoundStatus = 'playing' | 'paused' | 'solved' | 'timeout' | 'skipped';

const DRAG_CELL_MIME = 'application/x-kohs-cell';
const DRAG_FACE_MIME = 'application/x-kohs-face';

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  participantName,
  soundEnabled,
  onToggleSound,
  onFinishDiagnostic,
  onExit,
}) => {
  const [patternIndex, setPatternIndex] = useState<number>(0);
  const [showHintGrid, setShowHintGrid] = useState<boolean>(false);

  const diagnosticPattern = CLASSIC_PATTERNS[patternIndex] || CLASSIC_PATTERNS[0];

  const [board, setBoard] = useState<BlockFace[]>(() =>
    createEmptyBoard(diagnosticPattern.size)
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [lastUpdatedIndex, setLastUpdatedIndex] = useState<number | null>(null);
  const [attempt, setAttempt] = useState<number>(1);
  const [moves, setMoves] = useState<number>(0);
  const [checkCount, setCheckCount] = useState<number>(0);
  const [mismatchCheckNumber, setMismatchCheckNumber] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [roundStatus, setRoundStatus] = useState<RoundStatus>('playing');
  const [results, setResults] = useState<PatternResult[]>([]);
  const [consecutiveFailures, setConsecutiveFailures] = useState<number>(0);
  const [dismissedStopPrompt, setDismissedStopPrompt] = useState<boolean>(false);
  const [dragSourceIndex, setDragSourceIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const tickRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const roundResolvedRef = useRef<boolean>(false);
  const boardRef = useRef<BlockFace[]>(board);
  const movesRef = useRef<number>(moves);
  const attemptRef = useRef<number>(attempt);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  useEffect(() => {
    attemptRef.current = attempt;
  }, [attempt]);

  const resetRoundState = useCallback((size: GridSize, nextAttempt = 1) => {
    setBoard(createEmptyBoard(size));
    setSelectedIndex(0);
    setLastUpdatedIndex(null);
    setAttempt(nextAttempt);
    setMoves(0);
    setCheckCount(0);
    setMismatchCheckNumber(null);
    setShowHintGrid(false);
    setElapsedMs(0);
    setRoundStatus('playing');
    setDragSourceIndex(null);
    setDragOverIndex(null);
    roundResolvedRef.current = false;
    lastFrameRef.current = performance.now();
  }, []);

  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const timeLimitSeconds = diagnosticPattern.timeLimitSeconds;
  const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
  const isTimeWarning =
    roundStatus === 'playing' && remainingSeconds <= 10 && remainingSeconds > 0;

  const recordDiagnosticOutcome = useCallback(
    (
      outcome: 'solved' | 'timeout' | 'skipped',
      finalBoardState: BlockFace[],
      exactSeconds: number,
      totalMoves: number,
      attemptNumber: number
    ) => {
      if (roundResolvedRef.current) return;
      roundResolvedRef.current = true;

      const solved = outcome === 'solved';
      const points = calculatePatternScore(
        diagnosticPattern,
        solved,
        exactSeconds,
        attemptNumber
      );

      if (!solved && diagnosticPattern.allowSecondAttempt && attemptNumber === 1) {
        setRoundStatus(outcome);
        playTimeoutTone(soundEnabled);
        return;
      }

      const newResult: PatternResult = {
        patternId: diagnosticPattern.id,
        patternTitle: diagnosticPattern.title,
        size: diagnosticPattern.size,
        solved,
        skipped: outcome === 'skipped',
        timedOut: outcome === 'timeout',
        attempts: attemptNumber,
        elapsedSeconds: exactSeconds,
        timeLimitSeconds: diagnosticPattern.timeLimitSeconds,
        moves: totalMoves,
        points,
        maxPoints: diagnosticPattern.maxPoints,
        finalFaces: [...finalBoardState],
      };

      setResults((prev) => {
        const filtered = prev.filter((item) => item.patternId !== diagnosticPattern.id);
        return [...filtered, newResult].sort((a, b) => a.patternId - b.patternId);
      });

      if (solved) {
        setConsecutiveFailures(0);
        playSuccessChime(soundEnabled);
      } else {
        setConsecutiveFailures((prev) => prev + 1);
        playTimeoutTone(soundEnabled);
      }

      setRoundStatus(outcome);
    },
    [diagnosticPattern, soundEnabled]
  );

  // Timer loop enforcing authentic Wechsler time limits per pattern
  useEffect(() => {
    if (roundStatus !== 'playing') {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      return;
    }

    lastFrameRef.current = performance.now();
    tickRef.current = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (
          next >= diagnosticPattern.timeLimitSeconds * 1000 &&
          !roundResolvedRef.current
        ) {
          window.setTimeout(() => {
            recordDiagnosticOutcome(
              'timeout',
              boardRef.current,
              diagnosticPattern.timeLimitSeconds,
              movesRef.current,
              attemptRef.current
            );
          }, 0);
          return diagnosticPattern.timeLimitSeconds * 1000;
        }
        return next;
      });
    }, 100);

    return () => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };
  }, [roundStatus, diagnosticPattern, recordDiagnosticOutcome]);

  const applyBoardUpdate = useCallback(
    (index: number, nextFace: BlockFace, isRotation = false) => {
      if (roundStatus !== 'playing') return;

      setSelectedIndex(index);
      setLastUpdatedIndex(index);
      setMismatchCheckNumber(null);

      if (isRotation) {
        playBlockRotate(soundEnabled);
      } else {
        playBlockClick(soundEnabled);
      }

      setMoves((prev) => prev + 1);
      setBoard((prev) => {
        const updated = [...prev];
        updated[index] = nextFace;
        return updated;
      });
    },
    [roundStatus, soundEnabled]
  );

  const swapBoardCells = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (roundStatus !== 'playing' || fromIndex === toIndex) return;
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= boardRef.current.length ||
        toIndex >= boardRef.current.length
      ) {
        return;
      }

      playBlockRotate(soundEnabled);
      setSelectedIndex(toIndex);
      setLastUpdatedIndex(toIndex);
      setMismatchCheckNumber(null);
      setMoves((prev) => prev + 1);

      setBoard((prev) => {
        const updated = [...prev];
        const temp = updated[fromIndex];
        updated[fromIndex] = updated[toIndex];
        updated[toIndex] = temp;
        return updated;
      });
    },
    [roundStatus, soundEnabled]
  );

  // Manual verification triggered explicitly by user
  const handleManualCheck = useCallback(() => {
    if (roundStatus !== 'playing') return;

    const currentBoard = boardRef.current;
    const isMatched = isPatternMatch(currentBoard, diagnosticPattern.faces);
    const nextCheckNumber = checkCount + 1;
    setCheckCount(nextCheckNumber);

    if (isMatched) {
      setMismatchCheckNumber(null);
      const exactSecs = Math.min(
        diagnosticPattern.timeLimitSeconds,
        Math.max(1, Math.round(elapsedMs / 1000))
      );
      recordDiagnosticOutcome(
        'solved',
        currentBoard,
        exactSecs,
        movesRef.current,
        attemptRef.current
      );
      return;
    }

    playMismatchTone(soundEnabled);
    setMismatchCheckNumber(nextCheckNumber);
  }, [
    roundStatus,
    diagnosticPattern,
    checkCount,
    elapsedMs,
    recordDiagnosticOutcome,
    soundEnabled,
  ]);

  const handleTileClick = (index: number) => {
    if (roundStatus !== 'playing') return;
    const nextFace = cycleFace(board[index], 1);
    applyBoardUpdate(index, nextFace, false);
  };

  const handleTileContextMenu = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    if (roundStatus !== 'playing') return;
    const nextFace = rotateFace(board[index], -1);
    applyBoardUpdate(index, nextFace, true);
  };

  const handlePaletteSelect = (face: BlockFace) => {
    if (roundStatus !== 'playing') return;
    applyBoardUpdate(selectedIndex, face, false);
  };

  const handleRotateSelected = useCallback(
    (direction: 1 | -1) => {
      if (roundStatus !== 'playing') return;
      const nextFace = rotateFace(board[selectedIndex], direction);
      applyBoardUpdate(selectedIndex, nextFace, true);
    },
    [roundStatus, board, selectedIndex, applyBoardUpdate]
  );

  const handleResetBoard = () => {
    if (roundStatus !== 'playing') return;
    playBlockClick(soundEnabled);
    setBoard(createEmptyBoard(diagnosticPattern.size));
    setMismatchCheckNumber(null);
    setMoves((prev) => prev + 1);
  };

  const handleSkipRound = () => {
    if (roundStatus !== 'playing') return;
    const exactSecs = Math.min(
      diagnosticPattern.timeLimitSeconds,
      Math.round(elapsedMs / 1000)
    );
    recordDiagnosticOutcome('skipped', board, exactSecs, moves, attempt);
  };

  const handleStartSecondAttempt = () => {
    resetRoundState(diagnosticPattern.size, 2);
  };

  const finalizeDiagnostic = useCallback(
    (stoppedByRule: boolean) => {
      const completedMap = new Map<number, PatternResult>();
      results.forEach((item) => completedMap.set(item.patternId, item));

      const fullResults: PatternResult[] = CLASSIC_PATTERNS.map((pattern) => {
        const existing = completedMap.get(pattern.id);
        if (existing) return existing;
        return {
          patternId: pattern.id,
          patternTitle: pattern.title,
          size: pattern.size,
          solved: false,
          skipped: true,
          timedOut: false,
          attempts: 0,
          elapsedSeconds: 0,
          timeLimitSeconds: pattern.timeLimitSeconds,
          moves: 0,
          points: 0,
          maxPoints: pattern.maxPoints,
          finalFaces: createEmptyBoard(pattern.size),
        };
      });

      const totalPoints = fullResults.reduce((sum, r) => sum + r.points, 0);
      const maxPoints = fullResults.reduce((sum, r) => sum + r.maxPoints, 0);
      const solvedCount = fullResults.filter((r) => r.solved).length;
      const totalSeconds = fullResults.reduce((sum, r) => sum + r.elapsedSeconds, 0);
      const totalMoves = fullResults.reduce((sum, r) => sum + r.moves, 0);

      const protocol: AssessmentProtocol = {
        id: `kohs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        participantName: participantName.trim(),
        completedAt: new Date().toISOString(),
        totalPoints,
        maxPoints,
        solvedCount,
        totalPatterns: CLASSIC_PATTERNS.length,
        totalSeconds,
        totalMoves,
        stoppedByRule,
        results: fullResults,
      };

      onFinishDiagnostic(protocol);
    },
    [results, participantName, onFinishDiagnostic]
  );

  const handleAdvanceDiagnostic = useCallback(() => {
    if (patternIndex >= CLASSIC_PATTERNS.length - 1) {
      finalizeDiagnostic(false);
      return;
    }
    const nextIdx = patternIndex + 1;
    setPatternIndex(nextIdx);
    resetRoundState(CLASSIC_PATTERNS[nextIdx].size, 1);
  }, [patternIndex, finalizeDiagnostic, resetRoundState]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (roundStatus === 'solved' || roundStatus === 'timeout' || roundStatus === 'skipped') {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (
            roundStatus !== 'solved' &&
            diagnosticPattern.allowSecondAttempt &&
            attempt === 1
          ) {
            handleStartSecondAttempt();
          } else {
            handleAdvanceDiagnostic();
          }
        }
        return;
      }

      if (roundStatus !== 'playing') return;

      const size = diagnosticPattern.size;
      const total = size * size;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleManualCheck();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % total);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + total) % total);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + size) % total);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - size + total) % total);
      } else if (e.key === ' ') {
        e.preventDefault();
        const nextFace = cycleFace(board[selectedIndex], 1);
        applyBoardUpdate(selectedIndex, nextFace, false);
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRotateSelected(1);
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        handleRotateSelected(-1);
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        e.preventDefault();
        const face = FACE_ORDER[Number(e.key) - 1];
        if (face) applyBoardUpdate(selectedIndex, face, false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    roundStatus,
    diagnosticPattern,
    attempt,
    board,
    selectedIndex,
    applyBoardUpdate,
    handleManualCheck,
    handleRotateSelected,
    handleAdvanceDiagnostic,
  ]);

  const earnedPointsThisRound = useMemo(() => {
    const exactSecs = Math.min(
      diagnosticPattern.timeLimitSeconds,
      Math.max(1, Math.round(elapsedMs / 1000))
    );
    return calculatePatternScore(
      diagnosticPattern,
      roundStatus === 'solved',
      exactSecs,
      attempt
    );
  }, [diagnosticPattern, roundStatus, elapsedMs, attempt]);

  const totalEarnedSoFar = useMemo(
    () => results.reduce((sum, r) => sum + r.points, 0),
    [results]
  );

  const showStopRuleBanner =
    consecutiveFailures >= 2 &&
    !dismissedStopPrompt &&
    (roundStatus === 'timeout' || roundStatus === 'skipped') &&
    patternIndex < CLASSIC_PATTERNS.length - 1;

  const canRetrySecondAttempt =
    diagnosticPattern.allowSecondAttempt &&
    attempt === 1 &&
    (roundStatus === 'timeout' || roundStatus === 'skipped');

  const timerRatio =
    timeLimitSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSeconds / timeLimitSeconds) * 100))
      : 0;

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-6 md:py-8">
      {/* Compact Session Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">
            Образец {patternIndex + 1} из {CLASSIC_PATTERNS.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            {totalEarnedSoFar} б.
          </span>
          {attempt === 2 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-xs font-medium text-[var(--status-warn)]">
                Попытка 2
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-1.5 font-mono-num text-sm font-medium ${
              isTimeWarning ? 'text-[var(--accent-red)]' : 'text-[var(--text-primary)]'
            }`}
            aria-live="polite"
            title="Оставшееся и общее время на образец"
          >
            <Clock className="w-4 h-4 text-[var(--text-muted)]" />
            <span>
              {formatDuration(remainingSeconds)}
              <span className="text-[var(--text-muted)] font-normal text-xs">
                {' '}
                / {formatDuration(timeLimitSeconds)}
              </span>
            </span>
          </div>

          <span className="hidden sm:inline text-xs font-mono-num text-[var(--text-muted)]">
            Ходов: {moves}
          </span>

          <div className="flex items-center gap-2">
            {(roundStatus === 'playing' || roundStatus === 'paused') && (
              <button
                type="button"
                onClick={() =>
                  setRoundStatus((prev) => (prev === 'playing' ? 'paused' : 'playing'))
                }
                title={roundStatus === 'paused' ? 'Продолжить' : 'Пауза'}
                aria-label={roundStatus === 'paused' ? 'Продолжить' : 'Пауза'}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                {roundStatus === 'paused' ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Выход
            </button>
          </div>
        </div>
      </div>

      {/* Diagnostic Progress Bar */}
      <div className="mb-7 space-y-2">
        <div className="flex items-center gap-1.5">
          {CLASSIC_PATTERNS.map((pattern, idx) => {
            const res = results.find((r) => r.patternId === pattern.id);
            const isCurrent = idx === patternIndex;
            let colorClass = 'bg-[var(--border-hairline)]';
            if (res?.solved) colorClass = 'bg-[var(--status-success)]';
            else if (res && !res.solved) colorClass = 'bg-[var(--accent-red)]/65';
            else if (isCurrent) colorClass = 'bg-[var(--text-primary)]';

            return (
              <div
                key={pattern.id}
                className={`h-1.5 flex-1 rounded-full transition-colors ${colorClass}`}
                title={`Образец ${pattern.id}: ${pattern.title}`}
              />
            );
          })}
        </div>

        <div className="h-0.5 w-full bg-[var(--border-hairline)] overflow-hidden rounded-full">
          <div
            className={`h-full transition-all duration-150 ${
              isTimeWarning ? 'bg-[var(--accent-red)]' : 'bg-[var(--text-secondary)]'
            }`}
            style={{ width: `${timerRatio}%` }}
          />
        </div>
      </div>

      {/* Main Two-Zone Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Zone: Stimulus Card */}
        <section className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Образец {diagnosticPattern.id}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {diagnosticPattern.size}×{diagnosticPattern.size} ·{' '}
                {diagnosticPattern.size * diagnosticPattern.size}{' '}
                {diagnosticPattern.size === 2 ? 'кубика' : 'кубиков'} · до{' '}
                {diagnosticPattern.maxPoints} б.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHintGrid((prev) => !prev)}
              aria-pressed={showHintGrid}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-red)] ${
                showHintGrid
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              Подсказка
            </button>
          </div>

          <div className="stimulus-card rounded-xl border border-[var(--border-hairline)] p-6 sm:p-8 flex items-center justify-center aspect-square">
            {roundStatus === 'paused' ? (
              <div className="text-center space-y-3">
                <Pause className="w-7 h-7 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Сессия на паузе
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Образец скрыт для точности замера
                </p>
              </div>
            ) : (
              <div className="w-full h-full max-w-[340px] max-h-[340px] overflow-hidden border border-[var(--border-hairline)]">
                <PatternGridPreview
                  faces={diagnosticPattern.faces}
                  size={diagnosticPattern.size}
                  showGrid={showHintGrid}
                  className="w-full h-full"
                />
              </div>
            )}
          </div>

          <p className="text-xs text-[var(--text-secondary)] mt-3 leading-relaxed">
            {diagnosticPattern.subtitle}
          </p>
        </section>

        {/* Right Zone: Flush Zero-Gap Interactive Wooden Tray */}
        <section className="lg:col-span-7 flex flex-col">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Рабочее поле
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Клик — сменить грань · Перетаскивание — поменять кубики местами · Правый клик — поворот
              </p>
            </div>
            <span className="text-xs font-mono-num text-[var(--text-muted)] shrink-0">
              Выбран: #{selectedIndex + 1}
            </span>
          </div>

          <div className="tray-surface rounded-xl p-5 sm:p-7 flex flex-col items-center justify-center">
            {roundStatus === 'paused' ? (
              <div className="aspect-square w-full max-w-[380px] flex flex-col items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setRoundStatus('playing')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Продолжить сборку
                </button>
              </div>
            ) : (
              <div
                className="grid w-full max-w-[380px] aspect-square overflow-hidden border border-[#AFA697] shadow-[0_6px_18px_-6px_rgba(28,27,25,0.28)] bg-[#FBF9F5]"
                style={{
                  gridTemplateColumns: `repeat(${diagnosticPattern.size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${diagnosticPattern.size}, minmax(0, 1fr))`,
                  gap: '0px',
                }}
                role="grid"
                aria-label="Интерактивное поле кубиков Кооса без зазоров"
              >
                {board.map((face, index) => {
                  const isSelected = index === selectedIndex && roundStatus === 'playing';
                  const isDragOver = index === dragOverIndex;
                  const isDragging = index === dragSourceIndex;
                  const isPop = index === lastUpdatedIndex;

                  let insetShadow = 'none';
                  if (isDragOver) {
                    insetShadow =
                      'inset 0 0 0 3px #C42525, inset 0 0 0 5px rgba(251, 249, 245, 0.9)';
                  } else if (isSelected) {
                    insetShadow =
                      'inset 0 0 0 2.5px #1C1B19, inset 0 0 0 4px rgba(251, 249, 245, 0.88)';
                  }

                  return (
                    <button
                      key={`${diagnosticPattern.size}-${index}`}
                      type="button"
                      draggable={roundStatus === 'playing'}
                      onClick={() => handleTileClick(index)}
                      onContextMenu={(e) => handleTileContextMenu(e, index)}
                      onFocus={() => setSelectedIndex(index)}
                      onDragStart={(e) => {
                        if (roundStatus !== 'playing') return;
                        setDragSourceIndex(index);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(DRAG_CELL_MIME, String(index));
                      }}
                      onDragEnd={() => {
                        setDragSourceIndex(null);
                        setDragOverIndex(null);
                      }}
                      onDragOver={(e) => {
                        if (roundStatus !== 'playing') return;
                        e.preventDefault();
                        if (dragOverIndex !== index) setDragOverIndex(index);
                      }}
                      onDragLeave={() => {
                        if (dragOverIndex === index) setDragOverIndex(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverIndex(null);
                        setDragSourceIndex(null);
                        if (roundStatus !== 'playing') return;

                        const cellData = e.dataTransfer.getData(DRAG_CELL_MIME);
                        if (cellData !== '') {
                          const fromIdx = Number(cellData);
                          if (!Number.isNaN(fromIdx)) {
                            swapBoardCells(fromIdx, index);
                          }
                          return;
                        }

                        const faceData = (e.dataTransfer.getData(DRAG_FACE_MIME) ||
                          e.dataTransfer.getData('text/plain')) as BlockFace;
                        if (FACE_ORDER.includes(faceData)) {
                          applyBoardUpdate(index, faceData, false);
                        }
                      }}
                      disabled={roundStatus !== 'playing'}
                      aria-label={`Кубик ${index + 1}, грань: ${FACE_SHORT_NAMES[face]}`}
                      className={`relative block w-full h-full aspect-square p-0 m-0 border-0 rounded-none overflow-hidden focus-visible:outline-none ${
                        isPop ? 'animate-cube-pop' : ''
                      } ${isDragging ? 'opacity-55' : 'opacity-100'} ${
                        roundStatus === 'playing'
                          ? 'cursor-grab active:cursor-grabbing'
                          : 'cursor-default'
                      }`}
                    >
                      <CubeFaceSvg face={face} />
                      {insetShadow !== 'none' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{ boxShadow: insetShadow }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6-Face Direct Picker, Rotation & Manual Check Toolbar */}
          {roundStatus === 'playing' && (
            <div className="mt-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--text-muted)] mr-1 hidden sm:inline">
                    Грани:
                  </span>
                  {FACE_ORDER.map((face, idx) => {
                    const isCurrentFace = board[selectedIndex] === face;
                    return (
                      <button
                        key={face}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'copy';
                          e.dataTransfer.setData(DRAG_FACE_MIME, face);
                          e.dataTransfer.setData('text/plain', face);
                        }}
                        onClick={() => handlePaletteSelect(face)}
                        title={`${FACE_SHORT_NAMES[face]} (клавиша ${idx + 1}) — можно перетащить на кубик`}
                        aria-label={`Выбрать грань ${FACE_SHORT_NAMES[face]}`}
                        className={`group relative h-11 w-11 rounded-md overflow-hidden border transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-red)] ${
                          isCurrentFace
                            ? 'border-[var(--text-primary)] ring-2 ring-[var(--text-primary)] ring-offset-1'
                            : 'border-[var(--border-strong)] hover:border-[var(--text-primary)]'
                        }`}
                      >
                        <CubeFaceSvg face={face} />
                        <span className="sr-only">{FACE_SHORT_NAMES[face]}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRotateSelected(-1)}
                    title="Повернуть против часовой стрелки (Q)"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Влево
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRotateSelected(1)}
                    title="Повернуть по часовой стрелке (E / R)"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Вправо
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleResetBoard}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Grid2x2 className="w-3.5 h-3.5" />
                    Сбросить поле
                  </button>

                  <button
                    type="button"
                    onClick={handleSkipRound}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    Пропустить
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleManualCheck}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-red)]"
                >
                  <Check className="w-4 h-4" />
                  Проверить
                </button>
              </div>
            </div>
          )}

          {/* Inline Manual Verification Mismatch Feedback */}
          {roundStatus === 'playing' && mismatchCheckNumber !== null && (
            <div
              className="mt-4 rounded-lg border border-[var(--accent-red)]/30 bg-[var(--accent-red-soft)] px-4 py-3 flex items-start gap-2.5"
              role="status"
              aria-live="polite"
            >
              <AlertCircle className="w-4 h-4 text-[var(--accent-red)] shrink-0 mt-0.5" />
              <p className="text-sm text-[var(--text-primary)]">
                <span className="font-semibold">Узор не совпадает с образцом.</span>{' '}
                <span className="text-[var(--text-secondary)]">
                  Проверка №{mismatchCheckNumber} — сверьте поворот граней и нажмите «Проверить» снова.
                </span>
              </p>
            </div>
          )}

          {/* Round Outcome Panel */}
          {(roundStatus === 'solved' ||
            roundStatus === 'timeout' ||
            roundStatus === 'skipped') && (
            <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {roundStatus === 'solved' ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--status-success)] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[var(--accent-red)] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {roundStatus === 'solved'
                        ? 'Образец собран верно'
                        : roundStatus === 'timeout'
                          ? 'Время вышло'
                          : 'Образец пропущен'}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                      Время:{' '}
                      <span className="font-mono-num font-medium text-[var(--text-primary)]">
                        {formatDuration(elapsedSeconds)}
                      </span>
                      {' · '}Ходов:{' '}
                      <span className="font-mono-num font-medium text-[var(--text-primary)]">
                        {moves}
                      </span>
                      {' · '}Проверок:{' '}
                      <span className="font-mono-num font-medium text-[var(--text-primary)]">
                        {checkCount}
                      </span>
                      {' · '}Начислено:{' '}
                      <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                        {earnedPointsThisRound} / {diagnosticPattern.maxPoints} б.
                      </span>
                    </p>
                    {canRetrySecondAttempt && (
                      <p className="text-xs text-[var(--status-warn)] mt-1.5">
                        Для базовых образцов 1 и 2 предусмотрена вторая попытка (до 2 баллов).
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {canRetrySecondAttempt && (
                    <button
                      type="button"
                      onClick={handleStartSecondAttempt}
                      className="px-5 py-2 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Попытка 2
                    </button>
                  )}

                  {!canRetrySecondAttempt ? (
                    <button
                      type="button"
                      onClick={handleAdvanceDiagnostic}
                      className="px-5 py-2 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {patternIndex >= CLASSIC_PATTERNS.length - 1
                        ? 'Показать протокол'
                        : 'Следующий образец'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAdvanceDiagnostic}
                      className="px-4 py-2 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Дальше без повтора
                    </button>
                  )}
                </div>
              </div>

              {showStopRuleBanner && (
                <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Два образца подряд не выполнены. В классическом варианте Векслера тест можно завершить по правилу стопа.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDismissedStopPrompt(true)}
                      className="px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Продолжить тест
                    </button>
                    <button
                      type="button"
                      onClick={() => finalizeDiagnostic(true)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] rounded-md cursor-pointer transition-colors"
                    >
                      Завершить по правилу стопа
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
