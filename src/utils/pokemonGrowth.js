import {
  POKEMON_FAMILIES,
  DEFAULT_FAMILY_ID,
  EVOLUTION_THRESHOLDS,
} from '../data/pokemonFamilies';

export function getFamilyById(familyId) {
  return (
    POKEMON_FAMILIES.find((family) => family.familyId === familyId) ||
    POKEMON_FAMILIES.find((family) => family.familyId === DEFAULT_FAMILY_ID)
  );
}

export function calculatePokemonGrowth(familyId, studiedMinutes = 0) {
  const safeMinutes = Math.max(0, Number(studiedMinutes) || 0);
  const family = getFamilyById(familyId);
  const [stage1, stage2, stage3] = family.stages;

  let currentStageInfo = stage1;
  let nextTargetMinutes = EVOLUTION_THRESHOLDS.STAGE_2; // 50분
  let prevTargetMinutes = 0;
  let isMastered = false;

  if (safeMinutes >= EVOLUTION_THRESHOLDS.STAGE_3) {
    currentStageInfo = stage3;
    prevTargetMinutes = EVOLUTION_THRESHOLDS.STAGE_3; // 100분
    nextTargetMinutes = EVOLUTION_THRESHOLDS.MAX_GOAL; // 200분
    isMastered = safeMinutes >= EVOLUTION_THRESHOLDS.MAX_GOAL;
  } else if (safeMinutes >= EVOLUTION_THRESHOLDS.STAGE_2) {
    currentStageInfo = stage2;
    prevTargetMinutes = EVOLUTION_THRESHOLDS.STAGE_2; // 50분
    nextTargetMinutes = EVOLUTION_THRESHOLDS.STAGE_3; // 100분
  }

  const remainingMinutes = Math.max(0, nextTargetMinutes - safeMinutes);
  const stageSpan = nextTargetMinutes - prevTargetMinutes;
  const progressPercent = isMastered
    ? 100
    : Math.min(100, Math.round(((safeMinutes - prevTargetMinutes) / stageSpan) * 100));

  return {
    familyId: family.familyId,
    familyLabel: family.label,
    stage: currentStageInfo.stage,
    pokemonId: currentStageInfo.id,
    koreanName: currentStageInfo.name,
    studiedMinutes: safeMinutes,
    nextTargetMinutes,
    remainingMinutes,
    progressPercent,
    isMastered,
  };
}