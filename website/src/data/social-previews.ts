/**
 * The size that social networks recommend
 */
export const SOCIAL_PREVIEW_SIZE = {width: 1200, height: 630} as const;

/**
 * The path of the image that social networks show next to a link to a page
 */
export const getSocialPreviewPath = (entryId: string) =>
  // The landing page has an empty ID in its route data
  `/social-previews/${entryId || 'index'}.png`;
