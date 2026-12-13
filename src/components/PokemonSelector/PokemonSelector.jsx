import React from "react";
import "./PokemonSelector.css";
import {
  POKEMON_FAMILIES,
  DEFAULT_FAMILY_ID,
} from "../../data/pokemonFamilies";

const ARTWORK_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function PokemonSelector({
  subjectName = "기본 과목",
  selectedFamilyId = DEFAULT_FAMILY_ID,
  onSelectFamily,
}) {
  return (
    <section className="pokemon-selector" aria-label="시작 포켓몬 선택">
      <div className="pokemon-selector__header">
        <span className="pokemon-selector__subject">{subjectName}</span>
        <span className="pokemon-selector__title">파트너 포켓몬 선택</span>
      </div>

      <div className="pokemon-selector__grid">
        {POKEMON_FAMILIES.map((family) => {
          const starter = family.stages[0];
          const isSelected = family.familyId === selectedFamilyId;

          return (
            <button
              key={family.familyId}
              type="button"
              className={`pokemon-selector__item ${
                isSelected ? "pokemon-selector__item--selected" : ""
              }`}
              onClick={() => onSelectFamily && onSelectFamily(family.familyId)}
              aria-pressed={isSelected}
            >
              <img
                src={`${ARTWORK_BASE_URL}/${starter.id}.png`}
                alt={starter.name}
                className="pokemon-selector__img"
              />
              <span className="pokemon-selector__name">{starter.name}</span>
              <span className="pokemon-selector__stage-hint">
                {family.stages.map((s) => s.name).join(" → ")}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default PokemonSelector;
