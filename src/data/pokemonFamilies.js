export const EVOLUTION_THRESHOLDS = {
  STAGE_1: 0,    // 0분 ~ 49분: 1단계 (기본)
  STAGE_2: 50,   // 50분 ~ 99분: 2단계 진화
  STAGE_3: 100,  // 100분 ~ 199분: 3단계 진화
  MAX_GOAL: 200, // 200분: 최종 마스터 달성 목표
};

export const POKEMON_FAMILIES = [
  {
    familyId: 'bulbasaur',
    label: '이상해씨 계열',
    stages: [
      { stage: 1, id: 1, name: '이상해씨', minMinutes: 0 },
      { stage: 2, id: 2, name: '이상해풀', minMinutes: 50 },
      { stage: 3, id: 3, name: '이상해꽃', minMinutes: 100 },
    ],
  },
  {
    familyId: 'pichu',
    label: '피츄 계열',
    stages: [
      { stage: 1, id: 172, name: '피츄', minMinutes: 0 },
      { stage: 2, id: 25, name: '피카츄', minMinutes: 50 },
      { stage: 3, id: 26, name: '라이츄', minMinutes: 100 },
    ],
  },
  {
    familyId: 'charmander',
    label: '파이리 계열',
    stages: [
      { stage: 1, id: 4, name: '파이리', minMinutes: 0 },
      { stage: 2, id: 5, name: '리자드', minMinutes: 50 },
      { stage: 3, id: 6, name: '리자몽', minMinutes: 100 },
    ],
  },
  {
    familyId: 'squirtle',
    label: '꼬부기 계열',
    stages: [
      { stage: 1, id: 7, name: '꼬부기', minMinutes: 0 },
      { stage: 2, id: 8, name: '어니부기', minMinutes: 50 },
      { stage: 3, id: 9, name: '거북왕', minMinutes: 100 },
    ],
  },
  {
    familyId: 'piplup',
    label: '팽도리 계열',
    stages: [
      { stage: 1, id: 393, name: '팽도리', minMinutes: 0 },
      { stage: 2, id: 394, name: '팽태자', minMinutes: 50 },
      { stage: 3, id: 395, name: '엠페르트', minMinutes: 100 },
    ],
  },
];

export const DEFAULT_FAMILY_ID = 'charmander';