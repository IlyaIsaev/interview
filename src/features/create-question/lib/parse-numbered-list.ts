export const NUMBERED_LIST_ERROR = "Use a numbered list (1. …, 2. …)";

type Ok<TValue> = { readonly ok: true; readonly value: TValue };
type Err<TError> = { readonly ok: false; readonly error: TError };
type Result<TValue, TError = string> = Ok<TValue> | Err<TError>;

const NUMBERED_ITEM_LINE = /^\s*\d+[.)](?:\s+(.*))?$/;

export const parseNumberedList = (text: string): Result<readonly string[]> => {
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: NUMBERED_LIST_ERROR };
  }

  const items: string[] = [];
  let current: string[] | null = null;

  for (const line of trimmed.split("\n")) {
    const match = NUMBERED_ITEM_LINE.exec(line);

    if (match !== null) {
      if (current !== null) {
        const body = current.join("\n").trim();

        if (body.length > 0) {
          items.push(body);
        }
      }

      current = [match[1] ?? ""];

      continue;
    }

    if (current === null) {
      return { ok: false, error: NUMBERED_LIST_ERROR };
    }

    current = [...current, line];
  }

  if (current !== null) {
    const body = current.join("\n").trim();

    if (body.length > 0) {
      items.push(body);
    }
  }

  if (items.length === 0) {
    return { ok: false, error: NUMBERED_LIST_ERROR };
  }

  return { ok: true, value: items };
};
