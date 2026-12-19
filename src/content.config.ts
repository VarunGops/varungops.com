import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const month = z.string().regex(/^\d{4}-\d{2}$/);

const experience = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experience' }),
  schema: z.object({ title: z.string(), place: z.string(), start: month, end: z.union([month, z.literal('present')]).optional(), order: z.number().int(), described: z.boolean() }),
});
const research = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/research' }),
  schema: z.object({ title: z.string(), status: z.enum(['published', 'in progress', 'presented']), when: z.string(), venue: z.string().optional(), doi: z.string().optional(), order: z.number().int(), lead: z.boolean().optional() }),
});
const teaching = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/teaching' }),
  schema: z.object({ title: z.string(), place: z.string().optional(), when: z.string().optional(), order: z.number().int(), group: z.string().optional() }),
});
const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/writing' }),
  schema: z.object({ title: z.string(), date: z.coerce.date(), summary: z.string(), draft: z.boolean() }),
});
const sections = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content' }),
  schema: z.object({
    heading: z.string(), draft: z.boolean().optional(), updated: month.optional(), facts: z.string().optional(),
    homeHeading: z.string().optional(),                                  // a shorter heading for the home page card
    after: z.string().optional(),                                        // words after the page's list of entries (simple markdown)
    card: z.object({ pill: z.string().optional(), heading: z.string(), lead: z.string().optional(), text: z.string().optional(),
      areasHeading: z.string().optional(), areas: z.array(z.object({ icon: z.string().optional(), title: z.string(), text: z.string().optional() })).optional(),
      closing: z.string().optional() }).optional(),
    cta: z.object({ text: z.string(), topic: z.string() }).optional(),   // the button that leads to Collaborate, with the enquiry's topic filled in
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({ title: z.string(), specialty: z.string(), summary: z.string(), checked: z.string(), aliases: z.array(z.string()).default([]), sources: z.array(z.string()), draft: z.boolean() }),
});

export const collections = { experience, research, teaching, writing, sections, notes };
