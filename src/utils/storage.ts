import { AssessmentProtocol } from '../types/kohs';

const STORAGE_KEY = 'kohs_protocols_v1';
const SOUND_KEY = 'kohs_sound_enabled';

export function loadProtocols(): AssessmentProtocol[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProtocol(protocol: AssessmentProtocol): AssessmentProtocol[] {
  const existing = loadProtocols();
  const next = [protocol, ...existing].slice(0, 100);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors gracefully
  }
  return next;
}

export function deleteProtocol(id: string): AssessmentProtocol[] {
  const existing = loadProtocols();
  const next = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearAllProtocols(): AssessmentProtocol[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function loadSoundPreference(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDateRu(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

function csvCell(value: string | number): string {
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
}

export function downloadProtocolCsv(protocol: AssessmentProtocol): void {
  const header = [
    'Образец',
    'Название',
    'Размер',
    'Статус',
    'Попытки',
    'Время (сек)',
    'Лимит (сек)',
    'Действия',
    'Баллы',
    'Макс. баллы',
  ];
  const rows = protocol.results.map((r) => [
    r.patternId,
    r.patternTitle,
    `${r.size}x${r.size}`,
    r.solved ? 'Решено' : r.timedOut ? 'Время вышло' : r.skipped ? 'Пропущено' : 'Не решено',
    r.attempts,
    r.elapsedSeconds,
    r.timeLimitSeconds,
    r.moves,
    r.points,
    r.maxPoints,
  ]);
  const summary = [
    '',
    `Итого (${protocol.participantName || 'Без имени'})`,
    '',
    `${protocol.solvedCount}/${protocol.totalPatterns}`,
    '',
    protocol.totalSeconds,
    '',
    protocol.totalMoves,
    protocol.totalPoints,
    protocol.maxPoints,
  ];
  const csv = [header, ...rows, summary]
    .map((row) => row.map(csvCell).join(';'))
    .join('\r\n');

  triggerCsvDownload(
    csv,
    `kohs-protocol-${protocol.completedAt.slice(0, 10)}.csv`
  );
}

export function downloadAllProtocolsCsv(protocols: AssessmentProtocol[]): void {
  const header = [
    'Дата',
    'Испытуемый',
    'Баллы',
    'Макс. баллы',
    'Решено',
    'Всего образцов',
    'Время (сек)',
    'Действия',
    'Правило стопа',
  ];
  const rows = protocols.map((p) => [
    formatDateRu(p.completedAt),
    p.participantName || 'Без имени',
    p.totalPoints,
    p.maxPoints,
    p.solvedCount,
    p.totalPatterns,
    p.totalSeconds,
    p.totalMoves,
    p.stoppedByRule ? 'Да' : 'Нет',
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(csvCell).join(';'))
    .join('\r\n');

  triggerCsvDownload(csv, 'kohs-protocols-archive.csv');
}

function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
