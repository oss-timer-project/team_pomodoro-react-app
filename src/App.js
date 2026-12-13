import './App.css';
import { useState, useEffect } from 'react';
import useSound from 'use-sound';
import Header from './components/Header/header';
import Controls from './components/Controls/controls';
import TimerDisplay from './components/TimerDisplay/timerdisplay';
import SubjectSelector from './components/SubjectSelector/SubjectSelector';
import useStudyTimes from './components/hook/useStudyTimes';
import SubjectDisplay from './page/subjectDisplay';
import timesUpSfx from './sounds/timesUp.mp3';

const durations = { pomo: 25, short: 5 };
const volume = 0;
const SUBJECTS_KEY = 'pomodoro.subjects';
const samplePet = { name: '콩이' };
const xpPerLevel = durations.pomo * 60;
const tabs = [
  ['records', '공부 기록'],
  ['timer', '타이머'],
  ['pokemon', '포켓몬 성장'],
];

function readSavedSubjects() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SUBJECTS_KEY));
    return Array.isArray(saved)
      ? saved.filter((subject) => typeof subject === 'string' && subject.trim()).map((subject) => subject.trim())
      : [];
  } catch {
    return [];
  }
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function KongiAvatar({ stage }) {
  return (
    <div className="kongi-avatar" data-stage={stage} aria-hidden="true">
      <span className="kongi-avatar__sprout" />
      {stage === 3 && <span className="kongi-avatar__flower">✿</span>}
      <span className="kongi-avatar__face" />
    </div>
  );
}

