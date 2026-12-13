import { useEffect, useState } from 'react';
import { POKEMON_FAMILIES } from '../data/pokemonFamilies';
import { PET_GROWTH_SECONDS } from '../utils/pokemonGrowth';

const STORAGE_KEY = 'pomodoro.petRoster.v1';
const LEGACY_KEY = 'pomodoro_subject_pets_v1';
const FIRST_FAMILY = 'bulbasaur';

function isFamily(id) {
  return POKEMON_FAMILIES.some((family) => family.familyId === id);
}

function readRoster() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length && saved.every(isFamily)) return saved;

    const legacy = JSON.parse(window.localStorage.getItem(LEGACY_KEY));
    const first = [legacy?.국어, ...Object.values(legacy ?? {})].find(isFamily);
    if (first) return [first];
  } catch {
    // Start with the default partner if storage is unavailable or unreadable.
  }
  return [FIRST_FAMILY];
}

export function usePetRoster(totalStudySeconds, { persist = true } = {}) {
  const [roster, setRoster] = useState(() => persist ? readRoster() : [FIRST_FAMILY]);

  useEffect(() => {
    if (!persist) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
    } catch {
      // The roster stays available for the current visit.
    }
  }, [persist, roster]);

  const canAdopt = (count) => totalStudySeconds >= count * PET_GROWTH_SECONDS;

  const addPet = (familyId) => {
    if (!isFamily(familyId)) return;
    setRoster((current) => canAdopt(current.length)
      ? [...current, familyId]
      : current);
  };

  return { roster, hasTicket: canAdopt(roster.length), addPet };
}
