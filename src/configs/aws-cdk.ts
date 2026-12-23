import {ERROR, GLOB_TS_X, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [AWS CDK](https://aws.amazon.com/cdk) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])ts?(x)</code>
 */
export interface AwsCdkEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'awscdk'> {}

export default defineUnConfig<AwsCdkEslintConfigOptions>('awsCdk', {
  enabledBy: {package: 'aws-cdk-lib'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'awscdk');

  // Legend:
  // 🔴 - NOT in `recommended`

  configBuilder
    ?.addConfig([
      'aws-cdk',
      {
        filesDefault: [GLOB_TS_X],
      },
    ])
    .addRule('construct-constructor-property', ERROR)
    .addRule('no-construct-in-interface', ERROR)
    .addRule('no-construct-in-public-property-of-construct', ERROR)
    .addRule('no-construct-stack-suffix', ERROR)
    .addRule('no-import-private', OFF) // 🔴
    .addRule('no-mutable-property-of-props-interface', WARNING)
    .addRule('no-mutable-public-property-of-construct', WARNING)
    .addRule('no-parent-name-construct-id-match', ERROR)
    .addRule('no-unused-props', ERROR)
    .addRule('no-variable-construct-id', ERROR)
    .addRule('pascal-case-construct-id', ERROR)
    .addRule('prefer-grants-property', WARNING)
    .addRule('prevent-construct-id-collision', OFF) // 🔴
    .addRule('props-name-convention', OFF) // 🔴
    .addRule('require-jsdoc', OFF) // 🔴
    .addRule('require-passing-this', ERROR)
    .addRule('require-props-default-doc', OFF) // 🔴
    .enableConfigTesterForPlugin('awscdk')
    .addOverrides();
});
