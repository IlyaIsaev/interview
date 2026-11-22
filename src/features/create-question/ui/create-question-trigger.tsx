import { useEventListener } from "@reactuses/core";
import { Link, useMatch, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui-kit/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui-kit/components/ui/tooltip";

export function CreateQuestionTrigger(): ReactNode {
  const navigate = useNavigate();
  const isCreateOpened = useMatch({
    from: "/questions/create",
    shouldThrow: false,
    select: () => true,
  });

  useEventListener("keydown", (event) => {
    if (isCreateOpened) return;

    const isNewShortcut =
      (event.key === "j" || event.key === "J") && (event.metaKey || event.ctrlKey);

    if (
      !isNewShortcut ||
      event.altKey ||
      event.shiftKey ||
      event.repeat ||
      event.isComposing ||
      event.defaultPrevented
    ) {
      return;
    }

    event.preventDefault();

    void navigate({ to: "/questions/create" });
  });

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            nativeButton={false}
            aria-label="Create question"
            render={<Link to="/questions/create" />}
          />
        }
      >
        <Plus data-icon="inline-start" />
      </TooltipTrigger>
      <TooltipContent side="left">Create a question (⌘J)</TooltipContent>
    </Tooltip>
  );
}
