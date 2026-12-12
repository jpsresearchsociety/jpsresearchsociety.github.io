// The rules every content file must follow. If a file breaks a rule, the build
// stops and shows the message written here. Maintainers rarely need this file.
import { existsSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { readYaml, settings, slugify } from './lib/settings';

const filesIn = (folder: string) =>
  existsSync(folder) ? readdirSync(folder).filter((name) => !name.startsWith('.')) : [];
const issueNames = filesIn('content/issues').map((name) => name.replace(/\.mdx?$/, ''));
const pdfNames = filesIn('content/pdfs');
/** What an article writes as its issue before it has one. */
const inPress = 'in press';

/** Required text. `what` finishes the sentence "Add ...". */
const text = (what: string) =>
  z
    .string({
      error: (issue) =>
        issue.input == null
          ? `This is missing. Add ${what}.`
          : `This must be text. Put quotation marks around it, like "this".`,
    })
    .trim()
    .min(1, `This is empty. Add ${what}.`);

const oneOf = (options: string[], where: string) =>
  z.enum(options as [string, ...string[]], {
    error: (issue) =>
      `${issue.input == null ? 'This is missing.' : `"${issue.input}" is not on the list.`} ` +
      `Use one of these, spelled exactly the same: ${options.join(', ')}. (The list is in ${where}.)`,
  });

const date = z.date({
  error: (issue) =>
    `${issue.input == null ? 'This date is missing.' : `"${issue.input}" is not a date the site can read.`} ` +
    'Write it as year-month-day without quotation marks, like 2027-01-29.',
});

const wholeNumber = (what: string) =>
  z
    .int({ error: `This must be ${what}, written as a plain number like 1.` })
    .min(1, `This must be ${what}, starting from 1.`);

const grade = z
  .int({ error: 'The grade must be a number: 9, 10, 11 or 12.' })
  .min(9, 'The grade must be 9, 10, 11 or 12.')
  .max(12, 'The grade must be 9, 10, 11 or 12.');

/** Rejects fields that are not listed, which catches typos and private details. */
const onlyKnownFields = (extra = '') => ({
  error: (issue: { code?: string; keys?: string[] }) =>
    issue.code === 'unrecognized_keys'
      ? `This field is not allowed here: ${issue.keys?.join(', ')}. Check the spelling or delete the line. ${extra}`.trim()
      : undefined,
});
const privacy = 'To protect students, the site never shows emails or other personal details.';

/** Uses the file name as the web address, and stops if two files share one. */
function fileNameAsId({ entry, base }: { entry: string; base: URL }) {
  const id = slugify(basename(entry).replace(/\.mdx?$/, ''));
  const file = new URL(encodeURI(entry), base);
  const other = usedIds.get(base.pathname + id);
  if (other && other.href !== file.href && existsSync(other)) {
    throw new Error(
      `Two files would get the same web address, "${id}": ${fileURLToPath(other)} and ${fileURLToPath(file)}. Rename one of them.`,
    );
  }
  usedIds.set(base.pathname + id, file);
  return id;
}
const usedIds = new Map<string, URL>();

const articles = defineCollection({
  loader: glob({ base: './content/articles', pattern: '**/*.{md,mdx}', generateId: fileNameAsId }),
  schema: z
    .strictObject(
      {
        title: text('the title of the article'),
        authors: z
          .array(
            z.strictObject(
              {
                name: text("the author's first and last name"),
                grade,
                citeAs: text('the name as it should look in a citation').optional(),
              },
              onlyKnownFields(`Each author has a name and a grade. ${privacy}`),
            ),
            { error: 'This must be a list of authors, each with a name and a grade. See templates/new-article.md.' },
          )
          .min(1, 'Add at least one author.'),
        field: oneOf(settings.fields, 'content/settings.yaml'),
        articleType: oneOf(settings.articleTypes, 'content/settings.yaml'),
        issue: z.preprocess(
          (value) => (typeof value === 'string' && /^in[ -]press$/i.test(value.trim()) ? inPress : value),
          oneOf([...issueNames, inPress], 'the content/issues folder'),
        ),
        articleNumber: wholeNumber("the article's number in its issue").optional(),
        abstract: text('a summary of the article'),
        keywords: z
          .array(text('a keyword'), { error: 'This must be a list, with each keyword on its own line after a dash.' })
          .min(1, 'Add at least one keyword.'),
        dateReceived: date,
        datePublished: date,
        mentor: text('a name, or delete the line').optional(),
        pdf: text('a file name, or delete the line')
          .refine((name) => pdfNames.includes(name), {
            error: (issue) =>
              `"${issue.input}" is not in the content/pdfs folder. Upload it there, or check the spelling. Capital letters count.`,
          })
          .optional(),
        abstractOnly: z.boolean({ error: 'This must be true or false, without quotation marks.' }).default(false),
        previouslyPublishedIn: z
          .strictObject(
            {
              journal: text('the name of the journal it first appeared in'),
              year: z
                .int({ error: 'This must be the year it was first published, like 2025, without quotation marks.' })
                .min(1900, 'This must be a year with four digits, like 2025.'),
              link: z
                .url({
                  protocol: /^https?$/,
                  error: 'This must be a full web address that starts with https://. If there is none, delete the line.',
                })
                .optional(),
            },
            {
              error: (issue) =>
                onlyKnownFields().error(issue) ??
                'This needs a journal and a year on the lines below it, each starting with two spaces. See templates/new-article.md.',
            },
          )
          .optional(),
        featured: z.boolean({ error: 'This must be true or false, without quotation marks.' }).default(false),
      },
      onlyKnownFields(),
    )
    .refine((article) => article.datePublished >= article.dateReceived, {
      path: ['datePublished'],
      error: 'This is earlier than dateReceived. Check both dates.',
    })
    .refine(
      ({ previouslyPublishedIn, datePublished }) =>
        !previouslyPublishedIn || previouslyPublishedIn.year <= datePublished.getUTCFullYear(),
      {
        path: ['previouslyPublishedIn', 'year'],
        error: 'This is later than datePublished. Write the year the article first appeared somewhere else.',
      },
    )
    .refine((article) => !(article.abstractOnly && article.pdf), {
      path: ['pdf'],
      error:
        'This article is abstract only, so it cannot have a PDF. Delete this line, and delete the PDF from content/pdfs, ' +
        'because anyone can see the files of this project.',
    })
    .refine((article) => article.issue === inPress || article.articleNumber, {
      path: ['articleNumber'],
      error: 'This is missing. Number the articles in an issue 1, 2, 3 and so on. The number is part of the citation.',
    }),
});

const issues = defineCollection({
  loader: glob({ base: './content/issues', pattern: '*.{md,mdx}', generateId: fileNameAsId }),
  schema: ({ image }) =>
    z.strictObject(
      {
        volume: wholeNumber('the volume number'),
        issue: wholeNumber('the issue number'),
        title: text('a title, or delete the line').optional(),
        season: oneOf(['Winter', 'Spring', 'Summer', 'Fall'], 'templates/new-issue.md'),
        year: z.int({ error: 'This must be a year, like 2027.' }).min(2000).max(2200),
        publishDate: date,
        cover: image().optional(),
        draft: z.boolean({ error: 'This must be true or false, without quotation marks.' }).default(false),
      },
      onlyKnownFields(),
    ),
});

const board = defineCollection({
  loader: file('content/board.yaml', {
    // Gives each person an id and keeps the order of the file.
    parser: () => {
      const people = readYaml('content/board.yaml');
      return (Array.isArray(people) ? people : []).map((person, order) => ({
        id: `member-${order + 1}`,
        order,
        ...person,
      }));
    },
  }),
  schema: ({ image }) =>
    z.strictObject(
      {
        id: z.string(),
        order: z.number(),
        name: text("the member's first and last name"),
        role: text("the member's role, like Editor in Chief"),
        grade,
        bio: text('a short bio, or delete the line').optional(),
        photo: image().optional(),
      },
      onlyKnownFields(`Each member has a name, role and grade, plus an optional bio and photo. ${privacy}`),
    ),
});

const pages = defineCollection({
  loader: glob({ base: './content/pages', pattern: '*.md', generateId: fileNameAsId }),
  schema: z.strictObject(
    {
      title: text('the page title'),
      description: text('one sentence about the page, used by search engines'),
      intro: text('an opening sentence, or delete the line').optional(),
    },
    onlyKnownFields(),
  ),
});

export const collections = { articles, issues, board, pages };
