import {docsLoader} from '@astrojs/starlight/loaders';
import {docsSchema} from '@astrojs/starlight/schema';
import {z} from 'astro/zod';
import {defineCollection} from 'astro:content';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        /**
         * The heading of the page, when it differs from the title that browsers and search engines
         * show
         */
        heading: z.string().optional(),

        headingCount: z.number().optional(),

        /**
         * The key of the Config the page is about, shown after the heading
         */
        configKey: z.string().optional(),

        pluginPrefix: z.string().optional(),

        /**
         * The URL of the icon shown next to the page heading
         */
        titleIcon: z.string().optional(),
      }),
    }),
  }),
};
