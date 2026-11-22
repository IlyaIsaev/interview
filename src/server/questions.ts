import { createServerFn } from "@tanstack/react-start";
import { and, eq, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { chunk } from "es-toolkit";
import { createDb } from "@/server/db/client";
import { questions } from "@/server/db/schema";
import { pickRandom } from "@/server/pick-random";
import { ensureSession } from "@/server/session";
import { addQuestionInputSchema, addQuestionsInputSchema } from "@/shared/api/add-question";
import { questionsInputSchema } from "@/shared/api/list-questions";
import { parseQuestionPathId, questionIdSchema } from "@/shared/api/question";
import { updateQuestionInputSchema } from "@/shared/api/update-question";

const MAX_ROWS_PER_INSERT = 20;

export type Question = typeof questions.$inferSelect;

export const NO_QUESTIONS_FOUND_MESSAGE = "No questions found";

export const isNoQuestionsFoundError = (error: unknown): boolean =>
  error instanceof Error && error.message.includes(NO_QUESTIONS_FOUND_MESSAGE);

export const getRandomQuestion = createServerFn({ method: "GET" }).handler(
  async (): Promise<Question> => {
    const db = createDb();
    const ids = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.archived, false))
      .all();

    const picked = pickRandom(ids);

    if (!picked) throw new Error(NO_QUESTIONS_FOUND_MESSAGE);

    const [question] = await db
      .select()
      .from(questions)
      .where(and(eq(questions.id, picked.id), eq(questions.archived, false)))
      .all();

    if (!question) throw new Error(NO_QUESTIONS_FOUND_MESSAGE);

    return question;
  },
);

export const getQuestion = createServerFn({ method: "GET" })
  .validator((id: unknown): number | null =>
    typeof id === "string" ? parseQuestionPathId(id) : null,
  )
  .handler(async ({ data: id }): Promise<Question | null> => {
    if (id === null) return null;

    const question = await createDb()
      .select()
      .from(questions)
      .where(and(eq(questions.id, id), eq(questions.archived, false)))
      .get();

    return question ?? null;
  });

type LoadQuestionsInput = {
  readonly archived: boolean;
  readonly query: string;
};

const loadQuestions = ({ archived, query }: LoadQuestionsInput): Promise<Question[]> => {
  const textMatch: SQL | undefined =
    query.length > 0 ? sql`instr(lower(${questions.body}), lower(${query})) > 0` : undefined;

  return createDb()
    .select()
    .from(questions)
    .where(and(eq(questions.archived, archived), textMatch))
    .orderBy(sql`${questions.body} COLLATE NOCASE`)
    .all();
};

export const getQuestions = createServerFn({ method: "GET" })
  .validator(questionsInputSchema)
  .handler(async ({ data: { query } }): Promise<Question[]> => {
    return loadQuestions({ archived: false, query });
  });

export const getArchivedQuestions = createServerFn({ method: "GET" })
  .validator(questionsInputSchema)
  .handler(async ({ data: { query } }): Promise<Question[]> => {
    return loadQuestions({ archived: true, query });
  });

export const archiveQuestion = createServerFn({ method: "POST" })
  .validator(questionIdSchema)
  .handler(async ({ data: id }) => {
    await ensureSession();

    const { meta } = await createDb()
      .update(questions)
      .set({ archived: true })
      .where(and(eq(questions.id, id), eq(questions.archived, false)))
      .run();

    if (meta.changes === 0) throw new Error("Question not found");
  });

export const restoreQuestion = createServerFn({ method: "POST" })
  .validator(questionIdSchema)
  .handler(async ({ data: id }) => {
    await ensureSession();

    const { meta } = await createDb()
      .update(questions)
      .set({ archived: false })
      .where(and(eq(questions.id, id), eq(questions.archived, true)))
      .run();

    if (meta.changes === 0) throw new Error("Question not found");
  });

export const deleteQuestion = createServerFn({ method: "POST" })
  .validator(questionIdSchema)
  .handler(async ({ data: id }) => {
    await ensureSession();

    const { meta } = await createDb().delete(questions).where(eq(questions.id, id)).run();

    if (meta.changes === 0) throw new Error("Question not found");
  });

export const updateQuestion = createServerFn({ method: "POST" })
  .validator(updateQuestionInputSchema)
  .handler(async ({ data: { id, body, answer, topic } }) => {
    await ensureSession();

    const { meta } = await createDb()
      .update(questions)
      .set({ body, answer, topic })
      .where(and(eq(questions.id, id), eq(questions.archived, false)))
      .run();

    if (meta.changes === 0) throw new Error("Question not found");
  });

export const createQuestion = createServerFn({ method: "POST" })
  .validator(addQuestionInputSchema)
  .handler(async ({ data: { body, answer, topic } }): Promise<Question> => {
    await ensureSession();

    const question = await createDb()
      .insert(questions)
      .values({ body, answer, topic })
      .returning()
      .get();

    if (!question) throw new Error("Failed to create question");

    return question;
  });

export const createQuestions = createServerFn({ method: "POST" })
  .validator(addQuestionsInputSchema)
  .handler(async ({ data: { questions: items } }): Promise<Question[]> => {
    await ensureSession();

    const rows = items.map(({ body, topic }) => ({ body, answer: "", topic }));
    const db = createDb();
    let created: Question[] = [];

    for (const batch of chunk(rows, MAX_ROWS_PER_INSERT)) {
      const part = await db.insert(questions).values(batch).returning().all();
      created = [...created, ...part];
    }

    if (created.length === 0) throw new Error("Failed to create questions");

    return created;
  });
