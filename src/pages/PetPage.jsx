import { useEffect, useRef, useState } from 'react';
import PetDisplay, { PetGrowthDetails } from '../components/PetDisplay/PetDisplay';
import PokemonSelector from '../components/PokemonSelector/PokemonSelector';
import { getPokemonArtworkUrl, GROWTH_GOALS_MINUTES } from '../data/pokemonFamilies';
import { calculateRosterPetGrowth, getFamilyById } from '../utils/pokemonGrowth';
import './PetPage.css';

function PartnerBrowserDialog({ onClose, returnFocusRef, children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = returnFocusRef.current;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    closeRef.current.focus();

    return () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, [returnFocusRef]);

  return (
    <dialog ref={dialogRef} className="partner-dialog" id="partner-dialog"
      aria-labelledby="partner-browser-title" aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}>
      <button ref={closeRef} type="button" className="partner-dialog__close"
        aria-label="둘러보기 닫기" onClick={onClose}>×</button>
      {children}
    </dialog>
  );
}

export default function PetPage({ roster, totalStudySeconds, hasTicket, addPet, demoControls }) {
  const [position, setPosition] = useState(roster.length - 1);
  const [isBrowsing, setIsBrowsing] = useState(false);
  const browserButtonRef = useRef(null);
  const index = Math.min(position, roster.length - 1);
  const active = index === roster.length - 1;
  const growth = calculateRosterPetGrowth(roster, index, totalStudySeconds);
  const family = getFamilyById(roster[index]);

  const move = (step) => {
    setPosition(index + step);
  };

  return (
    <section className="pet-page" aria-labelledby="pokemon-title">
      <header className="page-heading">
        <h2 className="pet-page__title" id="pokemon-title">포켓몬 성장</h2>
      </header>


      <div className="pet-page__content device-page-grid">
        <PetDisplay label={`${index + 1}번째 펫`} growth={growth} controls={
          <div className="device-controls device-controls--three" role="group" aria-label="펫 조작">
            <button type="button" className="device-button device-button--icon" aria-label="이전 펫"
              disabled={index === 0} onClick={() => move(-1)}>←</button>
            <button type="button" className="device-button device-button--icon device-button--middle"
              aria-label={isBrowsing ? '파트너 둘러보기 닫기' : '파트너 둘러보기'}
              ref={browserButtonRef} aria-haspopup="dialog" aria-expanded={isBrowsing} aria-controls={isBrowsing ? 'partner-dialog' : undefined}
              onClick={() => setIsBrowsing(!isBrowsing)}><span aria-hidden="true">✦</span></button>
            <button type="button" className="device-button device-button--icon" aria-label="다음 펫"
              disabled={active} onClick={() => move(1)}>→</button>
          </div>
        } />
        {demoControls && (
          <section className="pet-demo-controls pet-page__demo" aria-label="발표용 공부 시간">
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
        <div className="pet-page__details">
          <PetGrowthDetails growth={growth} />
        </div>
        <div className="pet-page__right">
          <p className="device-position" aria-live="polite">펫 {index + 1} / {roster.length}</p>
          <section className="pet-stages" aria-labelledby="pet-stages-title">
            <h3 id="pet-stages-title">성장 단계</h3>
            <p className="pet-page__subtitle">
              모든 과목의 집중 시간을 합쳐 이 펫의 누적 {GROWTH_GOALS_MINUTES.join(' · ')}분 목표를 채워요.
            </p>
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
        </div>
      </div>
      {isBrowsing && (
        <PartnerBrowserDialog returnFocusRef={browserButtonRef} onClose={() => setIsBrowsing(false)}>
          <PokemonSelector ownedFamilies={roster} hasTicket={hasTicket} onSelectFamily={(id) => {
            if (!hasTicket) return;
            addPet(id);
            setPosition(roster.length);
            setIsBrowsing(false);
          }} />
        </PartnerBrowserDialog>
      )}
    </section>
  );
}
