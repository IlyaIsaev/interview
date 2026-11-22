import { useEvent } from "@reactuses/core";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { updateQuestion } from "@/server/questions";
import { getActionErrorMessage } from "@/shared/auth";
import { toast } from "@/shared/ui-kit/components/ui/toast";

type UseUpdateQuestionParams = {
  readonly id: number;
  readonly body: string;
  readonly answer: string;
  readonly topic: string;
};

type UpdateQuestionValues = {
  readonly body: string;
  readonly answer: string;
  readonly topic: string;
};

type UseUpdateQuestionResult = {
  readonly question: UseUpdateQuestionParams;
  readonly onSave: (values: UpdateQuestionValues) => Promise<void>;
  readonly onCancel: () => void;
};

export const useUpdateQuestion = ({
  id,
  body,
  answer,
  topic,
}: UseUpdateQuestionParams): UseUpdateQuestionResult => {
  const navigate = useNavigate();
  const router = useRouter();
  const question = { id, body, answer, topic };

  const onCancel = useEvent(() => {
    router.history.back();
  });

  const onSave = useEvent(
    async ({ body: nextBody, answer: nextAnswer, topic: nextTopic }: UpdateQuestionValues) => {
      const trimmedBody = nextBody.trim();
      const trimmedAnswer = nextAnswer.trim();
      const trimmedTopic = nextTopic.trim();

      if (
        trimmedBody === question.body &&
        trimmedAnswer === question.answer &&
        trimmedTopic === question.topic
      ) {
        await navigate({ to: "/questions/$id", params: { id: String(id) } });

        return;
      }

      try {
        await updateQuestion({
          data: { id, body: trimmedBody, answer: trimmedAnswer, topic: trimmedTopic },
        });
        await router.invalidate();
      } catch (error) {
        toast.add({ title: getActionErrorMessage(error), type: "error" });

        return;
      }

      toast.add({ title: "Updated" });

      await navigate({ to: "/questions/$id", params: { id: String(id) } });
    },
  );

  return {
    question,
    onSave,
    onCancel,
  };
};
