import { useEffect, useState } from 'react';
import { getPokemonById } from '../../api/pokemonApi';
import { GROWTH_GOALS_SECONDS } from '../../utils/pokemonGrowth';
import './PetDisplay.css';

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function PetDisplay({ label, growth, compact = false }) {
  const { pokemonId, koreanName, stage, studiedSeconds, completedGoals, nextGoal, previousGoal } = growth;
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const current = result?.id === pokemonId && result.attempt === attempt ? result : null;

  useEffect(() => {
    let active = true;
    getPokemonById(pokemonId).then(
      (pokemon) => { if (active) setResult({ id: pokemonId, attempt, pokemon }); },
      () => { if (active) setResult({ id: pokemonId, attempt, failed: true }); },
    );
    return () => { active = false; };
  }, [pokemonId, attempt]);

  return (
    <section className={compact ? 'pet-card pet-card--compact' : 'pet-card'} aria-label={label}>
      <div className="pet-card__top">
        <span className="pet-card__subject">{label}</span>
        <span className="pet-card__stage-badge">{stage}단계</span>
      </div>
      <h3 className="pet-card__name">{koreanName}</h3>
      {!current && <p role="status">포켓몬 정보를 불러오는 중…</p>}
      {current?.failed && (
        <div>
          <p role="status">포켓몬 정보를 불러오지 못했어요.</p>
          <button type="button" onClick={() => setAttempt(attempt + 1)}>다시 불러오기</button>
        </div>
      )}
      {current?.pokemon && (
        <>
          {current.pokemon.image && (
            <div className="pet-card__artwork-box">
              <img src={current.pokemon.image} alt={koreanName} className="pet-card__image" />
            </div>
          )}
          {!compact && (
            <div className="pet-card__info">
              <span className="pet-card__number">No. {current.pokemon.id}</span>
              <span className="pet-card__en-name">{current.pokemon.name}</span>
              <div className="pet-card__types">
                {current.pokemon.types.map((type) => <span key={type} className="pet-card__type-chip">{type.toUpperCase()}</span>)}
              </div>
            </div>
          )}
        </>
      )}
      {!compact && (
        <dl className="pokemon-details">
          <div><dt>이 펫의 누적 집중 시간 (분:초)</dt><dd>{formatTime(studiedSeconds)}</dd></div>
          <div><dt>누적 경험치</dt><dd>{studiedSeconds} XP</dd></div>
          <div><dt>달성한 성장 목표</dt><dd>{completedGoals} / {GROWTH_GOALS_SECONDS.length}</dd></div>
          {nextGoal ? (
            <>
              <div>
                <dt><span id="growth-progress-label">다음 목표 ({nextGoal / 60}분) 진행도</span></dt>
                <dd><progress aria-labelledby="growth-progress-label" value={studiedSeconds - previousGoal} max={nextGoal - previousGoal} /></dd>
              </div>
              <div><dt>다음 목표까지 (분:초)</dt><dd>{formatTime(nextGoal - studiedSeconds)}</dd></div>
            </>
          ) : (
            <div><dt>성장 목표</dt><dd>모든 목표 달성</dd></div>
          )}
        </dl>
      )}
    </section>
  );
}
