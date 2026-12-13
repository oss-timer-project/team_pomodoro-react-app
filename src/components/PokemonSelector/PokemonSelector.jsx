import './PokemonSelector.css';
import { POKEMON_FAMILIES, getPokemonArtworkUrl } from '../../data/pokemonFamilies';

export default function PokemonSelector({ ownedFamilies, hasTicket, onSelectFamily }) {
  return (
    <section className="pokemon-selector" id="partner-browser" aria-labelledby="partner-browser-title">
      <header className="pokemon-selector__header">
        <h3 className="pokemon-selector__title" id="partner-browser-title">파트너 둘러보기</h3>
        <span className="pokemon-selector__tickets" role="status" aria-label="해금 티켓">
          <span aria-hidden="true">🎟️</span> {hasTicket ? 1 : 0}
        </span>
      </header>
      <p>
        {hasTicket
          ? '파트너를 고르면 티켓 1장을 사용해요.'
          : '현재 펫을 3단계까지 키우면 티켓 1장을 받고, 새 파트너를 선택할 수 있어요.'}
      </p>
      <div className="pokemon-selector__grid">
        {POKEMON_FAMILIES.map((family) => {
          const starter = family.stages[0];
          return (
            <button key={family.familyId} type="button" className="pokemon-selector__item"
              disabled={!hasTicket} onClick={() => onSelectFamily(family.familyId)}>
              {ownedFamilies.includes(family.familyId) ? (
                <img src={getPokemonArtworkUrl(starter.id)} alt="" loading="lazy"
                  className="pokemon-selector__img" />
              ) : (
                <span className="pokemon-selector__locked-art" aria-hidden="true">?</span>
              )}
              <span className="pokemon-selector__name">{starter.name}</span>
              <span className="pokemon-selector__stage-hint">
                {family.stages.map((stage) => stage.name).join(' → ')}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
