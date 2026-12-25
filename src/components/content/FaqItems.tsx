import { ChevronDown } from 'lucide-react';

/** Questions that open in place. Plain details elements: they work before any script loads. */
export function FaqItems({
  items,
  open = false,
}: {
  items: { id: string; question: string; answer: string }[];
  /** Starts with every answer showing. */
  open?: boolean;
}) {
  return (
    <div className="grid divide-y divide-line">
      {items.map((item) => (
        <details key={`${item.id}-${open}`} open={open} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium transition-colors hover:text-accent-ink [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-muted transition-transform duration-base group-open:rotate-180"
            />
          </summary>
          <p className="max-w-2xl pb-6 whitespace-pre-line text-muted type-body">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export const faqJsonLd = (items: { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
});
