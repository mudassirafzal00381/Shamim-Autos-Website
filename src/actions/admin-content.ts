'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, fieldProblem, invalid } from '@/lib/action-result';
import {
  aboutSchema,
  BLOG_CATEGORIES,
  type FaqInput,
  faqSchema,
  homeSchema,
  isPolicySlug,
  type PagesInput,
  pagesSchema,
} from '@/lib/content';
import {
  type BlogInput,
  blogSchema,
  type GalleryInput,
  gallerySchema,
  type LookbookInput,
  lookbookSchema,
  type PolicyInput,
  policySchema,
  type PromoInput,
  promoSchema,
  type TestimonialInput,
  testimonialSchema,
} from '@/schemas/admin-content';
import {
  deleteBlogPost,
  deleteFaq,
  deleteGalleryItem,
  deleteLookbook,
  deletePromo,
  deleteTestimonial,
  saveAbout,
  saveBlogPost,
  saveFaq,
  saveGalleryItem,
  saveHome,
  saveLookbook,
  savePages,
  savePolicy,
  savePromo,
  saveTestimonial,
} from '@/server/admin/content';
import { withAdmin } from '@/server/admin/session';
import { db } from '@/server/db';

// Every save refreshes the public pages that show it, so changes appear without a new deploy.

const id = z.string().min(1).max(40);
const optionalId = id.nullable();
const missing = { ok: false as const, message: 'That item was not found. Reload the page.' };

const refresh = (...paths: string[]) => {
  for (const path of paths) revalidatePath(path);
  revalidatePath('/admin', 'layout');
};

export async function homeAction(input: z.input<typeof homeSchema>): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = homeSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await saveHome(parsed.data, admin);
    // The About page shows the same counters.
    refresh('/', '/about');
    return { ok: true };
  });
}

export async function promoAction(promoId: string | null, input: PromoInput): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = promoSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(promoId).success) return missing;
    await savePromo(promoId, parsed.data, admin);
    refresh('/');
    return { ok: true };
  });
}

export async function deletePromoAction(promoId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(promoId).success) return missing;
    await deletePromo(promoId, admin);
    refresh('/');
    return { ok: true };
  });
}

export async function testimonialAction(
  itemId: string | null,
  input: TestimonialInput,
): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = testimonialSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(itemId).success) return missing;
    await saveTestimonial(itemId, parsed.data, admin);
    refresh('/');
    return { ok: true };
  });
}

export async function deleteTestimonialAction(itemId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(itemId).success) return missing;
    await deleteTestimonial(itemId, admin);
    refresh('/');
    return { ok: true };
  });
}

export async function aboutAction(input: z.input<typeof aboutSchema>): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = aboutSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await saveAbout(parsed.data, admin);
    refresh('/about');
    return { ok: true };
  });
}

export async function pagesAction(input: PagesInput): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = pagesSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await savePages(parsed.data, admin);
    // The "page not found" words can show at any address.
    revalidatePath('/', 'layout');
    return { ok: true };
  });
}

export async function galleryAction(itemId: string | null, input: GalleryInput): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = gallerySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(itemId).success) return missing;
    await saveGalleryItem(itemId, parsed.data, admin);
    refresh('/gallery', '/about');
    return { ok: true };
  });
}

export async function deleteGalleryAction(itemId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(itemId).success) return missing;
    await deleteGalleryItem(itemId, admin);
    refresh('/gallery', '/about');
    return { ok: true };
  });
}

export async function policyAction(slug: string, input: PolicyInput): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!isPolicySlug(slug)) return missing;
    const parsed = policySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await savePolicy(slug, parsed.data, admin);
    refresh(`/policies/${slug}`);
    return { ok: true };
  });
}

export async function faqAction(faqId: string | null, input: FaqInput): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    const parsed = faqSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(faqId).success) return missing;
    await saveFaq(faqId, parsed.data, admin);
    refresh('/faq');
    return { ok: true };
  });
}

export async function deleteFaqAction(faqId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(faqId).success) return missing;
    await deleteFaq(faqId, admin);
    refresh('/faq');
    return { ok: true };
  });
}

export async function lookbookAction(
  itemId: string | null,
  input: LookbookInput,
): Promise<ActionResult<{ id: string }>> {
  return withAdmin('content', async (admin) => {
    const parsed = lookbookSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(itemId).success) return missing;
    const before = itemId
      ? await db().lookbookItem.findUnique({ where: { id: itemId }, select: { slug: true } })
      : null;
    const saved = await saveLookbook(itemId, parsed.data, admin);
    if (!saved) return fieldProblem('slug', 'Another look already uses this address.');
    refresh('/lookbook', `/lookbook/${saved.slug}`, '/', ...(before ? [`/lookbook/${before.slug}`] : []));
    return { ok: true, id: saved.id };
  });
}

export async function deleteLookbookAction(itemId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(itemId).success) return missing;
    const slug = await deleteLookbook(itemId, admin);
    refresh('/lookbook', `/lookbook/${slug}`, '/');
    return { ok: true };
  });
}

const blogLists = ['/', '/blog', ...BLOG_CATEGORIES.map(({ key }) => `/blog/category/${key}`)];

export async function blogAction(
  postId: string | null,
  input: BlogInput,
): Promise<ActionResult<{ id: string }>> {
  return withAdmin('content', async (admin) => {
    const parsed = blogSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    if (!optionalId.safeParse(postId).success) return missing;
    const before = postId
      ? await db().blogPost.findUnique({ where: { id: postId }, select: { slug: true } })
      : null;
    const saved = await saveBlogPost(postId, parsed.data, admin);
    if (!saved) return fieldProblem('slug', 'Another post already uses this address.');
    refresh(...blogLists, `/blog/${saved.slug}`, ...(before ? [`/blog/${before.slug}`] : []));
    return { ok: true, id: saved.id };
  });
}

export async function deleteBlogAction(postId: string): Promise<ActionResult> {
  return withAdmin('content', async (admin) => {
    if (!id.safeParse(postId).success) return missing;
    const slug = await deleteBlogPost(postId, admin);
    refresh(...blogLists, `/blog/${slug}`);
    return { ok: true };
  });
}
