'use client';

import { useSyncExternalStore } from 'react';
import type { ExerciseItem, TestQuestion } from '@/types/study';

const STORAGE_KEY = 'uco_rabanales_study_v1';
const STORAGE_EVENT = 'uco-study-state-change';

export type ExerciseProgressStatus = 'pendiente' | 'intentado' | 'resuelto';

export interface QuizAttemptSummary {
  id: string;
  date: string;
  subjectId: string;
  subjectName: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  scoreOver10: number;
}

export interface StudyUserState {
  seenQuestionIds: string[];
  wrongQuestionIds: string[];
  masteredQuestionIds: string[];
  disabledQuestionIds: string[];
  exerciseStatus: Record<string, ExerciseProgressStatus>;
  customQuestions: TestQuestion[];
  customExercises: ExerciseItem[];
  recentAttempts: QuizAttemptSummary[];
}

const DEFAULT_STATE: StudyUserState = {
  seenQuestionIds: [],
  wrongQuestionIds: [],
  masteredQuestionIds: [],
  disabledQuestionIds: [],
  exerciseStatus: {},
  customQuestions: [],
  customExercises: [],
  recentAttempts: [],
};

export function readStudyState(): StudyUserState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyUserState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds) ? parsed.seenQuestionIds : [],
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      masteredQuestionIds: Array.isArray(parsed.masteredQuestionIds) ? parsed.masteredQuestionIds : [],
      disabledQuestionIds: Array.isArray(parsed.disabledQuestionIds) ? parsed.disabledQuestionIds : [],
      exerciseStatus: parsed.exerciseStatus ?? {},
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      recentAttempts: Array.isArray(parsed.recentAttempts) ? parsed.recentAttempts : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function writeStudyState(next: StudyUserState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = next;
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore quota errors
  }
}

let cachedRaw: string | null = null;
let cachedSnapshot: StudyUserState = DEFAULT_STATE;

function getClientSnapshot(): StudyUserState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = raw ? readStudyState() : DEFAULT_STATE;
    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
}

function getServerSnapshot(): StudyUserState {
  return DEFAULT_STATE;
}

function subscribeStudyState(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(STORAGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STORAGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function useStudyUserState(): StudyUserState {
  return useSyncExternalStore(subscribeStudyState, getClientSnapshot, getServerSnapshot);
}

export function recordQuestionResults(
  results: { questionId: string; isCorrect: boolean; isBlank: boolean }[],
  attempt?: QuizAttemptSummary
): StudyUserState {
  const state = readStudyState();
  const seen = new Set(state.seenQuestionIds);
  const wrong = new Set(state.wrongQuestionIds);
  const mastered = new Set(state.masteredQuestionIds);

  for (const r of results) {
    if (r.isBlank) continue;
    seen.add(r.questionId);
    if (r.isCorrect) {
      wrong.delete(r.questionId);
      mastered.add(r.questionId);
    } else {
      mastered.delete(r.questionId);
      wrong.add(r.questionId);
    }
  }

  const next: StudyUserState = {
    ...state,
    seenQuestionIds: Array.from(seen),
    wrongQuestionIds: Array.from(wrong),
    masteredQuestionIds: Array.from(mastered),
    recentAttempts: attempt
      ? [attempt, ...state.recentAttempts].slice(0, 20)
      : state.recentAttempts,
  };
  writeStudyState(next);
  return next;
}

export function resetSeenForIds(questionIds: string[]): StudyUserState {
  const state = readStudyState();
  const toClear = new Set(questionIds);
  const next: StudyUserState = {
    ...state,
    seenQuestionIds: state.seenQuestionIds.filter((id) => !toClear.has(id)),
    masteredQuestionIds: state.masteredQuestionIds.filter((id) => !toClear.has(id)),
  };
  writeStudyState(next);
  return next;
}

export function setExerciseProgress(
  exerciseId: string,
  status: ExerciseProgressStatus
): StudyUserState {
  const state = readStudyState();
  const next: StudyUserState = {
    ...state,
    exerciseStatus: {
      ...state.exerciseStatus,
      [exerciseId]: status,
    },
  };
  writeStudyState(next);
  return next;
}

export function upsertCustomQuestion(question: TestQuestion): StudyUserState {
  const state = readStudyState();
  const idx = state.customQuestions.findIndex((q) => q.id === question.id);
  const updated = [...state.customQuestions];
  if (idx >= 0) {
    updated[idx] = question;
  } else {
    updated.unshift(question);
  }
  const next: StudyUserState = {
    ...state,
    customQuestions: updated,
    disabledQuestionIds: state.disabledQuestionIds.filter((id) => id !== question.id),
  };
  writeStudyState(next);
  return next;
}

export function toggleDisableQuestion(questionId: string): StudyUserState {
  const state = readStudyState();
  const disabled = new Set(state.disabledQuestionIds);
  if (disabled.has(questionId)) {
    disabled.delete(questionId);
  } else {
    disabled.add(questionId);
  }
  const next: StudyUserState = {
    ...state,
    disabledQuestionIds: Array.from(disabled),
  };
  writeStudyState(next);
  return next;
}

export function upsertCustomExercise(exercise: ExerciseItem): StudyUserState {
  const state = readStudyState();
  const idx = state.customExercises.findIndex((e) => e.id === exercise.id);
  const updated = [...state.customExercises];
  if (idx >= 0) {
    updated[idx] = exercise;
  } else {
    updated.unshift(exercise);
  }
  const next: StudyUserState = {
    ...state,
    customExercises: updated,
  };
  writeStudyState(next);
  return next;
}

export function mergeQuestionsWithCustom(
  baseQuestions: TestQuestion[],
  state: StudyUserState
): TestQuestion[] {
  const disabled = new Set(state.disabledQuestionIds);
  const byId = new Map<string, TestQuestion>();
  for (const q of baseQuestions) {
    if (!disabled.has(q.id)) byId.set(q.id, q);
  }
  for (const cq of state.customQuestions) {
    if (!disabled.has(cq.id)) byId.set(cq.id, cq);
  }
  return Array.from(byId.values());
}

export function mergeExercisesWithCustom(
  baseExercises: ExerciseItem[],
  state: StudyUserState
): ExerciseItem[] {
  const byId = new Map<string, ExerciseItem>();
  for (const e of baseExercises) byId.set(e.id, e);
  for (const ce of state.customExercises) byId.set(ce.id, ce);
  return Array.from(byId.values());
}
