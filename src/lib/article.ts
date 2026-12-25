import { slugify } from './content';
import { type RichNode, richTextPlain } from './rich-text';

// Long pages (posts and policies): heading anchors, reading time and where the products go. Pure functions.

export type ArticleHeading = { id: string; text: string; level: 2 | 3 };

/** Gives every heading an id for the table of contents. */
export function prepareArticle(doc: RichNode | null | undefined) {
  const headings: ArticleHeading[] = [];
  const used = new Map<string, number>();
  const content = (doc?.content ?? []).map((node) => {
    if (node.type !== 'heading') return node;
    const text = richTextPlain(node).trim();
    if (!text) return node;
    const base = slugify(text) || 'section';
    const times = used.get(base) ?? 0;
    used.set(base, times + 1);
    const id = times ? `${base}-${times + 1}` : base;
    headings.push({ id, text, level: node.attrs?.level === 3 ? 3 : 2 });
    return { ...node, attrs: { ...node.attrs, id } };
  });
  return { content, headings, minutes: readingMinutes(doc) };
}

/** At 200 words a minute, and never less than one. */
export const readingMinutes = (doc: RichNode | null | undefined) =>
  Math.max(1, Math.round(richTextPlain(doc).split(/\s+/).filter(Boolean).length / 200));

/** Splits an article before its third main heading, so products sit inside it. Short articles are not split. */
export function splitArticle(content: RichNode[]): [RichNode[], RichNode[]] {
  const starts = content.flatMap((node, index) =>
    node.type === 'heading' && node.attrs?.level !== 3 ? [index] : [],
  );
  const at = starts[2] ?? content.length;
  return [content.slice(0, at), content.slice(at)];
}
