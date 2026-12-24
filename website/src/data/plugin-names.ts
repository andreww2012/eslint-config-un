/**
 * Joined, the parts give the name of the package again
 */
interface PluginNameParts {
  start: string;

  slash: string;
  dash: string;
  shared: string;
  end: string;
}

const SHARED_PART_REGEX =
  /^(?:(?<start>@[^/]+)(?<slash>\/))?(?<shared>eslint-plugin)(?:(?<dash>-)(?<end>.+))?$/;

export const splitPluginName = (name: string): PluginNameParts => {
  const parts = name.match(SHARED_PART_REGEX)?.groups;
  return {
    start: parts ? parts.start || '' : name,
    slash: parts?.slash || '',
    shared: parts?.shared || '',
    dash: parts?.dash || '',
    end: parts?.end || '',
  };
};
