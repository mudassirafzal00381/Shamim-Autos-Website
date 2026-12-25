import { organizationLd, shopLd, websiteLd } from '@/lib/structured-data';
import { getPriceRange } from '@/server/seo';
import { getStoreInfo } from '@/server/store-info';
import { JsonLd } from './JsonLd';

/** The shop's facts from Settings for search engines. `whole` adds the business and the website, for the home page. */
export async function ShopJsonLd({ whole = false }: { whole?: boolean }) {
  const [store, prices] = await Promise.all([getStoreInfo(), getPriceRange()]);
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [organizationLd(store), ...(whole ? [websiteLd()] : []), shopLd(store, prices)],
      }}
    />
  );
}
