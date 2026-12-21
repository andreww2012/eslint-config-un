import CONFIG_LINK_ICONS from './config-link-icons.json' with {type: 'json'};

const ICONS_BY_HREF: Readonly<Partial<Record<string, string | null>>> = CONFIG_LINK_ICONS;

// The slash closing a path, like in `/configs/vue/` or `/configs/vue/#pinia`
const TRAILING_SLASH_REGEXP = /\/(?=#|$)/;

/**
 * The icon of the Config or Sub-config a link leads to: the URL of its image, `null` for one
 * without an icon of its own, `undefined` for a link to anything else
 */
export const getConfigLinkIcon = (href: unknown) =>
  typeof href === 'string' ? ICONS_BY_HREF[href.replace(TRAILING_SLASH_REGEXP, '')] : undefined;
