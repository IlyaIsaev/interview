import { useEvent } from "@reactuses/core";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { createQuestions } from "@/server/questions";
import { getActionErrorMessage } from "@/shared/auth";
import { toast } from "@/shared/ui-kit/components/ui/toast";

type CreateQuestionsValues = {
  readonly bodies: readonly string[];
  readonly topic: string;
};

type UseCreateQuestionsResult = {
  readonly isOpen: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSave: (values: CreateQuestionsValues) => Promise<boolean>;
};

export const useCreateQuestions = (): UseCreateQuestionsResult => {
  const navigate = useNavigate();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const onOpenChange = useEvent((open: boolean) => {
    setIsOpen(open);
  });

  const onSave = useEvent(async ({ bodies, topic }: CreateQuestionsValues): Promise<boolean> => {
    let created;

    try {
      created = await createQuestions({
        data: {
          questions: bodies.map((body) => ({ body, topic })),
        },
      });
    } catch (error) {
      toast.add({ title: getActionErrorMessage(error), type: "error" });

      return false;
    }

    toast.add({
      title: created.length === 1 ? "Created" : `Created ${String(created.length)} questions`,
    });

    setIsOpen(false);

    await router.invalidate();

    const first = created[0];

    if (created.length === 1 && first !== undefined) {
      await navigate({ to: "/questions/$id", params: { id: String(first.id) } });

      return true;
    }

    await navigate({ to: "/questions" });

    return true;
  });

  return {
    isOpen,
    onOpenChange,
    onSave,
  };
};
