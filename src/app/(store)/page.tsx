import type { Metadata } from 'next';
import Link from 'next/link';
import { ShopJsonLd } from '@/components/content/ShopJsonLd';
import { PostCard } from '@/components/content/PostCard';
import { BrandMarquee } from '@/components/home/BrandMarquee';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { FinalBand } from '@/components/home/FinalBand';
import { Hero } from '@/components/home/Hero';
import { Lookbook } from '@/components/home/Lookbook';
import { Machine } from '@/components/home/Machine';
import { PromoStrip } from '@/components/home/PromoStrip';
import { Rail } from '@/components/home/Rail';
import { Reveal } from '@/components/motion/Reveal';
import { Services } from '@/components/home/Services';
import { SmoothScroll } from '@/components/home/SmoothScroll';
import { Story } from '@/components/home/Story';
import { Testimonials } from '@/components/home/Testimonials';
import { TrustStrip } from '@/components/home/TrustStrip';
import { Worlds } from '@/components/home/Worlds';
import { ProductCard } from '@/components/product/ProductCard';
import { SectionHeading } from '@/components/ui/section-heading';
import { pageMetadata } from '@/lib/seo';
import { VEHICLES } from '@/config/vehicles';
import { getCategoryTree } from '@/server/catalogue';
import { activePromos, getBlogPosts, getHomeContent, getTestimonials } from '@/server/content';
import { bestSellers, homeCategories, homeLooks, machineStops, stockedBrands } from '@/server/home';
import { getServices } from '@/server/services';
import { getStoreInfo } from '@/server/store-info';

// Saving in Content, Home page refreshes this page at once; the ten minutes start and stop scheduled banners.
export const revalidate = 600;

const MAKES = VEHICLES.map((make) => make.name);

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStoreInfo();
  const page = pageMetadata({ title: store.seoTitle, description: store.seoDescription, path: '/' });
  return { ...page, title: { absolute: store.seoTitle } };
}

export default async function HomePage() {
  const home = await getHomeContent();
  const { sections } = home;
  const [store, promos, tree, categories, stops, best, looks, services, brands, testimonials, posts] =
    await Promise.all([
      getStoreInfo(),
      activePromos(),
      getCategoryTree(),
      homeCategories(home.featuredCategoryIds),
      sections.machine.show ? machineStops() : [],
      sections.bestSellers.show ? bestSellers() : [],
      sections.lookbook.show ? homeLooks() : null,
      sections.services.show ? getServices() : [],
      home.brands.length ? home.brands : stockedBrands(),
      sections.testimonials.show ? getTestimonials() : [],
      sections.blog.show ? getBlogPosts(3) : [],
    ]);

  return (
    <>
      <ShopJsonLd whole />
      <PromoStrip promos={promos} />
      <Hero hero={home.hero} />
      <TrustStrip items={home.trust} />
      <Worlds worlds={home.worlds} tree={tree} />
      {sections.categories.show && <CategoryGrid heading={sections.categories} categories={categories} />}
      <Machine heading={sections.machine} stops={stops} />

      {best.length > 0 && (
        <section
          aria-labelledby="home-best"
          className="container-page grid gap-8 overflow-hidden py-section lg:gap-12"
        >
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              id="home-best"
              title={sections.bestSellers.title}
              description={sections.bestSellers.text}
            />
            <Link
              href="/shop"
              prefetch={false}
              className="inline-flex min-h-11 items-center font-medium text-accent-ink underline underline-offset-4"
            >
              Shop everything
            </Link>
          </Reveal>
          <Reveal>
            <Rail label="Best sellers" itemClassName="w-[68vw] max-w-72">
              {best.map((card) => (
                <ProductCard key={card.id} card={card} />
              ))}
            </Rail>
          </Reveal>
        </section>
      )}

      <Lookbook heading={sections.lookbook} looks={looks} />
      <Services heading={sections.services} services={services} />
      <Story story={home.story} counters={home.counters} />
      <BrandMarquee makes={MAKES} brands={brands} />
      <Testimonials heading={sections.testimonials} items={testimonials} google={store.google} />

      {posts.length > 0 && (
        <section aria-labelledby="home-blog" className="container-page grid gap-8 py-section lg:gap-12">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading id="home-blog" title={sections.blog.title} description={sections.blog.text} />
            <Link
              href="/blog"
              prefetch={false}
              className="inline-flex min-h-11 items-center font-medium text-accent-ink underline underline-offset-4"
            >
              All tips
            </Link>
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:gap-6">
            {posts.map((post, index) => (
              <Reveal
                as="li"
                key={post.slug}
                index={index}
                className={index === 0 ? 'sm:col-span-2' : undefined}
              >
                <PostCard post={post} wide={index === 0} />
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <FinalBand cta={home.finalCta} />
      <SmoothScroll />
    </>
  );
}
