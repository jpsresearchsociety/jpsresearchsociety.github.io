// Technical setup for the site. Maintainers do not need to change this file.
// Journal name, email, deadline and so on are in content/settings.yaml
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import rehypeJournal from './src/lib/rehype-journal.mjs';
import { readYaml } from './src/lib/settings.ts';

// Astro only logs a typo in this file and carries on with an empty board.
// Reading it here first stops the build instead.
readYaml('content/board.yaml');

export default defineConfig({
  // GitHub fills this in when it builds the site, so links are always right.
  site: process.env.SITE_URL || 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [
    mdx(),
    // "Current Issue" shows the same content as the newest issue's own page.
    sitemap({ filter: (page) => !page.endsWith('/current-issue/') }),
    {
      name: 'restart-when-settings-change',
      hooks: {
        'astro:config:setup': ({ addWatchFile, config }) => {
          addWatchFile(new URL('./content/settings.yaml', config.root));
        },
      },
    },
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeJournal],
      remarkRehype: { footnoteLabel: 'Notes', footnoteLabelProperties: {} },
    }),
  },
});
