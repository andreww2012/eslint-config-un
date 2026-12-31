// cspell:ignore opsz wght
import fs from 'node:fs';
import {satteri} from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import type {AstroIntegration} from 'astro';
import {defineConfig, fontProviders} from 'astro/config';
import {type HastNode, type HastVisitorContext, defineHastPlugin} from 'satteri';
import starlightLinksValidator from 'starlight-links-validator';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import rootPackageJson from '../package.json' with {type: 'json'};
import {getConfigLinkIcon} from './src/data/config-link-icons';
import {CONFIGS_LIST_SCRIPT} from './src/data/configs-list';
import {CONFIGS_SIDEBAR_ITEMS, CONFIGS_TOPIC_LINK} from './src/data/configs-sidebar';
import {DISPLAY_CHOICES_SCRIPT} from './src/data/display-choices';
import {NEW_TAB_LINK_ATTRIBUTES, isExternalUrl} from './src/data/external-links';
import {PLUGINS_SIDEBAR_ITEMS, PLUGINS_TOPIC_LINK} from './src/data/plugins-sidebar';
import {REPOSITORY_URL} from './src/data/repository';

const HEADING_TAG_REGEX = /^h[1-6]$/;
const CATALOG_ITEM_CLASS = 'catalog-item';

const hasClass = (node: Readonly<HastNode>, className: string) => {
  if (node.type === 'element') {
    const classNames = node.properties.className;
    return Array.isArray(classNames) && classNames.includes(className);
  }

  return (
    'attributes' in node &&
    node.attributes.some(
      (attribute) =>
        attribute.type === 'mdxJsxAttribute' &&
        attribute.name === 'class' &&
        typeof attribute.value === 'string' &&
        attribute.value.split(' ').includes(className),
    )
  );
};

/**
 * Whether a node is in a heading or in a card of the catalog, which show the icons of the Configs
 * on their own
 */
const isInPlaceWithIcons = (node: Readonly<HastNode>, ctx: HastVisitorContext): boolean => {
  const parent = ctx.parent(node);
  if (parent == null) {
    return false;
  }

  const isPlaceWithIcons =
    (parent.type === 'element' && HEADING_TAG_REGEX.test(parent.tagName)) ||
    hasClass(parent, CATALOG_ITEM_CLASS);
  return isPlaceWithIcons || isInPlaceWithIcons(parent, ctx);
};

/**
 * A link with a text up to this long never wraps, so that its icon stays on the line of the text.
 * A longer one may wrap, since it would not fit in a narrow column otherwise
 */
const MAX_UNBREAKABLE_LINK_TEXT_LENGTH = 28;

/**
 * Starts the links to a Config or a Sub-config with its icon, or with a generic one when it has
 * none
 */
const configLinkIcons = defineHastPlugin({
  name: 'config-link-icons',
  element: {
    filter: ['a'],
    visit: (node, ctx) => {
      const icon = getConfigLinkIcon(node.properties.href);
      if (icon === undefined || isInPlaceWithIcons(node, ctx)) {
        return;
      }

      ctx.prependChild(
        node,
        icon == null
          ? {
              type: 'element',
              tagName: 'span',
              properties: {className: ['config-link-icon', 'config-link-icon-generic']},
              children: [],
            }
          : {
              type: 'element',
              tagName: 'img',
              properties: {
                src: icon,
                alt: '',
                width: 20,
                height: 20,
                loading: 'lazy',
                className: ['config-icon', 'config-link-icon'],
              },
              children: [],
            },
      );
      if (ctx.textContent(node).length <= MAX_UNBREAKABLE_LINK_TEXT_LENGTH) {
        ctx.setProperty(node, 'className', ['config-link-short']);
      }
    },
  },
});

/**
 * The directories with the modules this config and the config of the code blocks are built from
 */
const CONFIG_SOURCE_DIRECTORIES = ['./src/data/', './src/expressive-code/'];

/**
 * Marks the page once the reader has clicked or pressed a key on it, which the smooth scrolling in
 * the styles waits for
 */
const INTERACTION_MARKER_SCRIPT = `for (const type of ['pointerdown', 'keydown']) {
  addEventListener(type, () => document.documentElement.setAttribute('data-interacted', ''), {
    once: true,
  });
}`;

