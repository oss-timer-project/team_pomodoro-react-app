export const GROWTH_GOALS_MINUTES = [30, 60, 100];

export const POKEMON_FAMILIES = [
  {
    familyId: 'bulbasaur',
    label: '이상해씨 계열',
    stages: [
      { stage: 1, id: 1, name: '이상해씨' },
      { stage: 2, id: 2, name: '이상해풀' },
      { stage: 3, id: 3, name: '이상해꽃' },
    ],
  },
  {
    familyId: 'pichu',
    label: '피츄 계열',
    stages: [
      { stage: 1, id: 172, name: '피츄' },
      { stage: 2, id: 25, name: '피카츄' },
      { stage: 3, id: 26, name: '라이츄' },
    ],
  },
  {
    familyId: 'charmander',
    label: '파이리 계열',
    stages: [
      { stage: 1, id: 4, name: '파이리' },
      { stage: 2, id: 5, name: '리자드' },
      { stage: 3, id: 6, name: '리자몽' },
    ],
  },
  {
    familyId: 'squirtle',
    label: '꼬부기 계열',
    stages: [
      { stage: 1, id: 7, name: '꼬부기' },
      { stage: 2, id: 8, name: '어니부기' },
      { stage: 3, id: 9, name: '거북왕' },
    ],
  },
  {
    familyId: 'piplup',
    label: '팽도리 계열',
    stages: [
      { stage: 1, id: 393, name: '팽도리' },
      { stage: 2, id: 394, name: '팽태자' },
      { stage: 3, id: 395, name: '엠페르트' },
    ],
  },
];

export const DEFAULT_FAMILY_ID = 'charmander';
const ARTWORK_BASE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

export function getPokemonArtworkUrl(id) {
  return `${ARTWORK_BASE_URL}/${id}.png`;
}
