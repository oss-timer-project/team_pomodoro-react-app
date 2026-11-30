import React from "react";
import "./PetDisplay.css";

function PetDisplay({ pokemonId = 4 }) {
  return (
    <div className="pet-card">
      <span className="pet-badge"> No. {pokemonId} </span>
      <p>포켓몬 데이터를 불러올 영역입니다.</p>
    </div>
  );
}

export default PetDisplay;