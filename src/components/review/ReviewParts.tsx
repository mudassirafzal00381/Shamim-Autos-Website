'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from '@/components/ui/image';
import { Rating } from '@/components/ui/rating';
import { productHref } from '@/lib/product';
import type { Reviewable } from '@/server/reviews';

const ReviewForm = dynamic(() => import('./ReviewForm'), {
  ssr: false,
  loading: () => <p className="py-6 text-muted type-body">Opening the form…</p>,
});

type Props = { number: string; accessKey?: string; parts: Reviewable[] };

/** "How are your parts?" on a delivered order: one review for each product. */
export function ReviewParts({ number, accessKey, parts }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState<string>();
  const [sent, setSent] = useState<{ itemId: string; photosMissing: number }>();
  const thanks = useRef<HTMLParagraphElement>(null);

  // The form is gone once it is sent: move to the answer that took its place.
  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  return (
    <section
      id="review"
      aria-labelledby="review-title"
      className="grid scroll-mt-28 gap-5 rounded-card border border-line-strong bg-surface p-5 sm:p-6"
    >
      <div className="grid gap-1">
        <h2 id="review-title" className="type-h3">
          How are your parts?
        </h2>
        <p className="text-muted type-body">Your review helps the next driver choose right.</p>
      </div>
      <ul className="grid gap-5">
        {parts.map((part) => {
          const justSent = sent?.itemId === part.itemId;
          return (
            <li key={part.itemId} className="grid gap-5 border-t border-line pt-5">
              <div className="flex flex-wrap items-center gap-4">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-control bg-carbon">
                  {part.imageUrl && (
                    <Image src={part.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  )}
                </span>
                <span className="grid min-w-40 flex-1 gap-1">
                  <span className="font-medium">{part.name}</span>
                  {part.review && <Rating value={part.review.rating} />}
                </span>
                {!part.review && !justSent && open !== part.itemId && (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Write a review of ${part.name}`}
                    id={`write-${part.itemId}`}
                    onClick={() => setOpen(part.itemId)}
                  >
                    Write a review
                  </Button>
                )}
              </div>
              {(part.review || justSent) && (
                <p
                  ref={justSent ? thanks : undefined}
                  tabIndex={justSent ? -1 : undefined}
                  role={justSent ? 'status' : undefined}
                  className="text-muted outline-none type-body"
                >
                  {part.review?.status === 'APPROVED' ? (
                    <>
                      Your review is on the shop.{' '}
                      <Link
                        href={`${productHref(part.slug)}#reviews`}
                        prefetch={false}
                        className="font-medium text-accent-ink underline underline-offset-4"
                      >
                        See it
                      </Link>
                    </>
                  ) : (
                    'Thank you. We read every review before it goes on the shop.'
                  )}
                  {justSent &&
                    sent.photosMissing > 0 &&
                    ' We could not save your photos. Send them to us on WhatsApp.'}
                </p>
              )}
              {open === part.itemId && !part.review && !justSent && (
                <ReviewForm
                  number={number}
                  accessKey={accessKey}
                  itemId={part.itemId}
                  productName={part.name}
                  onSent={({ photosMissing }) => {
                    setOpen(undefined);
                    setSent({ itemId: part.itemId, photosMissing });
                    router.refresh();
                  }}
                  onCancel={() => {
                    setOpen(undefined);
                    requestAnimationFrame(() => document.getElementById(`write-${part.itemId}`)?.focus());
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
