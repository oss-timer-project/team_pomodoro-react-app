//기존 import 목록

import './App.css';
import Header from './components/Header/header'
import Controls from './components/Controls/controls'
import TimerDisplay from './components/TimerDisplay/timerdisplay'
import Button from './components/Button/button'
import Settings from './components/Settings/settings'
import { useState, useEffect } from 'react';
import useSound from 'use-sound'
import timesUpSfx from './sounds/timesUp.mp3'

//추가 import

import SubjectSelector from "./components/SubjectSelector/SubjectSelector";
import UseStudyTimes from "./components/hook/useStudyTimes";
import SubjectDisplay from "./page/subjectDisplay";

function App() {

  //기존 state
  const [ settingsVisible, setSettingsVisible ] = useState(false)
  const [ timerMode, setTimerMode ] = useState('pomo')   // options: pomo, short, long
  const [ pomoLength, setPomoLength ] = useState(25)
  const [ shortLength, setShortLength ] = useState(3)
  const [ longLength, setLongLength ] = useState(15)
  const [ fontPref, setFontPref ] = useState('kumbh')         // options: kumbh, roboto, space
  const [ accentColor, setAccentColor ] = useState('default') // options: default, blue, purple
  const [ secondsLeft, setSecondsLeft] = useState(pomoLength * 60)
  const [ isActive, setIsActive ] = useState(false)
  const [ buttonText, setButtonText ] = useState('START')

  const [ volume, setVolume ] = useState(1)
  const [ timesUp ] = useSound(timesUpSfx, {
                                volume: volume,
                              })

//추가 state

const { studyTimes, recordStudySecond } = UseStudyTimes();

//선택 가능 과목 배열
const [subjects, setSubjects] = useState(() => [
  ...new Set(["국어", "영어", "수학", ...studyTimes.keys()]),
]);

//과목 선택
const [selectedSubject, setSelectedSubject] = useState("국어");

//과목 추가
const addSubject = (name) => {
  if (!name) return;
  if (subjects.includes(name)) {alert("이미 존재하는 과목입니다.");
    
    
    return;
  }
  setSubjects([...subjects, name]);
  setSelectedSubject(name);};

  //탭 선택 여부, 기본 설정은 메인페이지
const [activeTab, setActiveTab]= useState("main");




  useEffect(() => {
    if (!isActive) return

    if (secondsLeft <= 0) {
      setIsActive(false)
      setButtonText('')
      timesUp()
      return
    }

    const timeout = setTimeout(() => {
      if (timerMode === 'pomo') recordStudySecond(selectedSubject)
      setSecondsLeft(secondsLeft - 1)
    }, 1000)

    return () => clearTimeout(timeout)
  }, [isActive, secondsLeft, timesUp, timerMode, selectedSubject, recordStudySecond]);


  const toggleSettingsVisibility = (event) => {
    setSettingsVisible(!settingsVisible)
  }

  const formatTimeLeft = (seconds) => {
    return(`${Math.floor(seconds / 60)}:${
            (seconds % 60 > 9)
              ? seconds % 60
              : '0' + seconds % 60
          }`)
  }

  const calcPercentage = () => {
    if(timerMode === 'pomo') {
      return((secondsLeft / (pomoLength * 60)) * 100)
    }
    if(timerMode === 'short') {
      return((secondsLeft / (shortLength * 60)) * 100)
    }
    if(timerMode === 'long') {
      return((secondsLeft / (longLength * 60)) * 100)
    }
    
  }

  return (
    <div className="pomodoro-app">
      <Header title="pomodoro" />
      <nav aria-label="페이지 선택">
      <button type="button" onClick={() => setActiveTab("main")}>
         메인
      </button>
       <button type="button" onClick={() => setActiveTab("mySubject")}>
         공부 시간 상세
      </button>
      <button type="button" onClick={() => setActiveTab("myPet")}>
        펫 양육 상세
        </button>
      </nav>

{activeTab === "main" && (
  <>
      <Controls
        timerMode={timerMode}
        setTimerMode={setTimerMode}
        setSecondsLeft={setSecondsLeft}
        pomoLength={pomoLength}
        shortLength={shortLength}
        longLength={longLength}
        setIsActive={setIsActive}
        buttonText={buttonText}
        setButtonText={setButtonText}
        volume={volume}
        />
      <TimerDisplay
        timerMode={timerMode}
        percentage={calcPercentage()}
        timeLeft={formatTimeLeft(secondsLeft)}
        isActive={isActive}
        setIsActive={setIsActive}
        buttonText={buttonText}
        setButtonText={setButtonText}
        volume={volume}
        setVolume={setVolume}
        />
      <Button type="settings" toggleVisibility={toggleSettingsVisibility} />
      <Settings visible={settingsVisible}
                toggleSettingsVisibility={toggleSettingsVisibility} 
                pomoLength={pomoLength}
                setPomoLength={setPomoLength}
                shortLength={shortLength}
                setShortLength={setShortLength}
                longLength={longLength}
                setLongLength={setLongLength}
                fontPref={fontPref}
                setFontPref={setFontPref}
                accentColor={accentColor}
                setAccentColor={setAccentColor}
                closeSettings={toggleSettingsVisibility}
                setSecondsLeft={setSecondsLeft}
                timerMode={timerMode}
                />
{/*추가 경로*/}
<SubjectSelector
      subjects={subjects}
      selectedSubject={selectedSubject}
      onSelect={setSelectedSubject}
      onAdd={addSubject}
    />
    <p>{selectedSubject} 누적 공부 시간 {formatTimeLeft(studyTimes.get(selectedSubject) ?? 0)}</p>



<subjectDisplay
subjects={subjects}
studyTimes={studyTimes} />


          <p>
            {selectedSubject} 누적 공부 시간{" "}
            {formatTimeLeft(studyTimes.get(selectedSubject) ?? 0)}
          </p>
        </>
      )}

      {activeTab === "mySubject" && (
        <SubjectDisplay subjects={subjects} studyTimes={studyTimes} />
      )}

      {activeTab === "myPet" && (
        <section>
          <h2>펫 양육 상세</h2>
          <p>펫 화면을 준비 중이에요.</p>
        </section>
      )}
    </div>
  );
}

export default App;