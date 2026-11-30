import React, { useEffect, useState } from "react";
import { getPokemonById } from "../../api/pokemonApi";
import "./PetDisplay.css";

function PetDisplay({ pokemonId = 4 }) {
  const [pet, setPet] = useState(null); // 불러온 포켓몬 데이터 (이름, 이미지, 타입)
  const [loading, setLoading] = useState(true); // 지금 데이터를 불러오는 중인지 여부
  const [error, setError] = useState(null); //오류 등이 났을 때 메시지

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null); //컴포넌트가 처음 화면에 나타날 때, 나중에 공부 시간이 쌓여서 진화 번호가 바뀔 때 자동으로 실행하는 코드

    getPokemonById(pokemonId)
      .then((data) => {
        //API 요청이 성공하면 받아온 포켓몬 정보를 setPet(data)로 저장하고, 로딩이 끝났으니 setLoading(false)로 변경하기
        if (isMounted) {
          setPet(data);
          setLoading(false);
        } // src/api/pokemonApi.js 함수를 호출해 PokéAPI 서버에 요청보내기
      })
      .catch((err) => {
        //에러 메시지를 setError에 담고 로딩 끄기
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        } //
      });

    return () => {
      isMounted = false; //데이터를 불러오는 도중에 사용자가 다른 화면으로 넘어가 컴포넌트가 사라졌는데 뒤늦게 setPet이 실행되어 React 경고가 뜨는 것을 막아주는 방어 코드
    };
  }, [pokemonId]);

  if (loading) return <div className="pet-card">포켓몬 불러오는 중...</div>; //loading이 true면 밑으로 내려가지 않고 "포켓몬 불러오는 중..." 띄우기
  if (error) return <div className="pet-card">오류: {error}</div>; //error가 있으면 에러 메시지
  if (!pet) return null; //

  return (
    <div className="pet-card">
      <span className="pet-badge">No. {pet.id}</span>
      <img src={pet.image} alt={pet.name} className="pet-image" />
      <h3 className="pet-name">{pet.name.toUpperCase()}</h3>
      <p className="pet-type">타입: {pet.types.join(", ")}</p>
    </div>
  );
}

export default PetDisplay;
