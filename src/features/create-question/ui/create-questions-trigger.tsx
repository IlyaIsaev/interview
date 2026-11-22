import { useForm } from "@tanstack/react-form";
import { ListOrdered } from "lucide-react";
import type { ReactNode } from "react";
import * as v from "valibot";
import { NUMBERED_LIST_ERROR, parseNumberedList } from "../lib/parse-numbered-list";
import { useCreateQuestions } from "../model/use-create-questions";
import { STANDARD_FORM_OPTIONS, shouldShowFieldError } from "@/shared/ui/standard-form";
import { Button } from "@/shared/ui-kit/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/ui-kit/components/ui/field";
import { Input } from "@/shared/ui-kit/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui-kit/components/ui/sheet";
import { Spinner } from "@/shared/ui-kit/components/ui/spinner";
import { Textarea } from "@/shared/ui-kit/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui-kit/components/ui/tooltip";

const createQuestionsFormSchema = v.object({
  topic: v.pipe(v.string(), v.trim()),
  list: v.pipe(
    v.string(),
    v.check((value) => parseNumberedList(value).ok, NUMBERED_LIST_ERROR),
  ),
});

export function CreateQuestionsTrigger(): ReactNode {
  const { isOpen, onOpenChange, onSave } = useCreateQuestions();
  const form = useForm({
    ...STANDARD_FORM_OPTIONS,
    defaultValues: {
      topic: "",
      list: "",
    },
    validators: {
      onDynamic: createQuestionsFormSchema,
    },
    onSubmit: async ({ value }) => {
      const parsed = parseNumberedList(value.list);

      if (!parsed.ok) {
        return;
      }

      const didSave = await onSave({ bodies: parsed.value, topic: value.topic.trim() });

      if (didSave) {
        form.reset();
      }
    },
  });

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);

        if (!open) {
          form.reset();
        }
      }}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <span className="inline-flex">
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Create questions from a list"
                  />
                }
              >
                <ListOrdered data-icon="inline-start" />
              </SheetTrigger>
            </span>
          }
        />
        <TooltipContent side="left">Add a list of questions</TooltipContent>
      </Tooltip>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <form
          className="flex h-full flex-col"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <SheetHeader>
            <SheetTitle>Add a list of questions</SheetTitle>
            <SheetDescription>
              Paste a numbered list. Each item becomes its own question.
            </SheetDescription>
          </SheetHeader>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <>
                <FieldGroup className="flex min-h-0 flex-1 flex-col gap-3 px-4">
                  <form.Field name="topic">
                    {(field) => {
                      const isInvalid = shouldShowFieldError(field);

                      return (
                        <Field
                          data-invalid={isInvalid || undefined}
                          data-disabled={isSubmitting || undefined}
                        >
                          <FieldLabel htmlFor={field.name}>Topic</FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            disabled={isSubmitting}
                            value={field.state.value}
                            placeholder="Optional"
                            aria-invalid={isInvalid || undefined}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              field.handleChange(event.target.value);
                            }}
                          />
                          {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                        </Field>
                      );
                    }}
                  </form.Field>
                  <form.Field name="list">
                    {(field) => {
                      const isInvalid = shouldShowFieldError(field);

                      return (
                        <Field
                          className="flex min-h-0 flex-1 flex-col"
                          data-invalid={isInvalid || undefined}
                          data-disabled={isSubmitting || undefined}
                        >
                          <FieldLabel htmlFor={field.name}>Questions</FieldLabel>
                          <Textarea
                            id={field.name}
                            name={field.name}
                            autoFocus
                            disabled={isSubmitting}
                            value={field.state.value}
                            placeholder={"1. First question\n2. Second question"}
                            aria-invalid={isInvalid || undefined}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              field.handleChange(event.target.value);
                            }}
                            className="min-h-48 flex-1 resize-none text-base md:text-sm"
                          />
                          {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                        </Field>
                      );
                    }}
                  </form.Field>
                </FieldGroup>
                <SheetFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
                    Create questions
                  </Button>
                </SheetFooter>
              </>
            )}
          </form.Subscribe>
        </form>
      </SheetContent>
    </Sheet>
  );
}