function App() {
  const [demo] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') !== '1') return null;

    const requestedLevel = params.get('level');
    if (['1', '2', '3'].includes(requestedLevel)) {
      return { initialXp: (Number(requestedLevel) - 1) * xpPerLevel, initialTab: 'pokemon' };
    }

    return { initialXp: xpPerLevel - 5, initialTab: 'timer' };
  });
  const [activeTab, setActiveTab] = useState(demo?.initialTab ?? 'timer');
  const [timerMode, setTimerMode] = useState('pomo');
  const [secondsLeft, setSecondsLeft] = useState(durations.pomo * 60);
  const [isActive, setIsActive] = useState(false);
  const [timesUp] = useSound(timesUpSfx, { volume });
  const { studyTimes, recordStudySecond } = useStudyTimes(demo?.initialXp ?? null);
  const [subjects, setSubjects] = useState(() => [
    ...new Set(['국어', '영어', '수학', ...readSavedSubjects(), ...studyTimes.keys()]),
  ]);
  const [selectedSubject, setSelectedSubject] = useState('국어');

  const addSubject = (name) => {
    if (!name) return;
    const availableSubjects = [...new Set([...subjects, ...readSavedSubjects()])];
    if (availableSubjects.includes(name)) {
      window.alert('이미 존재하는 과목입니다.');
      return;
    }
    const nextSubjects = [...availableSubjects, name];
    try {
      if (!demo) window.localStorage.setItem(SUBJECTS_KEY, JSON.stringify(nextSubjects));
    } catch {
      window.alert('이 브라우저에 과목을 저장할 수 없어요. 현재 화면에서만 추가됩니다.');
    }
    setSubjects(nextSubjects);
    setSelectedSubject(name);
  };

  const selectMode = (mode) => {
    setIsActive(false);
    setTimerMode(mode);
    setSecondsLeft(durations[mode] * 60);
  };

  useEffect(() => {
    if (!isActive) return;

    if (secondsLeft <= 0) {
      setIsActive(false);
      timesUp();
      return;
    }

    const timeout = setTimeout(() => {
      if (timerMode === 'pomo') recordStudySecond(selectedSubject);
      setSecondsLeft(secondsLeft - 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [isActive, secondsLeft, timesUp, timerMode, selectedSubject, recordStudySecond]);

  const totalStudySeconds = [...studyTimes.values()].reduce((total, seconds) => total + seconds, 0);
  const level = Math.floor(totalStudySeconds / xpPerLevel) + 1;
  const stage = Math.min(level, 3);
  const stageName = ['새싹', '잎사귀', '꽃'][stage - 1];
  const levelXp = totalStudySeconds % xpPerLevel;
  const duration = durations[timerMode] * 60;
  const nextMode = timerMode === 'pomo' ? 'short' : 'pomo';

  return (
    <div className="pomodoro-app">
      <header className="app-header">
        <Header title="Pomodoro" />
        {demo && <p>발표 모드 · 예시 기록에서 시작하며 이번 공부 시간은 저장되지 않아요.</p>}
      </header>

      <main className="app-main">
        {activeTab === 'timer' && (
          <section className="timer-layout" aria-labelledby="timer-title">
            <div className="panel timer-panel">
              <h2 id="timer-title">타이머</h2>
              <Controls timerMode={timerMode} durations={durations}
                onModeChange={selectMode} volume={volume} />
              <TimerDisplay
                percentage={secondsLeft / duration * 100}
                timeLeft={formatTime(secondsLeft)}
                isActive={isActive}
                setIsActive={setIsActive}
                buttonText={secondsLeft === duration ? '시작' : '계속하기'}
                volume={volume}
                onCompleteAction={() => selectMode(nextMode)}
                completeLabel={nextMode === 'short' ? '짧은 휴식으로 전환' : '집중으로 전환'}
                completeMessage={nextMode === 'short' ? '집중을 마쳤어요.' : '휴식을 마쳤어요.'}
              />
            </div>
            <aside className="timer-sidebar" aria-label="과목과 펫">
              <section className="panel subject-panel">
                <SubjectSelector subjects={subjects} selectedSubject={selectedSubject}
                  onSelect={setSelectedSubject} onAdd={addSubject} disabled={isActive} />
                <dl className="subject-total">
                  <dt>{selectedSubject} 누적 집중 시간</dt>
                  <dd>{formatTime(studyTimes.get(selectedSubject) ?? 0)}</dd>
                </dl>
              </section>
              <section className="panel pet-summary" aria-labelledby="pet-summary-title">
                <h2 id="pet-summary-title">내 펫</h2>
                <KongiAvatar stage={stage} />
                <p>{samplePet.name} · 레벨 {level}</p>
                <button type="button" onClick={() => setActiveTab('pokemon')}>성장 화면 열기</button>
              </section>
            </aside>
          </section>
        )}

        {activeTab === 'records' && <SubjectDisplay studyTimes={studyTimes} onOpenTimer={() => setActiveTab("timer")} />}

        {activeTab === 'pokemon' && (
          <section className="panel pokemon-panel" aria-labelledby="pokemon-title">
            <div className="pokemon-header">
              <h2 id="pokemon-title">포켓몬 성장</h2>
              <div className="pokedex-control">
                <button type="button" disabled aria-describedby="pokedex-status">도감</button>
                <span id="pokedex-status">준비 중</span>
              </div>
            </div>
            <div className="pokemon-layout">
              <section className="partner-slot" aria-labelledby="partner-title">
                <h3 className="section-heading" id="partner-title">내 파트너</h3>
                <KongiAvatar stage={stage} />
                <p>{samplePet.name} · 레벨 {level}</p>
                <p>성장 단계 · {stageName}</p>
              </section>
              <section aria-labelledby="growth-title">
                <h3 className="section-heading" id="growth-title">성장 현황</h3>
                <dl className="pokemon-details">
                  <div><dt>누적 집중 시간 (분:초)</dt><dd>{formatTime(totalStudySeconds)}</dd></div>
                  <div><dt>누적 경험치</dt><dd>{totalStudySeconds} XP</dd></div>
                  <div><dt>레벨</dt><dd>{level}</dd></div>
                  <div>
                    <dt><span id="growth-progress-label">다음 레벨 진행도</span></dt>
                    <dd><progress aria-labelledby="growth-progress-label" value={levelXp} max={xpPerLevel} /></dd>
                  </div>
                  <div><dt>다음 레벨까지 (분:초)</dt><dd>{formatTime(xpPerLevel - levelXp)}</dd></div>
                </dl>
                <p>집중 1초마다 1 XP, 누적 집중 25분마다 레벨이 올라가요.</p>
              </section>
            </div>
          </section>
        )}
      </main>
      <nav className="app-nav" aria-label="페이지 선택">
        {tabs.map(([id, label]) => (
          <button key={id} type="button"
            aria-current={activeTab === id ? 'page' : undefined}
            onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
