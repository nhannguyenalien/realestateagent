import { safeVideoUrl } from "./property-media";

/** SchoolsAI `/api/v1/chat` takes one question string, so the database results travel inside it. */
export const MAX_QUESTION_LENGTH = 10_000;

type Row = Record<string, unknown>;

// Keep media words (image, photo, video) out of this text: the chat API reads them as a media request.
const preamble = "Reply in plain text without Markdown, HTML or links. The interface already shows a card with a details button for each listing. Published database search context (use these results for this answer):";

function compactRow({ id, imageUrl, videoUrl, description, ...row }: Row, descriptionLength: number) {
  return {
    ...row,
    ...(descriptionLength && description ? { description: String(description).slice(0, descriptionLength) } : {}),
    hasVideo: Boolean(safeVideoUrl(videoUrl)),
  };
}

/**
 * Appends the search context to the customer's message. When it is too long, descriptions are
 * shortened first, then results are dropped from the end. `shownResults` is how many search
 * results the model received, so the interface can show cards for the same ones.
 */
export function buildAdvisorQuestion(message: string, context?: Row): { question: string; shownResults?: number } {
  if (!context) return { question: message };
  const focused = context.focusedProperty as Row | undefined;
  const results = context.searchResults as Row[] | undefined;

  const compose = (descriptionLength: number, count: number) => {
    const omitted = results ? results.length - count : 0;
    return `${message}\n\n${preamble}\n${JSON.stringify({
      ...context,
      ...(focused ? { focusedProperty: compactRow(focused, descriptionLength) } : {}),
      ...(results ? { searchResults: results.slice(0, count).map(row => compactRow(row, descriptionLength)) } : {}),
      ...(omitted ? { omittedResults: omitted } : {}),
    })}`;
  };

  let count = results?.length ?? 0;
  let question = "";
  for (const descriptionLength of [1000, 300, 120, 0]) {
    question = compose(descriptionLength, count);
    if (question.length <= MAX_QUESTION_LENGTH) break;
  }
  while (question.length > MAX_QUESTION_LENGTH && count > 0) question = compose(0, --count);

  return { question, ...(results ? { shownResults: count } : {}) };
}
