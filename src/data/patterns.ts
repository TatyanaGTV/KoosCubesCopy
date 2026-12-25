import { BlockFace, GridSize, KohsPattern } from '../types/kohs';

export const FACE_ORDER: BlockFace[] = [
  'solid-white',
  'solid-red',
  'diag-tl',
  'diag-tr',
  'diag-br',
  'diag-bl',
];

export const DIAGONAL_ORDER: BlockFace[] = [
  'diag-tl',
  'diag-tr',
  'diag-br',
  'diag-bl',
];

export const FACE_LABELS: Record<BlockFace, string> = {
  'solid-white': 'Белая',
  'solid-red': 'Красная',
  'diag-tl': 'Диагональ ◤',
  'diag-tr': 'Диагональ ◥',
  'diag-br': 'Диагональ ◢',
  'diag-bl': 'Диагональ ◣',
};

export const FACE_SHORT_NAMES: Record<BlockFace, string> = {
  'solid-white': 'Белая',
  'solid-red': 'Красная',
  'diag-tl': 'Верх-лево',
  'diag-tr': 'Верх-право',
  'diag-br': 'Низ-право',
  'diag-bl': 'Низ-лево',
};

export function cycleFace(face: BlockFace, direction: 1 | -1 = 1): BlockFace {
  const idx = FACE_ORDER.indexOf(face);
  if (idx === -1) return FACE_ORDER[0];
  const next = (idx + direction + FACE_ORDER.length) % FACE_ORDER.length;
  return FACE_ORDER[next];
}

export function rotateFace(face: BlockFace, direction: 1 | -1 = 1): BlockFace {
  const diagIdx = DIAGONAL_ORDER.indexOf(face);
  if (diagIdx === -1) {
    return direction === 1 ? 'diag-tl' : 'diag-bl';
  }
  const next = (diagIdx + direction + DIAGONAL_ORDER.length) % DIAGONAL_ORDER.length;
  return DIAGONAL_ORDER[next];
}

const W: BlockFace = 'solid-white';
const R: BlockFace = 'solid-red';
const TL: BlockFace = 'diag-tl';
const TR: BlockFace = 'diag-tr';
const BR: BlockFace = 'diag-br';
const BL: BlockFace = 'diag-bl';

export const CLASSIC_PATTERNS: KohsPattern[] = [
  {
    id: 1,
    title: 'Две полосы',
    subtitle: 'Вводный образец из сплошных граней',
    size: 2,
    faces: [R, R, W, W],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: true,
    difficultyLabel: 'Базовый',
  },
  {
    id: 2,
    title: 'Шахматы',
    subtitle: 'Чередование красных и белых квадратов',
    size: 2,
    faces: [R, W, W, R],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: true,
    difficultyLabel: 'Базовый',
  },
  {
    id: 3,
    title: 'Красный угол',
    subtitle: 'Первое знакомство с диагональной гранью',
    size: 2,
    faces: [R, TL, TL, W],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: false,
    difficultyLabel: 'Базовый',
  },
  {
    id: 4,
    title: 'Диагональная лента',
    subtitle: 'Широкая полоса под углом сорок пять градусов',
    size: 2,
    faces: [BR, R, R, TL],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: false,
    difficultyLabel: 'Средний',
  },
  {
    id: 5,
    title: 'Ромб',
    subtitle: 'Симметричная фигура из четырёх диагоналей',
    size: 2,
    faces: [BR, BL, TR, TL],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: false,
    difficultyLabel: 'Средний',
  },
  {
    id: 6,
    title: 'Песочные часы',
    subtitle: 'Встречные треугольники с белым центром',
    size: 2,
    faces: [BL, BR, TL, TR],
    timeLimitSeconds: 60,
    maxPoints: 4,
    allowSecondAttempt: false,
    difficultyLabel: 'Средний',
  },
  {
    id: 7,
    title: 'Трёхполосная диагональ',
    subtitle: 'Переход к полю 3×3 из девяти кубиков',
    size: 3,
    faces: [R, TL, W, TL, W, BR, W, BR, R],
    timeLimitSeconds: 120,
    maxPoints: 7,
    allowSecondAttempt: false,
    speedTiers: [
      { maxSeconds: 40, points: 7 },
      { maxSeconds: 50, points: 6 },
      { maxSeconds: 75, points: 5 },
      { maxSeconds: 120, points: 4 },
    ],
    difficultyLabel: 'Повышенный',
  },
  {
    id: 8,
    title: 'Октагон',
    subtitle: 'Красный центр в белом восьмиугольнике',
    size: 3,
    faces: [TL, W, TR, W, R, W, BL, W, BR],
    timeLimitSeconds: 120,
    maxPoints: 7,
    allowSecondAttempt: false,
    speedTiers: [
      { maxSeconds: 45, points: 7 },
      { maxSeconds: 60, points: 6 },
      { maxSeconds: 90, points: 5 },
      { maxSeconds: 120, points: 4 },
    ],
    difficultyLabel: 'Повышенный',
  },
  {
    id: 9,
    title: 'Крепость',
    subtitle: 'Сплошное красное кольцо вокруг белого ядра',
    size: 3,
    faces: [BR, R, BL, R, W, R, TR, R, TL],
    timeLimitSeconds: 120,
    maxPoints: 7,
    allowSecondAttempt: false,
    speedTiers: [
      { maxSeconds: 55, points: 7 },
      { maxSeconds: 75, points: 6 },
      { maxSeconds: 100, points: 5 },
      { maxSeconds: 120, points: 4 },
    ],
    difficultyLabel: 'Высокий',
  },
  {
    id: 10,
    title: 'Вихрь',
    subtitle: 'Центральная симметрия без прямых границ',
    size: 3,
    faces: [BR, BL, TL, TR, W, BL, BR, TR, TL],
    timeLimitSeconds: 120,
    maxPoints: 7,
    allowSecondAttempt: false,
    speedTiers: [
      { maxSeconds: 65, points: 7 },
      { maxSeconds: 85, points: 6 },
      { maxSeconds: 105, points: 5 },
      { maxSeconds: 120, points: 4 },
    ],
    difficultyLabel: 'Высокий',
  },
];

