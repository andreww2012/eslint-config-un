// cspell:ignore bivariantly
import type {ConfigKey, UnConfigResults} from '../configs/index.gen';
import type {PACKAGES_TO_GET_INFO_FOR} from '../constants';
import type {LoadablePluginPrefix} from '../loaders';
import type {MaybePromise, NonEmptyTuple, ObjectValues} from '../types';
import {allUnionMembers} from '../utils';
import type {UnConfigContext} from './shared';

export type PackageToCheck = `${(typeof PACKAGES_TO_GET_INFO_FOR)[number]}${'' | `@${string}`}`;

type PackageManager = NonNullable<UnConfigContext['meta']['usedPackageManager']>['name'];

/**
 * Describes when a Config is enabled if the user does not say otherwise.
 *
 * `text` replaces the `@default` prose the generator would otherwise derive from the condition,
 * while `textAddendum` only appends to it
 */
export type ConfigEnabledBy =
  | boolean
  | ({text?: string; textAddendum?: string} & (
      | {default: boolean}
      | {package: PackageToCheck}
      | {packages: NonEmptyTuple<PackageToCheck>}
      | {packageAbsent: PackageToCheck}
      | {pathExists: string}
      | {packageManager: PackageManager}
      | {configDisabled: ConfigKey}
      | {group: 'misc'}
    ));

/**
 * Position of a Config in the resolved cascade.
 * Configs of the same phase are ordered between themselves by their `after` edges, and
 * alphabetically where those say nothing
 */
export type ConfigPhase = 'first' | 'late' | 'last' | 'extra' | 'terminal';

export type CascadeAnchor = 'globalSetup' | 'parsing' | 'rootConfig' | 'userExtraConfigs';

/**
 * Named places in the cascade occupied by entries that are not Configs, and therefore cannot be
 * declared by a manifest: the global `files`/`ignores`/`linterOptions`/`languageOptions` setup, the
 * `parsing` root option, which comes after every Config so that nothing a Config sets can override
 * the parser it chose, the rule exceptions applied to the well known config files, and the
 * `extraConfigs` root option.
 * Each of them sits on a phase boundary of the cascade layout the artifact generator reads
 */
export const CASCADE_ANCHORS = allUnionMembers<CascadeAnchor, {readonly: true}>()([
  'globalSetup',
  'parsing',
  'rootConfig',
  'userExtraConfigs',
]);

export interface ConfigManifest<Needs extends readonly ConfigKey[] = readonly []> {
  /**
   * What turns the Config on, and what the generated `@default` line of its docs says
   * @default true
   */
  enabledBy?: ConfigEnabledBy;

  /**
   * Additional runtime conditions the Config cannot be enabled without
   */
  requires?: {
    pluginLoadable: LoadablePluginPrefix;
  };

  /**
   * The cascade band the Config is emitted in
   * @default 'default'
   */
  phase?: ConfigPhase;

  /**
   * Configs this one must be placed after in the resolved cascade
   */
  after?: readonly ConfigKey[];

  /**
   * Configs whose results this one reads.
   * They are resolved before it, and their results are passed to `setup`.
   * NOTE: unrelated to `after` - a Config may read the result of another Config it is placed before
   */
  needs?: Needs;

  /**
   * Whether the user may pass an array of options to generate several copies of this Config
   */
  supportsMultipleConfigs?: true;
}

/**
 * Builds the Config, and reports what the Configs reading it need to know.
 * The config builders it creates are recorded by the context it is given, in creation order.
 * Only a Config declaring a `Result` returns anything: `null` means it has nothing to report
 */
export type UnConfigSetup<
  Options,
  Needs extends readonly ConfigKey[] = readonly [],
  Result = never,
> = (
  context: Readonly<UnConfigContext>,
  configOptions:
    | boolean
    // eslint-disable-next-line ts/no-restricted-types -- Some configs don't have the omitted properties
    | Omit<Options, 'overrides' | 'overridesAny'>
    | undefined,
  resolved: Pick<UnConfigResults, Extract<Needs[number], keyof UnConfigResults>>,
) => [Result] extends [never] ? MaybePromise<void> : MaybePromise<Result | null>;

/**
 * The shape every Config module default export is narrowed to when the loader table is indexed
 * dynamically
 */
export interface AnyConfigManifest extends ConfigManifest<readonly ConfigKey[]> {
  // The method syntax relates the parameters bivariantly, which the per-Config manifests, each
  // with its own options and results types, need to be assignable here
  // eslint-disable-next-line ts/method-signature-style -- See the note above
  setup(
    context: Readonly<UnConfigContext>,
    configOptions: boolean | object | undefined,
    resolved: UnConfigResults,
  ): MaybePromise<void> | MaybePromise<ObjectValues<UnConfigResults>>;
}

export interface ConfigModuleLoader extends ConfigManifest<readonly ConfigKey[]> {
  load: () => Promise<{default: AnyConfigManifest}>;
}

/**
 * The Sub-config options of a Config or Sub-config, each mapped to the Sub-config options of its
 * own
 */
export interface SubConfigOptionsTree {
  readonly [option: string]: SubConfigOptionsTree;
}

export const defineUnConfig =
  <Options, const Needs extends readonly ConfigKey[] = readonly [], Result = never>(
    key: ConfigKey,
    manifest: boolean | ConfigManifest<Needs>,
  ) =>
  (setup: UnConfigSetup<Options, Needs, Result>) => ({
    ...(typeof manifest === 'boolean' ? {enabledBy: manifest} : manifest),
    setup,
  });
