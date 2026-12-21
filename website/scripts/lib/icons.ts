import {CATALOG_ICONS} from '../../src/data/catalog';

/**
 * The URL path the icons are copied to
 */
export const ICONS_PATH = '/config-icons';

/**
 * The URL of the icon of a Config or a Sub-config, like `vue/nuxt`
 */
export const getIconUrl = (key: string) => {
  const icon = CATALOG_ICONS[key];
  return icon ? `${ICONS_PATH}/${icon}` : null;
};

export const renderIcon = (key: string, className = 'config-icon') => {
  const url = getIconUrl(key);
  return url
    ? `<img src="${url}" alt="" width="20" height="20" class="${className}" loading="lazy" />`
    : '';
};
