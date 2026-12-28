import type { Prisma } from "@prisma/client";
import { RETIRED_CONTENT_IDS, RETIRED_QUESTION_IDS } from "../data/retired";

const retired = new Set(RETIRED_QUESTION_IDS);

/** Taken out of the app: never put it in a daily set or offer it as a swap. */
export const isRetired = (questionId: string) => retired.has(questionId);

/** Questions the app offers today, for counts shown to everyone. */
export const CURRENT_QUESTIONS: Prisma.QuestionWhereInput = {
  id: { notIn: RETIRED_QUESTION_IDS },
};

/**
 * What one person sees in lists, search and progress: everything on offer, plus
 * retired questions they worked on. Their history should not shrink because we
 * changed our minds about a question.
 */
export const questionsVisibleTo = (userId: string): Prisma.QuestionWhereInput => ({
  OR: [CURRENT_QUESTIONS, { progress: { some: { userId, attemptCount: { gt: 0 } } } }],
});

/** Library items on offer. Answers to retired ones live on the question page. */
export const CURRENT_CONTENT: Prisma.DeepDiveContentWhereInput = {
  id: { notIn: RETIRED_CONTENT_IDS },
};
