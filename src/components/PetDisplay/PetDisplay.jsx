import React, { useEffect, useState } from 'react';
import { getPokemonById } from '../../api/pokemonApi';
import { calculatePokemonGrowth } from '../../utils/pokemonGrowth';
import { DEFAULT_FAMILY_ID } from '../../data/pokemonFamilies';
import './PetDisplay.css';

function PetDisplay({
  subjectName = '기본 과목',
  familyId = DEFAULT_FAMILY_ID,
  studiedMinutes = 0,
}) {
  const growth = calculatePokemonGrowth(familyId, studiedMinutes);

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchEvolutionPokemon() {
      setLoading(true);
      setError('');

      try {
        const data = await getPokemonById(growth.pokemonId);
        if (isMounted) {
          setPokemon(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || '포켓몬을 불러오지 못했습니다.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchEvolutionPokemon();

    return () => {
      isMounted = false;
    };
  }, [growth.pokemonId]);

  return (
    <section className="pet-card" aria-label="과목별 파트너 포켓몬 카드">
      <div className="pet-card__top">
        <span className="pet-card__subject">{subjectName}</span>
        <span className="pet-card__stage-badge">
          {growth.stage}단계 · {growth.isMastered ? '최종 성장 완료' : '진화 육성 중'}
        </span>
      </div>

      {loading && (
        <div className="pet-card__status">포켓몬 정보를 불러오는 중...</div>
      )}

      {!loading && error && (
        <div className="pet-card__status pet-card__status--error">{error}</div>
      )}

      {!loading && !error && pokemon && (
        <>
          <div className="pet-card__artwork-box">
            <img
              src={pokemon.image}
              alt={growth.koreanName}
              className="pet-card__image"
            />
          </div>

          <div className="pet-card__info">
            <span className="pet-card__number">No. {pokemon.id}</span>
            <h3 className="pet-card__name">
              {growth.koreanName}{' '}
              <span className="pet-card__en-name">({pokemon.name})</span>
            </h3>
            <div className="pet-card__types">
              {pokemon.types.map((type) => (
                <span key={type} className="pet-card__type-chip">
                  {type.toUpperCase()}
                </span>
              ))}
            </div>
          </div>

          <div className="pet-card__progress-section">
            <div className="pet-card__progress-labels">
              <span>누적 {growth.studiedMinutes}분</span>
              <span>
                {growth.isMastered
                  ? '목표 200분 달성!'
                  : `다음 목표까지 ${growth.remainingMinutes}분 남음`}
              </span>
            </div>
            <div
              className="pet-card__progress-track"
              role="progressbar"
              aria-valuenow={growth.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="pet-card__progress-fill"
                style={{ width: `${growth.progressPercent}%` }}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default PetDisplay;