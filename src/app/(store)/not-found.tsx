import Link from 'next/link';
import { RoadScene } from '@/components/content/RoadScene';
import { Button } from '@/components/ui/button';
import { getPagesContent } from '@/server/content';

export default async function NotFound() {
  const { notFound } = await getPagesContent();
  return (
    <RoadScene mode="lost" code="Error 404" title={notFound.title} text={notFound.text} search>
      <Button asChild>
        <Link href="/shop" prefetch={false}>
          Go to the shop
        </Link>
      </Button>
      <Button asChild variant="secondary">
        <Link href="/">Home</Link>
      </Button>
    </RoadScene>
  );
}
