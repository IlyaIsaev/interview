import { useEvent } from "@reactuses/core";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { createQuestion } from "@/server/questions";
import { getActionErrorMessage } from "@/shared/auth";
import { toast } from "@/shared/ui-kit/components/ui/toast";

type CreateQuestionValues = {
  readonly body: string;
  readonly answer: string;
  readonly topic: string;
};

type UseCreateQuestionResult = {
  readonly onSave: (values: CreateQuestionValues) => Promise<void>;
  readonly onCancel: () => void;
};

export const useCreateQuestion = (): UseCreateQuestionResult => {
  const navigate = useNavigate();
  const router = useRouter();

  const onCancel = useEvent(() => {
    router.history.back();
  });

  const onSave = useEvent(async ({ body, answer, topic }: CreateQuestionValues) => {
    let created;

    try {
      created = await createQuestion({ data: { body, answer, topic } });
    } catch (error) {
      toast.add({ title: getActionErrorMessage(error), type: "error" });

      return;
    }

    toast.add({ title: "Created" });

    await navigate({ to: "/questions/$id", params: { id: String(created.id) } });
  });

  return {
    onSave,
    onCancel,
  };
};
