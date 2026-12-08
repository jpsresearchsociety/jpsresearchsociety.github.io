// Puts each article's PDF next to its page: /articles/name/name.pdf
// The original file stays in content/pdfs.
import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { getArticles } from '../../../lib/journal';

export async function getStaticPaths() {
  const articles = await getArticles();
  return articles
    .filter(({ article }) => article.data.pdf)
    .map(({ article }) => ({
      params: { id: article.id, file: article.id },
      props: { pdf: article.data.pdf },
    }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await readFile(`content/pdfs/${props.pdf}`)), {
    headers: { 'Content-Type': 'application/pdf' },
  });
