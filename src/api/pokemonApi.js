const BASE_URL = 'https://pokeapi.co/api/v2/pokemon';
const pokemonCache = new Map();

export async function getPokemonById(id) {
  const numericId = Number(id);
  if (!numericId || numericId < 1) {
    throw new Error('유효하지 않은 포켓몬 ID입니다.');
  }

  if (pokemonCache.has(numericId)) {
    return pokemonCache.get(numericId);
  }

  const response = await fetch(`${BASE_URL}/${numericId}`);
  if (!response.ok) {
    throw new Error(`포켓몬 정보를 불러오지 못했습니다. (HTTP ${response.status})`);
  }

  const data = await response.json();

  const parsed = {
    id: data.id,
    name: data.name,
    image:
      data.sprites?.other?.['official-artwork']?.front_default ||
      data.sprites?.front_default ||
      '',
    types: data.types?.map((item) => item.type.name) || [],
  };

  pokemonCache.set(numericId, parsed);
  return parsed;
}