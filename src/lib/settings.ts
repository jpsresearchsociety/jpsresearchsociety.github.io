// Reads content/settings.yaml, checks it, and shares it with every page.
// Maintainers never need to open this file: edit content/settings.yaml instead.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';

/** True while a setting still holds its "[LIKE THIS]" placeholder. */
export const isPlaceholder = (value: string) => /^\[.*\]$/.test(value);

/** Reads a YAML file and stops the build with a plain message if it has a typo. */
export function readYaml(file: string): unknown {
  try {
    return parse(readFileSync(resolve(file), 'utf8'));
  } catch (error) {
    throw new Error(
      `${file} has a typing mistake, so the site could not be built.\n` +
        `Check the quotation marks, colons and spaces near this spot:\n\n${(error as Error).message}`,
    );
  }
}

const text = z
  .string({
    error: (issue) =>
      issue.input == null
        ? 'is missing or empty.'
        : 'must be text. Put quotation marks around it, like "this".',
  })
  .trim();
const requiredText = text.min(1, 'is empty.');
const list = z
  .array(requiredText, { error: 'must be a list, with each line starting with a dash.' })
  .min(1, 'needs at least one line.');

const schema = z.strictObject(
  {
    journalName: requiredText,
    subtitle: requiredText,
    tagline: text,
    contactEmail: requiredText.refine(
      (value) => isPlaceholder(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      'must be one email address, like "club@example.com".',
    ),
    formLink: requiredText.refine(
      (value) =>
        isPlaceholder(value) ||
        /^https:\/\/docs\.google\.com\/forms\/d\/e\/[^/]+\/viewform/.test(value),
      'must be the full form link, like "https://docs.google.com/forms/d/e/LONG-CODE/viewform". ' +
        'Short forms.gle links and links ending in /edit do not work. ' +
        'Open the form the way a student sees it and copy the address from the top of the browser.',
    ),
    deadline: requiredText,
    mission: requiredText,
    reviewStatement: requiredText,
    callForSubmissions: requiredText,
    callTopics: z
      .array(
        z.strictObject({
          topic: requiredText,
          status: z.enum(['Open', 'Closed'], { error: 'must be Open or Closed.' }),
        }),
        { error: 'must be a list. Each topic starts with a dash and has a topic and a status.' },
      )
      .default([]),
    clubName: requiredText,
    schoolName: requiredText,
    location: requiredText,
    facultyAdvisor: requiredText,
    issn: text
      .refine((value) => /^(\d{4}-\d{3}[\dX])?$/.test(value), 'must look like "1234-5678", or be "".')
      .default(''),
    socialLinks: z
      .record(
        z.string(),
        text.refine((value) => /^(https:\/\/.+)?$/.test(value), 'must start with https:// or be "".'),
      )
      .default({}),
    fields: list,
    articleTypes: list,
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `has a setting the site does not know: ${issue.keys.join(', ')}. Check the spelling.`
        : undefined,
  },
);

function loadSettings() {
  const result = schema.safeParse(readYaml('content/settings.yaml'));
  if (result.success) return result.data;
  const problems = result.error.issues.map(
    (issue) => `  * ${issue.path.join(' > ') || 'The file'} ${issue.message}`,
  );
  throw new Error(`Please fix content/settings.yaml:\n${problems.join('\n')}`);
}

export const settings = loadSettings();

/** "Computer Science" becomes "computer-science", for links and filters. */
export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-');
