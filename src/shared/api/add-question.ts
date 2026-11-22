import * as v from "valibot";

export const addQuestionInputSchema = v.object({
  body: v.pipe(v.string(), v.trim(), v.minLength(1, "Question cannot be empty")),
  answer: v.pipe(v.string(), v.trim()),
  topic: v.pipe(v.string(), v.trim()),
});

export const addQuestionsInputSchema = v.object({
  questions: v.pipe(
    v.array(
      v.object({
        body: v.pipe(v.string(), v.trim(), v.minLength(1, "Question cannot be empty")),
        topic: v.pipe(v.string(), v.trim()),
      }),
    ),
    v.minLength(1, "Add at least one question"),
  ),
});
