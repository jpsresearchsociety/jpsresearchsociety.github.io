// Builds the APA (7th edition) citation shown on each article page.
import type { Article } from './journal';

type Author = Article['data']['authors'][number];

/** "Maya R. Lopez" becomes "Lopez, M. R.". Authors can override this with citeAs. */
function apaName({ name, citeAs }: Author) {
  if (citeAs) return citeAs;
  const parts = name.split(/\s+/);
  const last = parts.pop()!;
  const initials = parts.map((part) =>
    part
      .split('-')
      .map((piece) => `${piece[0].toUpperCase()}.`)
      .join('-'),
  );
  return initials.length ? `${last}, ${initials.join(' ')}` : last;
}

/** APA lists up to 20 authors. With more, it shows 19, three dots, and the last one. */
function apaAuthors(authors: Author[]) {
  const names = authors.map(apaName);
  if (names.length === 1) return names[0];
  if (names.length > 20) return `${names.slice(0, 19).join(', ')}, . . . ${names.at(-1)}`;
  return `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}`;
}

export function apaCitation(
  article: Article,
  issue: { volume: number; issue: number },
  journalName: string,
  url: string,
) {
  const { authors, title, datePublished } = article.data;
  const lead = `${apaAuthors(authors).replace(/([^.])$/, '$1.')} (${datePublished.getUTCFullYear()}).`;
  return {
    lead,
    title: /[.?!]$/.test(title) ? title : `${title}.`,
    journal: journalName,
    volume: String(issue.volume),
    issue: `(${issue.issue}).`,
    url,
  };
}
