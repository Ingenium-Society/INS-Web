import { realpathSync, statSync } from 'node:fs';
import { sep } from 'node:path';
import { z } from 'astro/zod';

export const text = z.string().trim().min(1);

function media(extension: RegExp) {
  return z.string().refine(src => {
    if (!/^\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+$/.test(src) || !extension.test(src)) return false;
    try {
      const file = realpathSync('public' + src);
      return file.startsWith(realpathSync('public') + sep) && statSync(file).isFile();
    } catch {
      return false;
    }
  }, 'Provide an existing local media file under public with the correct extension');
}

const image = media(/\.(?:avif|webp|jpe?g|png|gif|svg)$/i);
export const cover = z.strictObject({ src: image, alt: text });

export const sections = z.array(z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('text'), heading: text, body: text }),
  cover.extend({ type: z.literal('image'), caption: text.optional() }),
  z.strictObject({
    type: z.literal('video'),
    src: media(/\.(?:mp4|webm)$/i),
    poster: image.optional(),
    caption: text,
    captions: media(/\.vtt$/i),
  }),
])).min(1);

export type StorySection = z.infer<typeof sections>[number];
