// Finds the picture shown beside an article in lists: its first figure.
import { posix } from 'node:path';
import type { ImageMetadata } from 'astro';
import type { Article } from './journal';

const images = import.meta.glob<{ default: ImageMetadata }>('/content/images/**/*.{png,jpg,jpeg,webp,avif,gif}');

/** The first image in the article's text, or nothing if it has none. */
export async function firstFigure(article: Article) {
  const text = (article.body ?? '').replace(/<!--[\s\S]*?-->/g, '');
  for (const [, source] of text.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) {
    const path = posix.join('/', posix.dirname(article.filePath ?? ''), decodeURI(source));
    const load = images[path];
    if (load) return (await load()).default;
  }
}
