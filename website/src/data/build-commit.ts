import {execFileSync} from 'node:child_process';
import {REPOSITORY_URL} from './repository';

const COMMIT_HASH_REGEXP = /^[\da-f]{40}$/;
const SHORT_HASH_LENGTH = 7;

const git = (...arguments_: readonly string[]) => {
  try {
    return execFileSync(
      // eslint-disable-next-line sonar/no-os-command-from-path -- Safe
      'git',
      arguments_,
      {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']},
    ).trim();
  } catch {
    // Not a git checkout, no git at all, or a commit that was not fetched
    return '';
  }
};

const describeCommit = (hash: string) => {
  const [tag] = git('tag', '--points-at', hash, '--sort=-version:refname').split('\n', 1);

  return {
    shortHash: hash.slice(0, SHORT_HASH_LENGTH),
    url: `${REPOSITORY_URL}/commit/${hash}`,
    ...(tag && {
      tag: {name: tag, url: `${REPOSITORY_URL}/releases/tag/${encodeURIComponent(tag)}`},
    }),
  };
};

// CI passes the head commit of a pull request, because the commit it checks out there is a
// temporary merge commit
const hash = process.env.WEBSITE_COMMIT_HASH || git('rev-parse', 'HEAD');

/**
 * The commit the site is built from, with the newest of its tags.
 * `undefined` if the commit is not known.
 */
export const buildCommit = COMMIT_HASH_REGEXP.test(hash) ? describeCommit(hash) : undefined;