const TOOL_COMMENT_REGEX = /^<!-- *(?:cspell:|eslint-)/;

/**
 * Drops the HTML comments meant for linters, like `<!-- eslint-skip -->`, from the pages
 */
const toolCommentsRemover = defineHastPlugin({
  name: 'tool-comments-remover',
  raw: (node, ctx) => {
    if (TOOL_COMMENT_REGEX.test(node.value.trim())) {
      ctx.removeNode(node);
    }
  },
});

/**
 * Makes the links to other sites open in a new tab
 */
const externalLinksOpener = defineHastPlugin({
  name: 'external-links-opener',
  element: {
    filter: ['a'],
    visit: (node, ctx) => {
      if (isExternalUrl(node.properties.href)) {
        Object.entries(NEW_TAB_LINK_ATTRIBUTES).forEach(([name, value]) => {
          ctx.setProperty(node, name, value);
        });
      }
    },
  },
});

/**
 * Restarts the dev server when one of those modules changes, as it does for this file.
 * The sidebar and the plugins of the code blocks are only read when the server starts, so without
 * a restart the pages keep the old ones
 */
const configSourcesWatcher: AstroIntegration = {
  name: 'config-sources-watcher',
  hooks: {
    'astro:config:setup': ({addWatchFile}) => {
      CONFIG_SOURCE_DIRECTORIES.forEach((directory) => {
        const directoryUrl = new URL(directory, import.meta.url);
        fs.readdirSync(directoryUrl).forEach((fileName) => {
          addWatchFile(new URL(fileName, directoryUrl));
        });
      });
    },
  },
};

