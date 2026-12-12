// The links in the top menu. The footer and the list beside each page use the
// same ones. To add a page, put a file in content/pages, like dress-code.md, and
// then add a line here: { href: '/dress-code/', label: 'Dress Code' }

export interface Link {
  href: string;
  label: string;
}

export const menu: { label: string; links: Link[] }[] = [
  {
    label: 'Issues',
    links: [
      { href: '/current-issue/', label: 'Current Issue' },
      { href: '/issues/', label: 'Past Issues' },
      { href: '/articles-in-press/', label: 'Articles in Press' },
    ],
  },
  {
    label: 'Browse',
    links: [
      { href: '/browse/subject/', label: 'By Subject' },
      { href: '/browse/type/', label: 'By Article Type' },
      { href: '/browse/', label: 'Search All Articles' },
    ],
  },
  {
    label: 'About',
    links: [
      { href: '/about/', label: 'About the Journal' },
      { href: '/editorial-board/', label: 'Editorial Board' },
      { href: '/review-process/', label: 'Review Process' },
      { href: '/publication-ethics/', label: 'Publication Ethics' },
      { href: '/contact/', label: 'Contact' },
    ],
  },
  {
    label: 'Guidelines',
    links: [
      { href: '/for-authors/', label: 'For Authors' },
      { href: '/for-reviewers/', label: 'For Reviewers' },
      { href: '/for-editors/', label: 'For Editors' },
    ],
  },
];

/** The menu a page belongs to. Pages about one issue, article or subject count too. */
export function sectionOf(path: string) {
  const listed = menu.find((section) => section.links.some((link) => link.href === path));
  if (listed) return listed;
  if (path.startsWith('/issues/')) return menu[0];
  if (path.startsWith('/browse/')) return menu[1];
}
