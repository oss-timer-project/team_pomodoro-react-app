// PokéAPI 연동 테스트 및 펫 데이터 조회 함수 (14주차)
export async function getPokemonById(pokemonId) {
  const response = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${pokemonId}`,
  );
  if (!response.ok) {
    throw new Error("포켓몬 데이터를 불러오지 못했습니다.");
  }
  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    image: data.sprites.other["official-artwork"].front_default,
    types: data.types.map((t) => t.type.name),
  };
}
