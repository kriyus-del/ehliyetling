import { QUESTIONS } from '../data/questions';
import { EXTRA_OTHER_QUESTIONS } from '../data/questionsExtraOther';
import { EXTRA_TRAFIK_QUESTIONS } from '../data/questionsExtraTrafik';
import { DASHBOARD_LIGHTS, TRAFFIC_SIGNS } from '../data/signs';
import { Question, SignCategory, SubjectId } from '../types';

export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS,
  ...EXTRA_TRAFIK_QUESTIONS,
  ...EXTRA_OTHER_QUESTIONS,
];

export interface QuizQuestion extends Question {
  isMistakeRetry?: boolean;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions<T extends Question>(q: T): T {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const nextCorrect = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    ...q,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: nextCorrect,
  };
}

/**
 * Smart non-repeating selector:
 * 1) Picks randomly from UNSEEN questions first
 * 2) If more are needed, fills with the OLDEST-seen questions (never what you just answered!)
 * 3) Always shuffles the final batch AND shuffles all 4 answer choices so order never repeats!
 */
export function pickFreshQuestions(
  pool: Question[],
  count: number,
  seenIds: string[] = []
): Question[] {
  const seenOrder = new Map<string, number>();
  seenIds.forEach((id, idx) => seenOrder.set(id, idx));

  const unseen = shuffleArray(pool.filter((q) => !seenOrder.has(q.id)));
  if (unseen.length >= count) {
    return shuffleArray(unseen.slice(0, count)).map(shuffleQuestionOptions);
  }

  const seenSortedOldestFirst = pool
    .filter((q) => seenOrder.has(q.id))
    .sort((a, b) => (seenOrder.get(a.id) ?? 0) - (seenOrder.get(b.id) ?? 0));

  const combined = [...unseen, ...seenSortedOldestFirst].slice(
    0,
    Math.min(count, pool.length)
  );
  return shuffleArray(combined).map(shuffleQuestionOptions);
}

export function buildSignQuestion(signId: string): Question {
  const target = TRAFFIC_SIGNS.find((s) => s.id === signId) ?? TRAFFIC_SIGNS[0];
  const sameCategory = TRAFFIC_SIGNS.filter(
    (s) => s.id !== target.id && s.category === target.category
  );
  const others = TRAFFIC_SIGNS.filter((s) => s.id !== target.id);
  const pool = sameCategory.length >= 3 ? sameCategory : others;
  const distractors = shuffleArray(pool).slice(0, 3);

  const allChoices = shuffleArray([target, ...distractors]);
  const correctIndex = allChoices.findIndex((c) => c.id === target.id) as 0 | 1 | 2 | 3;

  return {
    id: `sign_q_${target.id}`,
    subject: 'trafik',
    unitId: 'unit_tabelalar',
    lessonId:
      target.category === 'tehlike'
        ? 'l_tabela_tehlike'
        : target.category === 'tanzim'
        ? 'l_tabela_tanzim'
        : 'l_tabela_bilgi',
    signId: target.id,
    text: 'Şekildeki trafik işaret levhasının anlamı aşağıdakilerden hangisidir?',
    options: [
      allChoices[0].name,
      allChoices[1].name,
      allChoices[2].name,
      allChoices[3].name,
    ],
    correctIndex,
    explanation: `${target.code} — ${target.name}: ${target.description} 💡 ${target.tip}`,
    difficulty: 1,
  };
}

export function buildDashboardQuestion(lightId: string): Question {
  const target = DASHBOARD_LIGHTS.find((d) => d.id === lightId) ?? DASHBOARD_LIGHTS[0];
  const distractors = shuffleArray(
    DASHBOARD_LIGHTS.filter((d) => d.id !== target.id)
  ).slice(0, 3);
  const allChoices = shuffleArray([target, ...distractors]);
  const correctIndex = allChoices.findIndex((c) => c.id === target.id) as 0 | 1 | 2 | 3;

  return {
    id: `dash_q_${target.id}`,
    subject: 'motor',
    unitId: 'unit_tabelalar',
    lessonId: 'l_gosterge_panel',
    dashboardLightId: target.id,
    text: 'Araç gösterge panelindeki şekildeki ikaz lambası ne anlama gelir?',
    options: [
      allChoices[0].name,
      allChoices[1].name,
      allChoices[2].name,
      allChoices[3].name,
    ],
    correctIndex,
    explanation: `${target.meaning} ✅ Ne yapmalısın? ${target.action}`,
    difficulty: 1,
  };
}

