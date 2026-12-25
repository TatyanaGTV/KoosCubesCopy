export type BlockFace =
  | 'solid-white'
  | 'solid-red'
  | 'diag-tl'
  | 'diag-tr'
  | 'diag-br'
  | 'diag-bl';

export type GridSize = 2 | 3;

export type AppView = 'landing' | 'workspace' | 'results' | 'history' | 'guide';

export interface SpeedBonusTier {
  maxSeconds: number;
  points: number;
}

export type DifficultyLevel =
  | 'Базовый'
  | 'Средний'
  | 'Повышенный'
  | 'Высокий';

export interface KohsPattern {
  id: number;
  title: string;
  subtitle: string;
  size: GridSize;
  faces: BlockFace[];
  timeLimitSeconds: number;
  maxPoints: number;
  allowSecondAttempt: boolean;
  speedTiers?: SpeedBonusTier[];
  difficultyLabel: DifficultyLevel;
}

export interface PatternResult {
  patternId: number;
  patternTitle: string;
  size: GridSize;
  solved: boolean;
  skipped: boolean;
  timedOut: boolean;
  attempts: number;
  elapsedSeconds: number;
  timeLimitSeconds: number;
  moves: number;
  points: number;
  maxPoints: number;
  finalFaces: BlockFace[];
}

export interface AssessmentProtocol {
  id: string;
  participantName: string;
  note?: string;
  completedAt: string;
  totalPoints: number;
  maxPoints: number;
  solvedCount: number;
  totalPatterns: number;
  totalSeconds: number;
  totalMoves: number;
  stoppedByRule: boolean;
  results: PatternResult[];
}