export default defineConfig({
  site: rootPackageJson.homepage,
  // The first two variables are the ones Starlight reads its fonts from. The files hold the Latin
  // characters only, and the ones of the text font also adapt the shapes and the spacing to the
  // font size
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'DM Sans',
      cssVariable: '--sl-font',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-normal.woff2'],
            weight: '100 1000',
            style: 'normal',
          },
          {
            src: ['@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-italic.woff2'],
            weight: '100 1000',
            style: 'italic',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Google Sans Code',
      cssVariable: '--sl-font-mono',
      fallbacks: ['monospace'],
      options: {
        variants: [
          {
            src: [
              '@fontsource-variable/google-sans-code/files/google-sans-code-latin-wght-normal.woff2',
            ],
            weight: '300 800',
            style: 'normal',
          },
          {
            src: [
              '@fontsource-variable/google-sans-code/files/google-sans-code-latin-wght-italic.woff2',
            ],
            weight: '300 800',
            style: 'italic',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Momo Trust Display',
      cssVariable: '--un-font-display',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource/momo-trust-display/files/momo-trust-display-latin-400-normal.woff2'],
            weight: 400,
            style: 'normal',
          },
        ],
      },
    },
  ],
  // The host serves the pages without a trailing slash, see `wrangler.jsonc`
  trailingSlash: 'never',
  markdown: {
    processor: satteri({
      features: {
        // Keeps the plain quotes, dashes and dots of the texts as they are written
        smartPunctuation: false,
        // Lets a heading set its own ID, like `## Plugins {#options-plugins}`
        attributes: true,
      },
      hastPlugins: [toolCommentsRemover, externalLinksOpener, configLinkIcons],
    }),
  },
  integrations: [
    configSourcesWatcher,
    starlight({
      title: rootPackageJson.name,
      logo: {src: './src/assets/eslint-config-un.svg'},
      editLink: {baseUrl: `${REPOSITORY_URL}/edit/main/website/`},
      lastUpdated: false,
      customCss: ['./src/styles/custom.css'],
      head: [
        {tag: 'script', content: INTERACTION_MARKER_SCRIPT},
        {tag: 'script', content: CONFIGS_LIST_SCRIPT},
        {tag: 'script', content: DISPLAY_CHOICES_SCRIPT},
      ],
      routeMiddleware: './src/route-middleware.ts',
      components: {
        EditLink: './src/components/edit-link.astro',
        Footer: './src/components/footer.astro',
        Head: './src/components/head.astro',
        Header: './src/components/header.astro',
        Hero: './src/components/hero.astro',
        MarkdownContent: './src/components/markdown-content.astro',
        Pagination: './src/components/pagination.astro',
        PageTitle: './src/components/page-title.astro',
        Sidebar: './src/components/sidebar.astro',
        SocialIcons: './src/components/social-icons.astro',
      },
      plugins: [
        starlightLinksValidator(),
        // Each topic has a sidebar of its own, and the header links to the topics
        starlightSidebarTopics([
          {
            label: 'Docs',
            link: '/getting-started/introduction',
            items: [
              {
                label: 'Start here',
                collapsed: true,
                items: [
                  {label: 'Introduction', slug: 'getting-started/introduction'},
                  {label: 'Installation', slug: 'getting-started/installation'},
                  {label: 'Your first config', slug: 'getting-started/first-config'},
                  {label: 'Migrating an existing project', slug: 'getting-started/migration'},
                ],
              },
              {
                label: 'Core concepts',
                collapsed: true,
                items: [
                  {label: 'Configs and Sub-configs', slug: 'concepts/configs'},
                  {label: 'Files and ignores', slug: 'concepts/files-and-ignores'},
                  {label: 'Configuring rules', slug: 'concepts/rules'},
                  {label: 'Plugins', slug: 'concepts/plugins'},
                  {label: 'How packages are detected', slug: 'concepts/package-detection'},
                ],
              },
              {
                label: 'Guides',
                collapsed: true,
                items: [
                  {label: 'Adding your own flat configs', slug: 'guides/custom-flat-configs'},
                  {label: 'Disabling rule autofix', slug: 'guides/disabling-autofix'},
                  {label: 'Replacing rule implementations', slug: 'guides/replacing-rules'},
                  {label: 'Type-aware linting', slug: 'guides/type-aware-linting'},
                  {label: 'Parsing non-JS languages', slug: 'guides/parsing'},
                  {label: 'Code blocks in Markdown and MDX', slug: 'guides/markdown-code-blocks'},
                  {label: 'Prettier and oxfmt', slug: 'guides/prettier-and-oxfmt'},
                  {label: 'Using with oxlint', slug: 'guides/oxlint'},
                  {label: 'Frontend frameworks', slug: 'guides/frontend-frameworks'},
                  {label: 'Monorepos', slug: 'guides/monorepos'},
                  {label: 'CI, editors and offline mode', slug: 'guides/environments'},
                  {label: 'Severities and warnings', slug: 'guides/severity'},
                  {label: 'Inspecting the final config', slug: 'guides/inspecting'},
                ],
              },
              {
                label: 'Reference',
                collapsed: true,
                items: [
                  {label: 'Root options', slug: 'reference/root-options'},
                  {label: 'Config options', slug: 'reference/config-options'},
                  {label: 'Environment variables', slug: 'reference/environment-variables'},
                  {
                    label: 'Entrypoints',
                    collapsed: true,
                    items: [
                      {label: 'Main', slug: 'reference/main-entrypoint'},
                      {label: 'Snippets', slug: 'reference/snippets'},
                      {label: 'Globs', slug: 'reference/globs'},
                    ],
                  },
                  {label: 'Built-in rules', slug: 'reference/built-in-rules'},
                  {label: 'Default plugin prefixes', slug: 'reference/plugin-prefixes'},
                  {label: 'Rules turned off in oxlint', slug: 'reference/oxlint-disabled-rules'},
                ],
              },
              {
                label: 'Help',
                collapsed: true,
                items: [
                  {label: 'FAQ', slug: 'help/faq'},
                  {label: 'Troubleshooting', slug: 'help/troubleshooting'},
                  {label: 'Versioning policy', slug: 'help/versioning'},
                ],
              },
            ],
          },
          {label: 'Configs', link: CONFIGS_TOPIC_LINK, items: CONFIGS_SIDEBAR_ITEMS},
          {label: 'Plugins', link: PLUGINS_TOPIC_LINK, items: PLUGINS_SIDEBAR_ITEMS},
        ]),
      ],
    }),
  ],
});
