import rootPackageJson from '../../../package.json' with {type: 'json'};

const REPOSITORY_URL_DECORATIONS_REGEXP = /^git\+|\.git$/g;

/**
 * The URL of the repository on GitHub
 */
export const REPOSITORY_URL = rootPackageJson.repository.url.replaceAll(
  REPOSITORY_URL_DECORATIONS_REGEXP,
  '',
);