export const MAX_TOTAL_POINTS = CLASSIC_PATTERNS.reduce(
  (sum, pattern) => sum + pattern.maxPoints,
  0
);

export function calculatePatternScore(
  pattern: KohsPattern,
  solved: boolean,
  elapsedSeconds: number,
  attempts: number
): number {
  if (!solved) return 0;

  if (pattern.allowSecondAttempt) {
    if (elapsedSeconds > pattern.timeLimitSeconds) return 0;
    return attempts === 1 ? 4 : 2;
  }

  if (elapsedSeconds > pattern.timeLimitSeconds) return 0;

  if (pattern.speedTiers && pattern.speedTiers.length > 0) {
    for (const tier of pattern.speedTiers) {
      if (elapsedSeconds <= tier.maxSeconds) {
        return tier.points;
      }
    }
    return 4;
  }

  return pattern.maxPoints;
}

export function isPatternMatch(board: BlockFace[], target: BlockFace[]): boolean {
  if (board.length !== target.length) return false;
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] !== target[i]) return false;
  }
  return true;
}

export function createEmptyBoard(size: GridSize): BlockFace[] {
  return Array.from({ length: size * size }, () => 'solid-white' as BlockFace);
}

export interface QualitativeEvaluation {
  label: string;
  summary: string;
  minRatio: number;
}

export function getQualitativeEvaluation(
  totalPoints: number,
  maxPoints: number
): QualitativeEvaluation {
  const ratio = maxPoints > 0 ? totalPoints / maxPoints : 0;

  if (ratio >= 0.85) {
    return {
      label: 'Высокий уровень',
      summary:
        'Уверенный зрительно-пространственный анализ, точное мысленное вращение фигур и высокая скорость сборки сложных узоров 3×3.',
      minRatio: 0.85,
    };
  }
  if (ratio >= 0.65) {
    return {
      label: 'Выше среднего',
      summary:
        'Хорошее пространственное конструирование. Задания с базовыми и средними образцами выполнены стабильно, возможны небольшие задержки на асимметричных диагоналях.',
      minRatio: 0.65,
    };
  }
  if (ratio >= 0.42) {
    return {
      label: 'Средний уровень',
      summary:
        'Устойчивое воспроизведение простых геометрических отношений. При переходе к матрицам 3×3 полезно сначала выделять опорные углы и линии симметрии.',
      minRatio: 0.42,
    };
  }
  return {
    label: 'Базовый уровень',
    summary:
      'Затруднения при мысленном разбиении целого узора на отдельные элементы. Используйте кнопку «Подсказка» для наглядного разбора границ кубиков.',
    minRatio: 0,
  };
}
