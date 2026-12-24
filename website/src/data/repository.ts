import rootPackageJson from '../../../package.json' with {type: 'json'};

const REPOSITORY_URL_DECORATIONS_REGEX = /^git\+|\.git$/g;

/**
 * The URL of the repository on GitHub
 */
export const REPOSITORY_URL = rootPackageJson.repository.url.replaceAll(
  REPOSITORY_URL_DECORATIONS_REGEX,
  '',
);

export const getReleaseUrl = (tag: string) =>
  `${REPOSITORY_URL}/releases/tag/${encodeURIComponent(tag)}`;
