import { useState } from 'react';
import PetDisplay from '../components/PetDisplay/PetDisplay';
import PokemonSelector from '../components/PokemonSelector/PokemonSelector';
import { getPokemonArtworkUrl, GROWTH_GOALS_MINUTES } from '../data/pokemonFamilies';
import { calculateRosterPetGrowth, getFamilyById } from '../utils/pokemonGrowth';
import './PetPage.css';

export default function PetPage({ roster, totalStudySeconds, hasTicket, addPet, demoControls }) {
  const [position, setPosition] = useState(roster.length - 1);
  const [isBrowsing, setIsBrowsing] = useState(false);
  const index = Math.min(position, roster.length - 1);
  const active = index === roster.length - 1;
  const growth = calculateRosterPetGrowth(roster, index, totalStudySeconds);
  const family = getFamilyById(roster[index]);

  const move = (step) => {
    setPosition(index + step);
  };

  return (
    <section className="pet-page" aria-labelledby="pokemon-title">
      <header className="pet-page__header">
        <div>
          <h2 className="pet-page__title" id="pokemon-title">포켓몬 성장</h2>
          <p className="pet-page__subtitle">
            모든 과목의 집중 시간을 합쳐 한 펫을 키워요. 펫마다 누적 {GROWTH_GOALS_MINUTES.join(' · ')}분이 성장 목표예요.
          </p>
        </div>
        <div className="pet-page__subject-tabs" role="group" aria-label="펫 이동">
          <button type="button" className="pet-page__tab" aria-label="이전 펫"
            disabled={index === 0} onClick={() => move(-1)}>←</button>
          <span aria-live="polite">{index + 1} / {roster.length}</span>
          <button type="button" className="pet-page__tab" aria-label="다음 펫"
            disabled={active} onClick={() => move(1)}>→</button>
        </div>
      </header>

      {demoControls && (
        <section className="pet-demo-controls" aria-label="발표용 공부 시간">
          <output aria-live="polite">
            누적 집중 {Math.floor(totalStudySeconds / 60)}분 {totalStudySeconds % 60}초
          </output>
          <button type="button" className="pet-page__tab"
            disabled={totalStudySeconds <= demoControls.minimum} onClick={() => demoControls.adjustTime(-30 * 60)}>
            −30분
          </button>
          <button type="button" className="pet-page__tab" onClick={() => demoControls.adjustTime(30 * 60)}>
            +30분
          </button>
        </section>
      )}

      <div className="pet-page__content">
        <PetDisplay label={`${index + 1}번째 펫`} growth={growth} />
        <div className="pet-page__right">
          <section className="pet-stages" aria-labelledby="pet-stages-title">
            <h3 id="pet-stages-title">성장 단계</h3>
            <ol className="pet-stages__list">
              {family.stages.map(({ id, name, stage }, index) => (
                <li key={id} className="pet-stages__step"
                  aria-current={stage === growth.stage ? 'step' : undefined}>
                  <img src={getPokemonArtworkUrl(id)} alt="" loading="lazy" width="72" height="72" />
                  <strong>{name}</strong>
                  <span>{stage}단계 · 누적 {GROWTH_GOALS_MINUTES[index]}분</span>
                  <span>{index < growth.completedGoals ? '목표 달성' : '목표 미달성'}</span>
                </li>
              ))}
            </ol>
          </section>
          <section aria-label="파트너 해금">
            <button type="button" className="pet-page__tab"
              aria-expanded={isBrowsing} aria-controls={isBrowsing ? 'partner-browser' : undefined}
              onClick={() => setIsBrowsing(!isBrowsing)}>
              {isBrowsing ? '파트너 둘러보기 닫기' : '파트너 둘러보기'}
            </button>
            {isBrowsing && (
              <PokemonSelector ownedFamilies={roster} hasTicket={hasTicket} onSelectFamily={(id) => {
                if (!hasTicket) return;
                addPet(id);
                setPosition(roster.length);
                setIsBrowsing(false);
              }} />
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
