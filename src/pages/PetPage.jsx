import React, { useState } from "react";
import PetDisplay from "../components/PetDisplay/PetDisplay";
import PokemonSelector from "../components/PokemonSelector/PokemonSelector";
import { useSubjectPets } from "../hooks/useSubjectPets";
import { POKEMON_FAMILIES } from "../data/pokemonFamilies";

const DEFAULT_SUBJECTS = ["국어", "영어", "수학"];

function PetPage({
  subjects = DEFAULT_SUBJECTS,
  studyMinutesBySubject = null,
  activeSubject: externalActiveSubject = null,
}) {
  const availableSubjects = subjects.length > 0 ? subjects : DEFAULT_SUBJECTS;
  const [selectedSubject, setSelectedSubject] = useState(
    externalActiveSubject || availableSubjects[0],
  );

  // 한나 - useStudyTimes.js 연동 전 단독 진화 테스트용 상태
  const [demoMinutes, setDemoMinutes] = useState({
    국어: 0,
    영어: 55,
    수학: 120,
  });

  const { getFamilyForSubject, setFamilyForSubject } = useSubjectPets();

  const currentSubject =
    externalActiveSubject && availableSubjects.includes(externalActiveSubject)
      ? externalActiveSubject
      : availableSubjects.includes(selectedSubject)
        ? selectedSubject
        : availableSubjects[0];

  const currentFamilyId = getFamilyForSubject(currentSubject);
  const currentMinutes = studyMinutesBySubject
    ? studyMinutesBySubject[currentSubject] || 0
    : demoMinutes[currentSubject] || 0;

  const isDemoMode = !studyMinutesBySubject;

  const handleAddDemoMinutes = (minutesToAdd) => {
    setDemoMinutes((prev) => ({
      ...prev,
      [currentSubject]: Math.max(0, (prev[currentSubject] || 0) + minutesToAdd),
    }));
  };

  const handleResetDemoMinutes = () => {
    setDemoMinutes((prev) => ({
      ...prev,
      [currentSubject]: 0,
    }));
  };

  return (
    <main className="pet-page">
      <header className="pet-page__header">
        <div>
          <h2 className="pet-page__title">과목별 파트너 포켓몬</h2>
          <p className="pet-page__subtitle">
            과목마다 파트너 포켓몬을 정하고 집중 공부 시간(50분 · 100분 ·
            200분)으로 진화시켜 보세요.
          </p>
        </div>

        <div
          className="pet-page__subject-tabs"
          role="tablist"
          aria-label="과목 선택 탭"
        >
          {availableSubjects.map((subject) => {
            const isActive = subject === currentSubject;
            return (
              <button
                key={subject}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`pet-page__tab ${isActive ? "pet-page__tab--active" : ""}`}
                onClick={() => setSelectedSubject(subject)}
              >
                {subject}
              </button>
            );
          })}
        </div>
      </header>

      <div className="pet-page__content">
        <div className="pet-page__left">
          <PetDisplay
            subjectName={currentSubject}
            familyId={currentFamilyId}
            studiedMinutes={currentMinutes}
          />

          {isDemoMode && (
            <div className="pet-page__demo-bar">
              <span className="pet-page__demo-label">
                진화 테스트 (시뮬레이션)
              </span>
              <div className="pet-page__demo-buttons">
                <button
                  type="button"
                  className="pet-page__demo-btn"
                  onClick={() => handleAddDemoMinutes(10)}
                >
                  +10분 공부
                </button>
                <button
                  type="button"
                  className="pet-page__demo-btn"
                  onClick={() => handleAddDemoMinutes(50)}
                >
                  +50분 공부
                </button>
                <button
                  type="button"
                  className="pet-page__demo-btn pet-page__demo-btn--reset"
                  onClick={handleResetDemoMinutes}
                >
                  초기화
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="pet-page__right">
          <PokemonSelector
            subjectName={currentSubject}
            selectedFamilyId={currentFamilyId}
            onSelectFamily={(familyId) =>
              setFamilyForSubject(currentSubject, familyId)
            }
          />

          <section className="pet-page__guide" aria-label="전체 과목 육성 현황">
            <h3 className="pet-page__guide-title">과목별 파트너 현황</h3>
            <ul className="pet-page__summary-list">
              {availableSubjects.map((subject) => {
                const famId = getFamilyForSubject(subject);
                const family = POKEMON_FAMILIES.find(
                  (f) => f.familyId === famId,
                );
                const mins = studyMinutesBySubject
                  ? studyMinutesBySubject[subject] || 0
                  : demoMinutes[subject] || 0;

                return (
                  <li key={subject} className="pet-page__summary-item">
                    <span className="pet-page__summary-subject">{subject}</span>
                    <span className="pet-page__summary-family">
                      {family ? family.label : "파이리 계열"}
                    </span>
                    <span className="pet-page__summary-mins">{mins}분</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}

export default PetPage;
