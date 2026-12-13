import { useState, useEffect, useCallback } from "react";
import { DEFAULT_FAMILY_ID } from "../data/pokemonFamilies";

const STORAGE_KEY = "pomodoro_subject_pets_v1";

const INITIAL_SUBJECT_PETS = {
  국어: "bulbasaur",
  영어: "charmander",
  수학: "squirtle",
};

export function useSubjectPets() {
  const [subjectPets, setSubjectPets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_SUBJECT_PETS;
    } catch {
      return INITIAL_SUBJECT_PETS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subjectPets));
    } catch {
      // localStorage 용량 초과 등 예외 무시
    }
  }, [subjectPets]);

  const getFamilyForSubject = useCallback(
    (subjectName) => {
      if (!subjectName) return DEFAULT_FAMILY_ID;
      return subjectPets[subjectName] || DEFAULT_FAMILY_ID;
    },
    [subjectPets],
  );

  const setFamilyForSubject = useCallback((subjectName, familyId) => {
    if (!subjectName || !familyId) return;
    setSubjectPets((prev) => ({
      ...prev,
      [subjectName]: familyId,
    }));
  }, []);

  return {
    subjectPets,
    getFamilyForSubject,
    setFamilyForSubject,
  };
}
