import { POKEMON_FAMILIES, DEFAULT_FAMILY_ID, GROWTH_GOALS_MINUTES } from '../data/pokemonFamilies';

export const GROWTH_GOALS_SECONDS = GROWTH_GOALS_MINUTES.map((minutes) => minutes * 60);

export const PET_GROWTH_SECONDS = GROWTH_GOALS_SECONDS[GROWTH_GOALS_SECONDS.length - 1];

export function calculateRosterPetGrowth(roster, index, totalStudySeconds) {
  const earnedSeconds = Math.max(0, totalStudySeconds - index * PET_GROWTH_SECONDS);
  return calculatePokemonGrowth(roster[index], Math.min(PET_GROWTH_SECONDS, earnedSeconds));
}

export function getFamilyById(familyId) {
  return POKEMON_FAMILIES.find((family) => family.familyId === familyId)
    || POKEMON_FAMILIES.find((family) => family.familyId === DEFAULT_FAMILY_ID);
}

export function calculatePokemonGrowth(familyId, studiedSeconds) {
  const family = getFamilyById(familyId);
  const completedGoals = GROWTH_GOALS_SECONDS.filter((goal) => studiedSeconds >= goal).length;
  const stage = Math.max(1, completedGoals);
  const current = family.stages[stage - 1];
  const nextGoal = GROWTH_GOALS_SECONDS[completedGoals];
  const previousGoal = GROWTH_GOALS_SECONDS[completedGoals - 1] ?? 0;

  return {
    stage,
    pokemonId: current.id,
    koreanName: current.name,
    studiedSeconds,
    completedGoals,
    nextGoal,
    previousGoal,
  };
}
