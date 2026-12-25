import type { Metadata } from 'next';
import { BlogList } from '@/components/content/BlogList';
import { pageMetadata } from '@/lib/seo';
import { BLOG_CATEGORIES } from '@/lib/content';
import { getBlogCategories } from '@/server/content';
import { notFound } from 'next/navigation';

export const revalidate = 600;
export const dynamicParams = false;
export const generateStaticParams = () => BLOG_CATEGORIES.map(({ key }) => ({ category: key }));

type Props = { params: Promise<{ category: string }> };

const find = async (params: Props['params']) => {
  const { category } = await params;
  return BLOG_CATEGORIES.find((item) => item.key === category);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await find(params);
  if (!category) return {};
  const used = (await getBlogCategories()).some((item) => item.key === category.key);
  return pageMetadata({
    title: `${category.label} tips`,
    description: `${category.label}: short, practical advice from the Shamim Autos workshop.`,
    path: `/blog/category/${category.key}`,
    index: used,
  });
}

export default async function BlogCategoryPage({ params }: Props) {
  const category = await find(params);
  if (!category) notFound();
  return <BlogList category={category} />;
}
