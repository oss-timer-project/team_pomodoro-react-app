import './App.css';
import { useState, useEffect } from 'react';
import useSound from 'use-sound';
import Header from './components/Header/header';
import Controls from './components/Controls/controls';
import TimerDisplay from './components/TimerDisplay/timerdisplay';
import SubjectSelector from './components/SubjectSelector/SubjectSelector';
import useStudyTimes from './components/hook/useStudyTimes';
import SubjectDisplay from './page/subjectDisplay';
import PetPage from './pages/PetPage';
import PetDisplay from './components/PetDisplay/PetDisplay';
import { usePetRoster } from './hooks/usePetRoster';
import { calculateRosterPetGrowth, getFamilyById, PET_GROWTH_SECONDS } from './utils/pokemonGrowth';
import { getPokemonArtworkUrl, GROWTH_GOALS_MINUTES } from './data/pokemonFamilies';
import timesUpSfx from './sounds/timesUp.mp3';

const durations = { pomo: 25, short: 5 };
const volume = 0;
const SUBJECTS_KEY = 'pomodoro.subjects';
const STARTED_KEY = 'pomodoro.started';
const DEFAULT_SUBJECTS = ['국어', '영어', '수학'];
const tabs = [
  ['records', '공부 기록'],
  ['timer', '타이머'],
  ['pokemon', '포켓몬 성장'],
];

function readSubjectNames(value) {
  return Array.isArray(value)
    ? value.filter((name) => typeof name === 'string' && name.trim()).map((name) => name.trim())
    : [];
}

function readSubjectPreferences() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SUBJECTS_KEY));
    return {
      added: readSubjectNames(Array.isArray(saved) ? saved : saved?.added),
      removed: readSubjectNames(saved?.removed),
    };
  } catch {
    return { added: [], removed: [] };
  }
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function WelcomeScreen({ partner, onStart, isDemo }) {
  return (
    <main className="pomodoro-app welcome-screen" aria-labelledby="welcome-title">
      <div className="welcome-content">
        <h1 id="welcome-title">공부한 만큼, 파트너가 자라요.</h1>
        <img className="welcome-partner" src={getPokemonArtworkUrl(partner.id)}
          alt={partner.name} width="128" height="128" />
        <ol className="welcome-goals" aria-label="펫 성장 목표">
          {GROWTH_GOALS_MINUTES.map((minutes, index) => (
            <li key={minutes}><strong>{minutes}분</strong><span>{['첫 목표', '진화', '최종 진화'][index]}</span></li>
          ))}
        </ol>
        <p>여러 과목의 집중 시간이 한 펫의 성장에 합쳐져요.</p>
        <p>최종 진화하면 새 파트너를 고를 티켓을 받아요.</p>
        <button type="button" onClick={onStart}>{isDemo ? '시연 시작하기' : '공부 시작하기'}</button>
      </div>
    </main>
  );
}

function App() {
  const demo = ['/demo', '/demo/'].includes(window.location.pathname);
  const [activeTab, setActiveTab] = useState('timer');
  const [timerMode, setTimerMode] = useState('pomo');
  const [secondsLeft, setSecondsLeft] = useState(durations.pomo * 60);
  const [isActive, setIsActive] = useState(false);
  const [timesUp] = useSound(timesUpSfx, { volume });
  const { studyTimes, recordStudySecond, adjustDemoStudyTime } = useStudyTimes({ demo });
  const [hasStarted, setHasStarted] = useState(() => {
    if (demo) return false;
    if (studyTimes.size > 0) return true;
    try {
      return window.localStorage.getItem(STARTED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [subjectPreferences, setSubjectPreferences] = useState(readSubjectPreferences);
  const subjects = [...new Set([...DEFAULT_SUBJECTS, ...subjectPreferences.added, ...studyTimes.keys()])]
    .filter((subject) => !subjectPreferences.removed.includes(subject));
  const [selectedSubject, setSelectedSubject] = useState(() => subjects[0]);

  const saveSubjectPreferences = (preferences) => {
    try {
      if (!demo) window.localStorage.setItem(SUBJECTS_KEY, JSON.stringify(preferences));
    } catch {
      window.alert('과목 변경을 저장할 수 없어 현재 화면에만 적용합니다.');
    }
    setSubjectPreferences(preferences);
  };

  const addSubject = (name) => {
    if (!name) return;
    if (subjects.includes(name)) {
      window.alert('이미 존재하는 과목입니다.');
      return;
    }
    saveSubjectPreferences({
      added: [...new Set([...subjectPreferences.added, name])],
      removed: subjectPreferences.removed.filter((subject) => subject !== name),
    });
    setSelectedSubject(name);
  };

  const removeSubject = () => {
    if (isActive || subjects.length <= 1) return;
    saveSubjectPreferences({
      added: subjectPreferences.added.filter((subject) => subject !== selectedSubject),
      removed: [...subjectPreferences.removed, selectedSubject],
    });
    setSelectedSubject(subjects.find((subject) => subject !== selectedSubject));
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
  const { roster, hasTicket, addPet } = usePetRoster(totalStudySeconds, { persist: !demo });
  const petGrowth = calculateRosterPetGrowth(roster, roster.length - 1, totalStudySeconds);
  const duration = durations[timerMode] * 60;
  const nextMode = timerMode === 'pomo' ? 'short' : 'pomo';

  if (!hasStarted) {
    return (
      <WelcomeScreen partner={getFamilyById(roster[0]).stages[0]} isDemo={demo} onStart={() => {
        if (demo) {
          setActiveTab('pokemon');
          setHasStarted(true);
          return;
        }
        try {
          window.localStorage.setItem(STARTED_KEY, '1');
        } catch {
          // The user can still continue if storage is unavailable.
        }
        setHasStarted(true);
      }} />
    );
  }

  return (
    <div className="pomodoro-app">
      <header className="app-header">
        <Header title="Pomodoro" />
        {demo && <p>발표 모드 · 이 화면에서 바꾼 시간은 저장되지 않아요.</p>}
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
                  onSelect={setSelectedSubject} onAdd={addSubject} onRemove={removeSubject} disabled={isActive} />
                <dl className="subject-total">
                  <dt>{selectedSubject} 누적 집중 시간</dt>
                  <dd>{formatTime(studyTimes.get(selectedSubject) ?? 0)}</dd>
                </dl>
              </section>
              <section className="panel pet-summary" aria-labelledby="pet-summary-title">
                <h2 id="pet-summary-title">내 펫</h2>
                <PetDisplay label="현재 파트너" growth={petGrowth} compact />
                <button type="button" onClick={() => setActiveTab('pokemon')}>성장 화면 열기</button>
              </section>
            </aside>
          </section>
        )}

        {activeTab === 'records' && <SubjectDisplay studyTimes={studyTimes} onOpenTimer={() => setActiveTab("timer")} />}

        {activeTab === 'pokemon' && (
          <PetPage roster={roster} totalStudySeconds={totalStudySeconds}
            demoControls={demo ? {
              minimum: (roster.length - 1) * PET_GROWTH_SECONDS,
              adjustTime: (delta) => adjustDemoStudyTime(delta, (roster.length - 1) * PET_GROWTH_SECONDS),
            } : null}
            hasTicket={hasTicket} addPet={addPet} />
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
