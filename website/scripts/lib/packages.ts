import rootPackageJson from '../../../package.json' with {type: 'json'};
import {PACKAGES_INSTALLED_THROUGH, PACKAGES_TO_GET_INFO_FOR} from '../../../src/constants';
import {pluginsLoaders} from '../../../src/loaders';
import {EXTRA_PACKAGE_NAMES} from '../data/extra-packages';

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

const ROOT_PACKAGE_JSON: Readonly<Partial<Record<string, unknown>>> = rootPackageJson;

const readDependencyNames = (field: string) => {
  const dependencies = ROOT_PACKAGE_JSON[field];
  return dependencies != null && typeof dependencies === 'object' ? Object.keys(dependencies) : [];
};

/**
 * The npm packages the docs link to when they mention them: the dependencies of the package, the
 * packages it detects, the packages of the plugins and a few other ones
 */
export const PACKAGE_NAMES: ReadonlySet<string> = new Set(
  [
    ...DEPENDENCY_FIELDS.flatMap(readDependencyNames),
    ...PACKAGES_TO_GET_INFO_FOR,
    ...Object.entries(PACKAGES_INSTALLED_THROUGH).flat(2),
    ...Object.values(pluginsLoaders).map(({packageName}) => packageName),
    ...EXTRA_PACKAGE_NAMES,
  ].filter((packageName) => packageName.length > 0 && packageName !== rootPackageJson.name),
);

/**
 * The page of an npm package on npmx
 */
export const npmxUrl = (packageName: string) => `https://npmx.dev/${packageName}`;

export const npmxCodeUrl = (packageName: string, version: string, filePath?: string) =>
  `https://npmx.dev/package-code/${packageName}/v/${version}${filePath ? `/${filePath}` : ''}`;
