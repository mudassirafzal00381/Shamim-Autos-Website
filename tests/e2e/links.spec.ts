import { expect, test } from '@playwright/test';

// Follows every link from page to page, like a search engine, and reads what each page says.

/** Words that mean something was left unfinished. */
const UNFINISHED = [
  /\{\{?\s*[a-z_.]+\s*\}?\}/i,
  /\[object Object\]/,
  /\bundefined\b/,
  /\bNaN\b/,
  /lorem ipsum/i,
  /\bTODO\b|\bFIXME\b|\bTBD\b/,
  /Rs\s*(?:null|NaN|undefined)/,
];
/** Lists can be filtered and paged without end. These parts of an address do not lead to other pages. */
const SAME_PAGE = /^\/(?:search|api\/|_next\/|sign-out)/;

test('no link is broken and no page shows an unfinished text', async ({ page, request, baseURL }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'The same links at every width');
  test.setTimeout(600_000);
  await page.goto('/');

  const from = new Map<string, string>([['/', 'the start']]);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [, address] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const { pathname } = new URL(address!);
    if (!from.has(pathname)) from.set(pathname, 'the sitemap');
  }
  const problems: string[] = [];
  const outside = new Set<string>();
  const queue = [...from.keys()];

  const visit = async (path: string) => {
    const answer = await request.get(path, { timeout: 30_000 });
    // A product that another test is just taking away again.
    if (path.startsWith('/product/edge-')) return;
    if (!answer.ok())
      return void problems.push(`${path} answers ${answer.status()}, linked from ${from.get(path)}`);
    if (!(answer.headers()['content-type'] ?? '').includes('text/html')) return;
    const found = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const links = [...doc.querySelectorAll('a')].map((a) => a.getAttribute('href'));
        const sources = [...doc.querySelectorAll('img[src], source[src], video[poster]')].map(
          (node) => node.getAttribute('src') ?? node.getAttribute('poster') ?? '',
        );
        doc.querySelectorAll('script, style, noscript').forEach((node) => node.remove());
        // What screen readers and forms say counts as well.
        const said = [
          ...doc.querySelectorAll('[alt], [aria-label], [placeholder], [title], meta[content]'),
        ].flatMap((node) =>
          ['alt', 'aria-label', 'placeholder', 'title', 'content'].map(
            (name) => node.getAttribute(name) ?? '',
          ),
        );
        return { links, sources, text: [doc.title, doc.body.textContent, ...said].join('\n') };
      },
      await answer.text(),
    );

    for (const pattern of UNFINISHED) {
      const match = pattern.exec(found.text);
      if (match) problems.push(`${path} shows "${match[0]}"`);
    }
    for (const href of found.links) {
      if (!href || href === '#' || /^javascript:/i.test(href)) {
        problems.push(`${path} has a link that goes nowhere (${href})`);
        continue;
      }
      if (/[{}]|%7B|undefined|null\b/.test(href)) problems.push(`${path} links to ${href}`);
      const target = new URL(href, `${baseURL}${path}`);
      if (target.origin !== baseURL) {
        outside.add(href);
        continue;
      }
      // Listing pages differ only by their filters: page two is worth a visit, every mix of filters is not.
      const next = target.pathname + (/^\?page=2$/.test(target.search) ? target.search : '');
      if (SAME_PAGE.test(next) || from.has(next)) continue;
      from.set(next, path);
      queue.push(next);
    }
    for (const source of found.sources) {
      const target = new URL(source || '/missing-picture', baseURL);
      const next = target.pathname;
      if (target.origin !== baseURL || next.startsWith('/_next/') || from.has(next)) continue;
      from.set(next, path);
      queue.push(next);
    }
  };

  while (queue.length) await Promise.all(queue.splice(0, 4).map(visit));

  // Links to other places are not opened, only checked for shape.
  for (const href of outside) {
    if (/wa\.me/.test(href) && !/^https:\/\/wa\.me\/(?:92\d{10})?(?:\?|$)/.test(href))
      problems.push(`WhatsApp link ${href}`);
    if (/^tel:/.test(href) && !/^tel:\+92\d{9,10}$/.test(href)) problems.push(`Phone link ${href}`);
    if (/^http:/.test(href)) problems.push(`Link without https: ${href}`);
  }
  expect(problems).toEqual([]);
  expect(from.size).toBeGreaterThan(120);
  test.info().annotations.push({ type: 'addresses checked', description: String(from.size) });
});

test('no public answer holds cost prices or staff notes', async ({ page, request }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'The same data at every width');
  const secret = /costPaisa|unitCost|staffNote|internalNote|passwordHash|totpSecret/i;
  await page.goto('/product/rear-brake-shoe-set');
  const id = /"productId\\?":\\?"([a-z0-9]{20,32})/.exec(await page.content())?.[1] ?? '';
  for (const path of [
    '/',
    '/shop',
    '/search?q=brake',
    '/product/rear-brake-shoe-set',
    '/services/oil-change',
    '/lookbook',
    '/api/search?q=brake',
    `/api/products?ids=${id}`,
  ]) {
    const answer = await request.get(path);
    expect(answer.ok(), path).toBe(true);
    expect(secret.exec(await answer.text())?.[0], path).toBeUndefined();
    // What the browser asks for when it moves between pages.
    if (path.startsWith('/api')) continue;
    const data = await request.get(path, { headers: { RSC: '1' } });
    expect(secret.exec(await data.text())?.[0], `${path} (data)`).toBeUndefined();
  }
});
