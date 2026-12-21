import type {StarlightRouteData} from '@astrojs/starlight/route-data';
import {ESSENTIALS} from './data/catalog';

type SidebarEntry = StarlightRouteData['sidebar'][number];
type SidebarLink = Extract<SidebarEntry, {type: 'link'}>;

const flattenLinks = (entries: readonly SidebarEntry[]): SidebarLink[] =>
  entries.flatMap((entry) => (entry.type === 'link' ? [entry] : flattenLinks(entry.entries)));

const isEssentialsGroup = (entry: SidebarEntry) =>
  entry.type === 'group' && entry.label === ESSENTIALS.title;

const getNeighbors = (links: readonly SidebarLink[], index: number) => ({
  prev: index > 0 ? links.at(index - 1) : undefined,
  next: links.at(index + 1),
});

/**
 * Where the current page is in the lists of the sidebar of the Configs topic: in the topic
 * categories, read one after another, and in Essentials for an essential Config. The essential
 * Configs are listed in both, so each list gives them a link to the current page, and previous
 * and next links of their own
 */
export const getConfigsLists = (sidebar: readonly SidebarEntry[]) => {
  const currentHref = flattenLinks(sidebar).find(({isCurrent}) => isCurrent)?.href;
  const topicEntries = sidebar.filter((entry) => !isEssentialsGroup(entry));
  // The link to the catalog page comes first
  const topicLinks = flattenLinks(topicEntries);
  const essentialsLinks = flattenLinks(sidebar.filter(isEssentialsGroup));
  const [catalogLink] = topicLinks;
  const topicIndex = topicLinks.findIndex(({href}) => href === currentHref);
  const essentialsIndex = essentialsLinks.findIndex(({href}) => href === currentHref);

  const topicGroup = topicEntries.find(
    (entry) =>
      entry.type === 'group' && flattenLinks(entry.entries).some(({href}) => href === currentHref),
  );

  return {
    topic:
      topicIndex === -1
        ? null
        : {
            title: topicGroup?.label,
            link: topicLinks.at(topicIndex),
            ...getNeighbors(topicLinks, topicIndex),
          },
    // The first essential Config leads back to the catalog page, where the list starts
    essentials:
      essentialsIndex === -1
        ? null
        : {
            ...getNeighbors(essentialsLinks, essentialsIndex),
            ...(essentialsIndex === 0 && {prev: catalogLink}),
          },
  };
};
