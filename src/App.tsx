import { useState } from 'react';
import { GuideView } from './components/GuideView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { LandingView } from './components/LandingView';
import { ResultsView } from './components/ResultsView';
import { WorkspaceView } from './components/WorkspaceView';
import { AppView, AssessmentProtocol } from './types/kohs';
import {
  clearAllProtocols,
  deleteProtocol,
  loadProtocols,
  loadSoundPreference,
  saveProtocol,
  saveSoundPreference,
} from './utils/storage';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [sessionKey, setSessionKey] = useState<number>(0);
  const [participantName, setParticipantName] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadSoundPreference()
  );
  const [protocols, setProtocols] = useState<AssessmentProtocol[]>(() =>
    loadProtocols()
  );
  const [activeProtocol, setActiveProtocol] = useState<AssessmentProtocol | null>(
    null
  );

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundPreference(next);
      return next;
    });
  };

  const handleStartDiagnostic = () => {
    setSessionKey((prev) => prev + 1);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (targetView: AppView) => {
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishDiagnostic = (protocol: AssessmentProtocol) => {
    const updated = saveProtocol(protocol);
    setProtocols(updated);
    setActiveProtocol(protocol);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProtocol = (protocol: AssessmentProtocol) => {
    setActiveProtocol(protocol);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProtocol = (id: string) => {
    const updated = deleteProtocol(id);
    setProtocols(updated);
    if (activeProtocol?.id === id) {
      setActiveProtocol(null);
    }
  };

  const handleClearAll = () => {
    const updated = clearAllProtocols();
    setProtocols(updated);
    setActiveProtocol(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header
        activeView={view}
        onNavigate={handleNavigate}
        onStartDiagnostic={handleStartDiagnostic}
      />

      <div className="flex-1">
        {view === 'landing' && (
          <LandingView
            participantName={participantName}
            onChangeParticipantName={setParticipantName}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onStartDiagnostic={handleStartDiagnostic}
            onOpenGuide={() => handleNavigate('guide')}
            protocolCount={protocols.length}
            onOpenHistory={() => handleNavigate('history')}
          />
        )}

        {view === 'workspace' && (
          <WorkspaceView
            key={sessionKey}
            participantName={participantName}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onFinishDiagnostic={handleFinishDiagnostic}
            onExit={() => handleNavigate('landing')}
          />
        )}

        {view === 'results' && activeProtocol && (
          <ResultsView
            protocol={activeProtocol}
            onStartNewDiagnostic={handleStartDiagnostic}
            onOpenHistory={() => handleNavigate('history')}
          />
        )}

        {view === 'history' && (
          <HistoryView
            protocols={protocols}
            onSelectProtocol={handleSelectProtocol}
            onDeleteProtocol={handleDeleteProtocol}
            onClearAll={handleClearAll}
            onStartDiagnostic={handleStartDiagnostic}
          />
        )}

        {view === 'guide' && (
          <GuideView onStartDiagnostic={handleStartDiagnostic} />
        )}
      </div>
    </div>
  );
}
