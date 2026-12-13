import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { divisions } from './data/divisions';
import { cover, sections, text } from './data/sections';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const division = z.enum(divisions.map(({ id }) => id));
function entryFiles(kind: 'project' | 'event') {
  return glob({
    base: `./src/content/${kind}s`,
    pattern: '**/*.json',
    generateId({ entry, data }) {
      // Reject conflicting IDs before the loader can overwrite either entry.
      if (!slug.safeParse(data.slug).success || entry !== data.slug + '.json') {
        throw new Error(`Invalid ${kind} file ${entry}. Filename must match the unique lowercase ${kind} slug.`);
      }
      return String(data.slug);
    },
  });
}

const projects = defineCollection({
  loader: entryFiles('project'),
  schema: z.strictObject({
    slug,
    title: text,
    summary: text,
    cover,
    divisions: z.array(division).min(1).refine(ids => new Set(ids).size === ids.length,
      'List each division only once'),
    credits: text.optional(),
    sections,
  }),
});

const events = defineCollection({
  loader: entryFiles('event'),
  schema: z.strictObject({
    slug,
    title: text,
    date: z.iso.date(),
    cover,
    sections: sections.refine(items => items.some(item => item.type !== 'text'),
      'Include a photo or video in the album'),
    relatedProjects: z.array(slug).refine(ids => new Set(ids).size === ids.length,
      'List each related project only once').optional(),
  }),
});

export const collections = { projects, events };
