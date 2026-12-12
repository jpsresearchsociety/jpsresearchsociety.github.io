// Loads issues and articles, connects them to each other, and formats dates.
import { getCollection, type CollectionEntry } from 'astro:content';
import { settings, slugify } from './settings';

export type Article = CollectionEntry<'articles'>;
export interface Issue {
  entry: CollectionEntry<'issues'>;
  url: string;
  /** "Volume 1, Issue 1" */
  label: string;
  /** "Winter 2026" */
  season: string;
  articles: Article[];
}

/**
 * Every issue, newest first, with its articles. Draft issues and their articles
 * only show up in the local preview (npm run dev), never on the real site.
 */
export async function getIssues(): Promise<Issue[]> {
  const entries = await getCollection('issues', ({ data }) => import.meta.env.DEV || !data.draft);
  const articles = await getCollection('articles');
  return entries
    .map((entry) => {
      const { volume, issue, season, year } = entry.data;
      const expectedName = `volume-${volume}-issue-${issue}`;
      if (entry.id !== expectedName) {
        throw new Error(
          `${entry.filePath} says it is volume ${volume}, issue ${issue}, but the file name does not match. ` +
            `Rename the file to ${expectedName}.md, or fix the numbers inside it.`,
        );
      }
      const inIssue = articles
        .filter((article) => article.data.issue === entry.id)
        .sort((a, b) => a.data.articleNumber! - b.data.articleNumber!);
      inIssue.forEach((article, index) => {
        const before = inIssue[index - 1];
        if (before?.data.articleNumber !== article.data.articleNumber) return;
        throw new Error(
          `${before.filePath} and ${article.filePath} both have articleNumber: ${article.data.articleNumber}. ` +
            'Every article in an issue needs its own number. Change the newer one.',
        );
      });
      return {
        entry,
        url: `/issues/${entry.id}/`,
        label: `Volume ${volume}, Issue ${issue}`,
        season: `${season} ${year}`,
        articles: inIssue,
      };
    })
    .sort(
      (a, b) =>
        b.entry.data.volume - a.entry.data.volume || b.entry.data.issue - a.entry.data.issue,
    );
}

/** An article and its issue. Articles in press do not have an issue yet. */
export interface Listed {
  article: Article;
  issue?: Issue;
}

/** Articles that are online but not in an issue yet, newest first. */
export async function getArticlesInPress(): Promise<Listed[]> {
  const articles = await getCollection('articles', ({ data }) => data.issue === 'in press');
  return articles.map((article) => ({ article })).sort(newestFirst);
}

/** Every published article, newest first. */
export async function getArticles(): Promise<Listed[]> {
  const issues = await getIssues();
  return [
    ...(await getArticlesInPress()),
    ...issues.flatMap((issue) => issue.articles.map((article) => ({ article, issue }))),
  ].sort(newestFirst);
}

const newestFirst = (a: Listed, b: Listed) =>
  b.article.data.datePublished.valueOf() - a.article.data.datePublished.valueOf();

/** Groups articles by subject, in the order the subjects have in the settings file. */
export function groupByField(articles: Article[]) {
  return settings.fields
    .map((field) => ({ field, articles: articles.filter((article) => article.data.field === field) }))
    .filter((group) => group.articles.length > 0);
}

export const articleUrl = (article: Article) => `/articles/${article.id}/`;
/** Google Scholar asks for the PDF to sit in the same folder as the article page. */
export const pdfUrl = (article: Article) => `/articles/${article.id}/${article.id}.pdf`;
export const subjectUrl = (field: string) => `/browse/subject/${slugify(field)}/`;
export const typeUrl = (articleType: string) => `/browse/type/${slugify(articleType)}/`;

/** The journal's name inside a sentence or a citation, without "The" in front. */
export const shortName = settings.journalName.replace(/^The\s+/, '');

/** Dates are stored without a time, so always format them in UTC. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Cuts text at a word, for search engine descriptions and short previews. */
export function shorten(text: string, length: number) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= length) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', length - 1)).replace(/[.,;:]$/, '')}…`;
}
