import {type StarlightRouteData, defineRouteMiddleware} from '@astrojs/starlight/route-data';
import {getConfigsLists} from './configs-navigation';
import {CONFIGS_TOPIC_LINK} from './data/configs-sidebar';
import {fillPluginCount} from './data/plugin-count';
import {SOCIAL_PREVIEW_SIZE, getSocialPreviewPath} from './data/social-previews';

// Not a page of its own, so it has no image
const NOT_FOUND_PAGE_ID = '404';

/**
 * Adds the image that social networks show next to a link to the page
 */
const addSocialPreview = ({entry, head}: StarlightRouteData, site: URL | undefined) => {
  if (entry.id !== NOT_FOUND_PAGE_ID) {
    Object.entries({
      'og:image': new URL(getSocialPreviewPath(entry.id), site).href,
      'og:image:type': 'image/png',
      'og:image:width': String(SOCIAL_PREVIEW_SIZE.width),
      'og:image:height': String(SOCIAL_PREVIEW_SIZE.height),
      'og:image:alt': [entry.data.title, entry.data.description].filter(Boolean).join('. '),
    }).forEach(([property, content]) => {
      head.push({tag: 'meta', attrs: {property, content}, content: ''});
    });
  }
};

const addPluginCount = (route: StarlightRouteData) => {
  const {entry, head} = route;
  const {description, hero} = entry.data;
  if (!hero) {
    return;
  }

  route.entry = {
    ...entry,
    data: {
      ...entry.data,
      ...(description && {description: fillPluginCount(description)}),
      hero: {...hero, ...(hero.tagline && {tagline: fillPluginCount(hero.tagline)})},
    },
  };
  head.forEach((tag) => {
    tag.content &&= fillPluginCount(tag.content);
    if (typeof tag.attrs?.content === 'string') {
      tag.attrs.content = fillPluginCount(tag.attrs.content);
    }
  });
};

export const onRequest = defineRouteMiddleware(async (context, next) => {
  const {starlightRoute, starlightSidebarTopics} = context.locals;
  addPluginCount(starlightRoute);
  addSocialPreview(starlightRoute, context.site);

  // The sidebar of the current topic is only known once the other middleware has run
  await next();

  // The essential Configs are listed twice in the sidebar of the Configs topic: under Essentials and
  // under their topic category. Starlight marks only the first link to the current page, and takes
  // its place for the previous and next links. Both links are marked instead, and the previous and
  // next links follow the topic categories. The page footer adds the ones of Essentials
  const isConfigsTopic = starlightSidebarTopics.topics.some(
    ({isCurrent, link}) => isCurrent && link === CONFIGS_TOPIC_LINK,
  );
  const topic = isConfigsTopic ? getConfigsLists(starlightRoute.sidebar).topic : null;
  if (topic?.link == null) {
    return;
  }

  topic.link.isCurrent = true;
  starlightRoute.pagination = {prev: topic.prev, next: topic.next};
});
