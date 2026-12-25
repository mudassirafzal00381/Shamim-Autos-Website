import { categoryHref, DEPARTMENTS } from './categories';

export type NavLink = { label: string; href: string };

export const MAIN_LINKS: NavLink[] = [
  { label: 'Services', href: '/services' },
  { label: 'Lookbook', href: '/lookbook' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const topCategories = (type: 'PARTS' | 'DECORATION', limit: number): NavLink[] => {
  const department = DEPARTMENTS.find((item) => item.type === type)!;
  return [
    ...department.children
      .slice(0, limit)
      .map((child) => ({ label: child.name, href: categoryHref(department.slug, child.slug) })),
    { label: `All ${department.name.toLowerCase()}`, href: categoryHref(department.slug) },
  ];
};

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  { title: 'Shop', links: topCategories('PARTS', 5) },
  { title: 'Decoration', links: topCategories('DECORATION', 5) },
  {
    title: 'Services',
    links: [
      { label: 'Oil change', href: '/services/oil-change' },
      { label: 'Turning work', href: '/services/turning' },
      { label: 'Decoration & installation', href: '/services/decoration' },
      { label: 'All services', href: '/services' },
      { label: 'Lookbook', href: '/lookbook' },
      { label: 'Gallery', href: '/gallery' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track your order', href: '/track' },
      { label: 'Questions & answers', href: '/faq' },
      { label: 'Car care tips', href: '/blog' },
      { label: 'Your account', href: '/account' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Shipping', href: '/policies/delivery' },
      { label: 'Returns', href: '/policies/returns' },
      { label: 'Warranty', href: '/policies/warranty' },
      { label: 'Privacy', href: '/policies/privacy' },
      { label: 'Terms', href: '/policies/terms' },
    ],
  },
];