export function injectPastMistakes(
  base: Question[],
  mistakeIds: string[],
  maxInject = 2
): QuizQuestion[] {
  const existingIds = new Set(base.map((q) => q.id));
  const candidates = shuffleArray(mistakeIds)
    .filter((id) => !existingIds.has(id))
    .map((id) => findQuestionById(id))
    .filter((q): q is Question => !!q)
    .slice(0, maxInject)
    .map((q): QuizQuestion => ({ ...shuffleQuestionOptions(q), isMistakeRetry: true }));

  if (candidates.length === 0) return base;

  const result: QuizQuestion[] = [...base];
  candidates.forEach((m, idx) => {
    const pos = Math.min(result.length, Math.max(1, Math.floor(result.length / 2) + idx));
    result.splice(pos, 0, m);
  });
  return result;
}

export function getSignQuizQuestions(
  category: SignCategory | 'all' = 'all',
  count = 10,
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  const filtered =
    category === 'all'
      ? TRAFFIC_SIGNS
      : TRAFFIC_SIGNS.filter((s) => s.category === category);
  const allSignQs = filtered.map((s) => buildSignQuestion(s.id));
  const base = pickFreshQuestions(allSignQs, Math.min(count, allSignQs.length), seenIds);

  const signMistakes = mistakeIds.filter((id) => id.startsWith('sign_q_'));
  return injectPastMistakes(base, signMistakes, 2);
}

export function getDashboardQuizQuestions(
  count = 8,
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  const allDashQs = DASHBOARD_LIGHTS.map((d) => buildDashboardQuestion(d.id));
  const base = pickFreshQuestions(allDashQs, Math.min(count, allDashQs.length), seenIds);
  const dashMistakes = mistakeIds.filter((id) => id.startsWith('dash_q_'));
  return injectPastMistakes(base, dashMistakes, 2);
}

export function getSubjectQuizQuestions(
  subject: SubjectId,
  count = 10,
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  const pool = ALL_QUESTIONS.filter((q) => q.subject === subject);
  const base = pickFreshQuestions(pool, Math.min(count, pool.length), seenIds);
  const subjectMistakes = mistakeIds.filter((id) => {
    const q = findQuestionById(id);
    return q?.subject === subject;
  });
  return injectPastMistakes(base, subjectMistakes, 2);
}

/**
 * Endgame Mixed Mastery Test: combines all 4 MEB subjects + KGM signs + ISO dashboard lights!
 */
export function getMixedMasteryQuestions(
  count = 15,
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  const signPool = TRAFFIC_SIGNS.map((s) => buildSignQuestion(s.id));
  const dashPool = DASHBOARD_LIGHTS.map((d) => buildDashboardQuestion(d.id));
  const fullPool: Question[] = [...ALL_QUESTIONS, ...signPool, ...dashPool];
  const base = pickFreshQuestions(fullPool, Math.min(count, fullPool.length), seenIds);
  return injectPastMistakes(base, mistakeIds, 2);
}

/**
 * Self-Improvement Challenge: focuses on mistakes, hardest MEB questions (difficulty >= 2),
 * and the user's weakest subject!
 */
export function getSelfImproveChallengeQuestions(
  count = 12,
  weakestSubject: SubjectId = 'ilkyardim',
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  const hardAndWeak = ALL_QUESTIONS.filter(
    (q) => q.subject === weakestSubject || (q.difficulty ?? 1) >= 2 || !!q.animatedScene
  );
  const base = pickFreshQuestions(hardAndWeak, Math.min(count, hardAndWeak.length), seenIds);
  return injectPastMistakes(base, mistakeIds, 3);
}

