import { Markdown } from "@tanstack/markdown/react";
import { useFormatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { HotkeyChord } from "@tanstack/react-hotkeys";
import { highlightMarkdownCode } from "@/shared/ui/highlight-markdown";
import { Button } from "@/shared/ui-kit/components/ui/button";
import { QuestionMenu } from "@/widgets/question-menu";
import { Route as QuestionIdRoute } from "./$id";

const SHOW_ANSWER_HOTKEY = "Mod+J" as const satisfies HotkeyChord;

export const Route = createFileRoute("/questions/$id/")({
  component: QuestionPage,
});

function QuestionPage() {
  const { question } = QuestionIdRoute.useLoaderData();
  const hasAnswer = question.answer.length > 0;
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const formatForDisplay = useFormatForDisplay();
  const canShowAnswer = hasAnswer && !isAnswerVisible;

  useHotkey(SHOW_ANSWER_HOTKEY, () => setIsAnswerVisible(true), {
    enabled: canShowAnswer,
  });

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6">
      <div className="group flex h-[70svh] w-[70vw] max-w-[1200px] [--question-actions-hover-delay:0ms]">
        <article className="question prose min-w-0 h-full max-w-none flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&>:first-child]:mt-0">
          <Markdown highlighter={highlightMarkdownCode}>{question.body}</Markdown>
          {canShowAnswer ? (
            <Button className="mt-6" type="button" onClick={() => setIsAnswerVisible(true)}>
              Show answer
              <kbd className="ml-2 font-sans text-xs opacity-70">
                {formatForDisplay(SHOW_ANSWER_HOTKEY)}
              </kbd>
            </Button>
          ) : null}
          {hasAnswer && isAnswerVisible ? (
            <>
              <hr />
              <Markdown highlighter={highlightMarkdownCode}>{question.answer}</Markdown>
            </>
          ) : null}
        </article>
        <QuestionMenu variant="active" question={question} orientation="vertical" />
      </div>
    </main>
  );
}
