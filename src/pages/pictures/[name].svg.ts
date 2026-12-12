// The drawn pictures: one for each article without a figure, and one for each
// subject. They are made in src/lib/patterns.ts.
import type { APIRoute } from 'astro';
import { firstFigure } from '../../lib/figures';
import { getArticles } from '../../lib/journal';
import { articlePattern } from '../../lib/patterns';
import { settings, slugify } from '../../lib/settings';

export async function getStaticPaths() {
  const paths = settings.fields.map((field) => ({
    params: { name: `subject-${slugify(field)}` },
    props: { subject: slugify(field), seed: slugify(field) },
  }));
  for (const { article } of await getArticles()) {
    if (await firstFigure(article)) continue;
    paths.push({
      params: { name: `article-${article.id}` },
      props: { subject: slugify(article.data.field), seed: article.id },
    });
  }
  return paths;
}

export const GET: APIRoute = ({ props }) =>
  new Response(articlePattern(props.subject, props.seed), { headers: { 'Content-Type': 'image/svg+xml' } });
