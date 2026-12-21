import rootPackageJson from '../../../package.json' with {type: 'json'};

/**
 * The attributes that make a link open in a new tab
 */
export const NEW_TAB_LINK_ATTRIBUTES = {target: '_blank', rel: 'noopener'} as const;

const SITE_ORIGIN = new URL(rootPackageJson.homepage).origin;

const HTTP_PROTOCOL_REGEX = /^https?:$/;

/**
 * Whether the `href` of a link leads to another site
 */
export const isExternalUrl = (href: unknown) => {
  const url = typeof href === 'string' ? URL.parse(href) : null;
  return url != null && HTTP_PROTOCOL_REGEX.test(url.protocol) && url.origin !== SITE_ORIGIN;
};
