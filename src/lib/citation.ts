// Builds the citations shown on each article page, in two formats.
import { formatDate, shortName, type Article, type Listed } from './journal';
import { settings } from './settings';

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

/** "Lopez, M. R." becomes "Lopez MR". */
function journalAuthor(author: Author) {
  const [last, ...initials] = apaName(author).split(', ');
  return [last, initials.join('').replace(/[.\s-]/g, '')].filter(Boolean).join(' ');
}

/** Science and medical journals list up to 6 authors. With more, they show 3 and "et al". */
function journalAuthors(authors: Author[]) {
  const names = authors.map(journalAuthor);
  return names.length > 6 ? `${names.slice(0, 3).join(', ')}, et al` : names.join(', ');
}

const endWithPeriod = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);
/** Says so when only the abstract is published, so nobody looks for a full paper. */
const citedTitle = ({ title, abstractOnly }: Article['data']) =>
  abstractOnly ? `${title} [Abstract].` : endWithPeriod(title);

/** Pieces of a citation. The ones marked italic are in italics on the page. */
export type Citation = { text: string; italic?: boolean }[];

/** Authors. Title. Journal. Year;Volume(Issue):Article number. */
export function journalCitation({ article, issue }: Listed): Citation {
  const { authors, datePublished, articleNumber } = article.data;
  const place = issue
    ? `${datePublished.getUTCFullYear()};${issue.entry.data.volume}(${issue.entry.data.issue}):${articleNumber}.`
    : `Published online ${formatDate(datePublished)}.`;
  return [
    { text: `${endWithPeriod(journalAuthors(authors))} ${citedTitle(article.data)} ` },
    { text: shortName, italic: true },
    { text: `. ${place}` },
  ];
}

/** APA style, 7th edition. */
export function apaCitation({ article, issue }: Listed, url: string): Citation {
  const { authors, datePublished, articleNumber } = article.data;
  const lead = `${endWithPeriod(apaAuthors(authors))} (${datePublished.getUTCFullYear()}). ${citedTitle(article.data)} `;
  if (!issue) {
    return [
      { text: lead },
      { text: settings.journalName, italic: true },
      { text: `. Advance online publication. ${url}` },
    ];
  }
  return [
    { text: lead },
    { text: settings.journalName, italic: true },
    { text: ', ' },
    { text: String(issue.entry.data.volume), italic: true },
    { text: `(${issue.entry.data.issue}), Article ${articleNumber}. ${url}` },
  ];
}