export function getMotionVideoQuestions(): QuizQuestion[] {
  return shuffleArray(
    ALL_QUESTIONS.filter((q) => q.animatedScene?.startsWith('motion_'))
  ).map(shuffleQuestionOptions);
}

export function getLessonQuestions(
  lessonId: string,
  mistakeIds: string[] = [],
  seenIds: string[] = []
): QuizQuestion[] {
  let base: Question[];
  if (lessonId === 'l_tabela_tehlike') {
    base = getSignQuizQuestions('tehlike', 7, [], seenIds);
  } else if (lessonId === 'l_tabela_tanzim') {
    base = getSignQuizQuestions('tanzim', 7, [], seenIds);
  } else if (lessonId === 'l_tabela_bilgi') {
    base = getSignQuizQuestions('bilgi', 5, [], seenIds);
  } else if (lessonId === 'l_gosterge_panel') {
    const manualDash = ALL_QUESTIONS.filter((q) => q.lessonId === 'l_gosterge_panel');
    const usedLightIds = new Set(manualDash.map((m) => m.dashboardLightId));
    const extraDash = DASHBOARD_LIGHTS.filter((d) => !usedLightIds.has(d.id)).map((d) =>
      buildDashboardQuestion(d.id)
    );
    base = pickFreshQuestions([...manualDash, ...extraDash], 7, seenIds);
  } else {
    const allInLesson = ALL_QUESTIONS.filter((q) => q.lessonId === lessonId);
    base = pickFreshQuestions(allInLesson, Math.min(7, allInLesson.length), seenIds);
  }

  return injectPastMistakes(base, mistakeIds, 2);
}

/**
 * Generates an official Turkish MEB e-Sınav exam prioritizing UNSEEN questions
 * and deduplicating traffic signs & dashboard lights so zero repeats happen!
 */
export function generateMebExam(
  mode: 'meb50' | 'mini15',
  seenIds: string[] = []
): Question[] {
  const quotas: Record<SubjectId, number> =
    mode === 'meb50'
      ? { trafik: 23, ilkyardim: 12, motor: 9, adab: 6 }
      : { trafik: 7, ilkyardim: 4, motor: 2, adab: 2 };

  const trafikBase = ALL_QUESTIONS.filter((q) => q.subject === 'trafik');
  const existingSignIds = new Set(trafikBase.map((q) => q.signId).filter(Boolean));
  const extraSignQs = TRAFFIC_SIGNS.filter((s) => !existingSignIds.has(s.id)).map((s) =>
    buildSignQuestion(s.id)
  );

  const motorBase = ALL_QUESTIONS.filter((q) => q.subject === 'motor');
  const existingDashIds = new Set(motorBase.map((q) => q.dashboardLightId).filter(Boolean));
  const extraDashQs = DASHBOARD_LIGHTS.filter((d) => !existingDashIds.has(d.id)).map((d) =>
    buildDashboardQuestion(d.id)
  );

  const ilkyardimPicked = pickFreshQuestions(
    ALL_QUESTIONS.filter((q) => q.subject === 'ilkyardim'),
    quotas.ilkyardim,
    seenIds
  );
  const trafikPicked = pickFreshQuestions(
    [...trafikBase, ...extraSignQs],
    quotas.trafik,
    seenIds
  );
  const motorPicked = pickFreshQuestions(
    [...motorBase, ...extraDashQs],
    quotas.motor,
    seenIds
  );
  const adabPicked = pickFreshQuestions(
    ALL_QUESTIONS.filter((q) => q.subject === 'adab'),
    quotas.adab,
    seenIds
  );

  return [...ilkyardimPicked, ...trafikPicked, ...motorPicked, ...adabPicked];
}

export function findQuestionById(id: string): Question | undefined {
  const found = ALL_QUESTIONS.find((q) => q.id === id);
  if (found) return found;
  if (id.startsWith('sign_q_')) {
    return buildSignQuestion(id.replace('sign_q_', ''));
  }
  if (id.startsWith('dash_q_')) {
    return buildDashboardQuestion(id.replace('dash_q_', ''));
  }
  return undefined;
}
